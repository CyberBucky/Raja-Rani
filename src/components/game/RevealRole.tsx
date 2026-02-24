import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { motion } from "framer-motion";
import { Eye, EyeOff, ShieldAlert, Crown, User, UserX, Shield } from "lucide-react";
import { Role } from "../../types/game";

const roleConfig: Record<Role, { icon: any; color: string; description: string }> = {
  King: { icon: Crown, color: "text-amber-400", description: "You are the King. Survive and earn 500 points." },
  Queen: { icon: Crown, color: "text-pink-400", description: "You are the Queen. Survive and earn 300 points." },
  Police: { icon: ShieldAlert, color: "text-blue-400", description: "You are the Police. Find the Thief to earn 1000 points!" },
  Thief: { icon: UserX, color: "text-red-400", description: "You are the Thief. Don't get caught by the Police!" },
  Minister: { icon: Shield, color: "text-purple-400", description: "You are the Minister. Survive and earn 200 points." },
  People: { icon: User, color: "text-emerald-400", description: "You are the People. Survive and earn 100 points." }
};

export function RevealRole() {
  const { room, player, advanceToPoliceTurn } = useGameStore();
  const [revealed, setRevealed] = useState(false);

  if (!room || !player || !player.role) return null;

  const config = roleConfig[player.role];
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md">
      <h2 className="text-2xl font-bold mb-8 text-center">Round {room.currentRound}</h2>
      
      <div 
        className="relative w-64 h-80 cursor-pointer perspective-1000"
        onClick={() => setRevealed(!revealed)}
      >
        <motion.div
          className="w-full h-full relative preserve-3d transition-all duration-500"
          animate={{ rotateY: revealed ? 180 : 0 }}
        >
          {/* Front of card (Hidden) */}
          <div className="absolute w-full h-full backface-hidden bg-zinc-800 border-2 border-zinc-700 rounded-2xl flex flex-col items-center justify-center shadow-2xl">
            <EyeOff className="w-16 h-16 text-zinc-500 mb-4" />
            <p className="text-zinc-400 font-medium">Tap to reveal role</p>
          </div>

          {/* Back of card (Revealed) */}
          <div className="absolute w-full h-full backface-hidden bg-zinc-900 border-2 border-zinc-700 rounded-2xl flex flex-col items-center justify-center shadow-2xl p-6 text-center" style={{ transform: "rotateY(180deg)" }}>
            <Icon className={`w-20 h-20 mb-4 ${config.color}`} />
            <h3 className={`text-3xl font-bold mb-2 ${config.color}`}>{player.role}</h3>
            <p className="text-zinc-400 text-sm">{config.description}</p>
          </div>
        </motion.div>
      </div>

      <p className="mt-8 text-zinc-500 text-sm text-center">
        Make sure no one else is looking at your screen!
      </p>

      {player.isHost && (
        <button
          onClick={advanceToPoliceTurn}
          className="mt-8 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 px-8 rounded-xl transition-colors shadow-lg shadow-indigo-500/25"
        >
          Everyone is ready
        </button>
      )}
      {!player.isHost && (
        <p className="mt-8 text-zinc-500 animate-pulse">
          Waiting for host to advance...
        </p>
      )}
    </div>
  );
}
