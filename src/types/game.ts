export type Role = "King" | "Queen" | "Police" | "Thief" | "Minister" | "People";

export interface Player {
  id: string;
  socketId: string;
  name: string;
  score: number;
  isHost: boolean;
  connected: boolean;
  role?: Role;
}

export interface Room {
  id: string;
  hostId: string;
  password?: string;
  status: "lobby" | "in_game" | "ended";
  players: Player[];
  currentRound: number;
  gameState: "LOBBY" | "SHUFFLING" | "REVEAL" | "POLICE_TURN" | "ROUND_RESULT" | "CHECK_WINNER" | "SESSION_ENDED";
  lastResult?: {
    suspectId: string;
    isCorrect: boolean;
    policeId: string;
    thiefId?: string;
    winner?: string | null;
  };
}
