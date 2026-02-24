import { v4 as uuidv4 } from "uuid";
import { Role, Player, Room } from "../src/types/game.js";

// In-memory store
const rooms = new Map<string, Room>();
const socketToPlayer = new Map<string, { roomId: string; playerId: string }>();

function generateRoomCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function createRoom(socketId: string, name: string, password?: string) {
  let roomId = generateRoomCode();
  while (rooms.has(roomId)) {
    roomId = generateRoomCode();
  }

  const player: Player = {
    id: uuidv4(),
    socketId,
    name,
    score: 0,
    isHost: true,
    connected: true,
  };

  const room: Room = {
    id: roomId,
    hostId: player.id,
    password,
    status: "lobby",
    players: [player],
    currentRound: 0,
    gameState: "LOBBY",
  };

  rooms.set(roomId, room);
  socketToPlayer.set(socketId, { roomId, playerId: player.id });

  return { room, player };
}

export function joinRoom(socketId: string, roomId: string, name: string, password?: string) {
  const room = rooms.get(roomId.toUpperCase());
  if (!room) throw new Error("error_invalid_room");
  if (room.password && room.password !== password) throw new Error("error_wrong_password");
  if (room.players.length >= 10) throw new Error("error_room_full");
  if (room.status !== "lobby") throw new Error("error_invalid_state");

  let finalName = name;
  let counter = 1;
  while (room.players.some(p => p.name === finalName && p.connected)) {
    finalName = `${name} ${counter}`;
    counter++;
  }

  const player: Player = {
    id: uuidv4(),
    socketId,
    name: finalName,
    score: 0,
    isHost: false,
    connected: true,
  };

  room.players.push(player);
  socketToPlayer.set(socketId, { roomId: room.id, playerId: player.id });

  return { room, player };
}

export function reconnectPlayer(socketId: string, roomId: string, playerId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");

  const player = room.players.find(p => p.id === playerId);
  if (!player) throw new Error("error_invalid_player");

  player.socketId = socketId;
  player.connected = true;
  socketToPlayer.set(socketId, { roomId, playerId });

  return { room, player };
}

export function handleDisconnect(socketId: string) {
  const affectedRooms: Room[] = [];
  const mapping = socketToPlayer.get(socketId);
  if (mapping) {
    const room = rooms.get(mapping.roomId);
    if (room) {
      const player = room.players.find(p => p.id === mapping.playerId);
      if (player) {
        player.connected = false;
        
        // Host migration
        if (player.isHost) {
          const nextHost = room.players.find(p => p.connected);
          if (nextHost) {
            nextHost.isHost = true;
            room.hostId = nextHost.id;
            player.isHost = false;
          }
        }
        affectedRooms.push(room);
      }
    }
    socketToPlayer.delete(socketId);
  }
  return affectedRooms;
}

export function startGame(socketId: string, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  
  const mapping = socketToPlayer.get(socketId);
  if (!mapping || mapping.playerId !== room.hostId) throw new Error("error_not_host");
  
  if (room.players.length < 5) throw new Error("error_not_enough_players");

  room.status = "in_game";
  room.currentRound = 1;
  assignRoles(room);
  room.gameState = "REVEAL";

  return room;
}

function assignRoles(room: Room) {
  const baseRoles: Role[] = ["King", "Queen", "Police", "Thief", "Minister"];
  const numPeople = room.players.length - 5;
  for (let i = 0; i < numPeople; i++) {
    baseRoles.push("People");
  }

  // Shuffle
  for (let i = baseRoles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [baseRoles[i], baseRoles[j]] = [baseRoles[j], baseRoles[i]];
  }

  room.players.forEach((p, i) => {
    p.role = baseRoles[i];
  });
}

export function advancePoliceTurn(socketId: string, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  
  const mapping = socketToPlayer.get(socketId);
  if (!mapping || mapping.playerId !== room.hostId) throw new Error("error_not_host");

  if (room.gameState !== "REVEAL") throw new Error("error_invalid_state");

  room.gameState = "POLICE_TURN";
  return room;
}

export function guessThief(socketId: string, roomId: string, suspectId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  if (room.gameState !== "POLICE_TURN" && room.gameState !== "REVEAL") throw new Error("error_invalid_state");

  const mapping = socketToPlayer.get(socketId);
  if (!mapping) throw new Error("error_invalid_player");

  const police = room.players.find(p => p.id === mapping.playerId);
  if (!police || police.role !== "Police") throw new Error("error_not_police");

  const suspect = room.players.find(p => p.id === suspectId);
  if (!suspect) throw new Error("error_invalid_suspect");

  const isCorrect = suspect.role === "Thief";
  
  // Calculate points
  room.players.forEach(p => {
    if (p.role === "King") p.score += 500;
    else if (p.role === "Queen") p.score += 300;
    else if (p.role === "Minister") p.score += 200;
    else if (p.role === "People") p.score += 100;
    else if (p.role === "Police") {
      if (isCorrect) p.score += 1000;
    } else if (p.role === "Thief") {
      if (!isCorrect) p.score += 1000;
    }
  });

  const winner = room.players.find(p => p.score >= 10000);
  
  room.gameState = winner ? "SESSION_ENDED" : "ROUND_RESULT";
  room.lastResult = {
    suspectId,
    isCorrect,
    policeId: police.id,
    thiefId: room.players.find(p => p.role === "Thief")?.id,
    winner: winner ? winner.id : null
  };

  return room;
}

export function nextRound(socketId: string, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  
  const mapping = socketToPlayer.get(socketId);
  if (!mapping || mapping.playerId !== room.hostId) throw new Error("error_not_host");

  room.currentRound++;
  assignRoles(room);
  room.gameState = "REVEAL";
  room.lastResult = undefined;

  return room;
}

export function restartSession(socketId: string, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  
  const mapping = socketToPlayer.get(socketId);
  if (!mapping || mapping.playerId !== room.hostId) throw new Error("error_not_host");

  room.players.forEach(p => {
    p.score = 0;
    p.role = undefined;
  });
  room.currentRound = 0;
  room.status = "lobby";
  room.gameState = "LOBBY";
  room.lastResult = undefined;

  return room;
}

export function closeRoom(socketId: string, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) throw new Error("error_invalid_room");
  
  const mapping = socketToPlayer.get(socketId);
  if (!mapping || mapping.playerId !== room.hostId) throw new Error("error_not_host");

  rooms.delete(roomId);
}

export function getRoom(roomId: string) {
  return rooms.get(roomId);
}

export function getPlayer(playerId: string, roomId: string) {
  const room = rooms.get(roomId);
  return room?.players.find(p => p.id === playerId);
}
