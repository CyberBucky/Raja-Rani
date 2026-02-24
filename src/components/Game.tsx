import { useGameStore } from "../store/gameStore";
import { RevealRole } from "./game/RevealRole";
import { PoliceTurn } from "./game/PoliceTurn";
import { RoundResult } from "./game/RoundResult";
import { SessionEnded } from "./game/SessionEnded";
import { Leaderboard } from "./game/Leaderboard";

export function Game() {
  const { room, player } = useGameStore();

  if (!room || !player) return null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      <div className="flex-1 p-4 sm:p-8 flex flex-col items-center justify-center relative">
        {room.gameState === "REVEAL" && <RevealRole />}
        {room.gameState === "POLICE_TURN" && <PoliceTurn />}
        {room.gameState === "ROUND_RESULT" && <RoundResult />}
        {room.gameState === "SESSION_ENDED" && <SessionEnded />}
      </div>
      <Leaderboard />
    </div>
  );
}
