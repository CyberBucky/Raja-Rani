import { Server, Socket } from "socket.io";
import { v4 as uuidv4 } from "uuid";
import {
  createRoom,
  joinRoom,
  getPlayer,
  getRoom,
  startGame,
  advancePoliceTurn,
  guessThief,
  nextRound,
  restartSession,
  closeRoom,
  handleDisconnect,
  reconnectPlayer
} from "./game.js";

export function setupSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log("Client connected:", socket.id);

    socket.on("create_room", ({ name, password }, callback) => {
      try {
        const { room, player } = createRoom(socket.id, name, password);
        socket.join(room.id);
        callback({ success: true, room, player });
        io.to(room.id).emit("player_list_updated", room.players);
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("join_room", ({ roomId, name, password }, callback) => {
      try {
        const { room, player } = joinRoom(socket.id, roomId, name, password);
        socket.join(room.id);
        callback({ success: true, room, player });
        io.to(room.id).emit("player_list_updated", room.players);
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("reconnect_room", ({ roomId, playerId }, callback) => {
      try {
        const { room, player } = reconnectPlayer(socket.id, roomId, playerId);
        socket.join(room.id);
        callback({ success: true, room, player });
        io.to(room.id).emit("player_list_updated", room.players);
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("start_game", ({ roomId }, callback) => {
      try {
        const room = startGame(socket.id, roomId);
        io.to(roomId).emit("game_started", room);
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("advance_police_turn", ({ roomId }, callback) => {
      try {
        const room = advancePoliceTurn(socket.id, roomId);
        io.to(roomId).emit("police_turn_started", room);
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("police_guess", ({ roomId, suspectId }, callback) => {
      try {
        const result = guessThief(socket.id, roomId, suspectId);
        io.to(roomId).emit("round_result", result);
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("next_round", ({ roomId }, callback) => {
      try {
        const room = nextRound(socket.id, roomId);
        io.to(roomId).emit("next_round_started", room);
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("restart_session", ({ roomId }, callback) => {
      try {
        const room = restartSession(socket.id, roomId);
        io.to(roomId).emit("session_restarted", room);
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("close_room", ({ roomId }, callback) => {
      try {
        closeRoom(socket.id, roomId);
        io.to(roomId).emit("room_closed");
        callback({ success: true });
      } catch (error: any) {
        callback({ success: false, error: error.message });
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
      const affectedRooms = handleDisconnect(socket.id);
      affectedRooms.forEach(room => {
        io.to(room.id).emit("player_list_updated", room.players);
        if (room.hostId) {
          io.to(room.id).emit("host_changed", room.hostId);
        }
      });
    });
  });
}
