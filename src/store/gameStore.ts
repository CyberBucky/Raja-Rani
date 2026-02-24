import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import { Player, Room } from "../types/game.js";

interface GameState {
  socket: Socket | null;
  room: Room | null;
  player: Player | null;
  error: string | null;
  connect: () => void;
  createRoom: (name: string, password?: string) => void;
  joinRoom: (roomId: string, name: string, password?: string) => void;
  reconnectRoom: (roomId: string, playerId: string) => void;
  startGame: () => void;
  advanceToPoliceTurn: () => void;
  guessThief: (suspectId: string) => void;
  nextRound: () => void;
  restartSession: () => void;
  closeRoom: () => void;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  socket: null,
  room: null,
  player: null,
  error: null,

  connect: () => {
    if (get().socket) return;
    const socket = io();
    
    socket.on("player_list_updated", (players: Player[]) => {
      set(state => state.room ? { room: { ...state.room, players } } : state);
    });

    socket.on("game_started", (room: Room) => {
      set({ room });
    });

    socket.on("police_turn_started", (room: Room) => {
      set({ room });
    });

    socket.on("round_result", (room: Room) => {
      set({ room });
    });

    socket.on("next_round_started", (room: Room) => {
      set({ room });
    });

    socket.on("session_restarted", (room: Room) => {
      set({ room });
    });

    socket.on("room_closed", () => {
      set({ room: null, player: null, error: "Room was closed by host" });
      localStorage.removeItem("folding_paper_session");
    });

    socket.on("host_changed", (hostId: string) => {
      set(state => {
        if (!state.room) return state;
        const players = state.room.players.map(p => ({ ...p, isHost: p.id === hostId }));
        const player = state.player?.id === hostId ? { ...state.player, isHost: true } : state.player;
        return { room: { ...state.room, hostId, players }, player };
      });
    });

    set({ socket });
  },

  createRoom: (name, password) => {
    const { socket } = get();
    if (!socket) return;
    socket.emit("create_room", { name, password }, (res: any) => {
      if (res.success) {
        set({ room: res.room, player: res.player, error: null });
        localStorage.setItem("folding_paper_session", JSON.stringify({ roomId: res.room.id, playerId: res.player.id }));
      } else {
        set({ error: res.error });
      }
    });
  },

  joinRoom: (roomId, name, password) => {
    const { socket } = get();
    if (!socket) return;
    socket.emit("join_room", { roomId, name, password }, (res: any) => {
      if (res.success) {
        set({ room: res.room, player: res.player, error: null });
        localStorage.setItem("folding_paper_session", JSON.stringify({ roomId: res.room.id, playerId: res.player.id }));
      } else {
        set({ error: res.error });
      }
    });
  },

  reconnectRoom: (roomId, playerId) => {
    const { socket } = get();
    if (!socket) return;
    socket.emit("reconnect_room", { roomId, playerId }, (res: any) => {
      if (res.success) {
        set({ room: res.room, player: res.player, error: null });
      } else {
        localStorage.removeItem("folding_paper_session");
      }
    });
  },

  startGame: () => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("start_game", { roomId: room.id }, (res: any) => {
      if (!res.success) set({ error: res.error });
    });
  },

  advanceToPoliceTurn: () => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("advance_police_turn", { roomId: room.id }, (res: any) => {
      if (!res.success) set({ error: res.error });
    });
  },

  guessThief: (suspectId) => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("police_guess", { roomId: room.id, suspectId }, (res: any) => {
      if (!res.success) set({ error: res.error });
    });
  },

  nextRound: () => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("next_round", { roomId: room.id }, (res: any) => {
      if (!res.success) set({ error: res.error });
    });
  },

  restartSession: () => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("restart_session", { roomId: room.id }, (res: any) => {
      if (!res.success) set({ error: res.error });
    });
  },

  closeRoom: () => {
    const { socket, room } = get();
    if (!socket || !room) return;
    socket.emit("close_room", { roomId: room.id }, (res: any) => {
      if (res.success) {
        set({ room: null, player: null });
        localStorage.removeItem("folding_paper_session");
      } else {
        set({ error: res.error });
      }
    });
  },

  clearError: () => set({ error: null })
}));
