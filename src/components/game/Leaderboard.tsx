import { useGameStore } from "../../store/gameStore";
import { motion } from "framer-motion";
import { Trophy, Users } from "lucide-react";

export function Leaderboard() {
  const { room, player } = useGameStore();

  if (!room || !player || room.gameState === "SESSION_ENDED") return null;

  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-zinc-900/80 backdrop-blur-md border-t border-zinc-800 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex items-center gap-2 text-zinc-400 font-medium shrink-0 pr-4 border-r border-zinc-800">
          <Trophy className="w-5 h-5 text-amber-400" />
          <span className="hidden sm:inline">Leaderboard</span>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          {sortedPlayers.map((p, index) => (
            <motion.div
              key={p.id}
              layout
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
                p.id === player.id
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-200"
                  : index === 0 && p.score > 0
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                  : "bg-zinc-950 border-zinc-800 text-zinc-300"
              }`}
            >
              <div className="flex flex-col">
                <span className="text-xs font-bold leading-tight flex items-center gap-1">
                  {index === 0 && p.score > 0 && <Crown className="w-3 h-3 text-amber-400" />}
                  {p.name}
                </span>
                <span className="text-sm font-mono font-bold leading-tight">
                  {p.score.toLocaleString()}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Crown(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
    </svg>
  );
}
