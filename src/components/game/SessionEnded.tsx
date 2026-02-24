import { useGameStore } from "../../store/gameStore";
import { motion } from "framer-motion";
import { Trophy, RotateCcw, LogOut } from "lucide-react";

export function SessionEnded() {
  const { room, player, restartSession, closeRoom } = useGameStore();

  if (!room || !room.lastResult || !player) return null;

  const winnerId = room.lastResult.winner;
  const winner = room.players.find(p => p.id === winnerId);
  const isHost = player.isHost;

  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-3xl text-center py-12">
      <motion.div
        initial={{ scale: 0.5, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="mb-12"
      >
        <div className="relative inline-block">
          <Trophy className="w-32 h-32 text-amber-400 mb-6 drop-shadow-[0_0_30px_rgba(251,191,36,0.5)]" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.2)_0%,transparent_70%)] -z-10 scale-150"
          />
        </div>
        <h1 className="text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-amber-200 to-amber-500 mb-4">
          {winner?.name} Wins!
        </h1>
        <p className="text-xl text-zinc-400">
          Reached {winner?.score.toLocaleString()} points in {room.currentRound} rounds.
        </p>
      </motion.div>

      <div className="w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl mb-12">
        <h2 className="text-2xl font-bold mb-8 flex items-center justify-center gap-3">
          <Trophy className="w-6 h-6 text-zinc-400" />
          Final Standings
        </h2>
        
        <div className="space-y-4">
          {sortedPlayers.map((p, index) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-center justify-between p-5 rounded-2xl border ${
                index === 0
                  ? "bg-amber-500/10 border-amber-500/30 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
                  : index === 1
                  ? "bg-zinc-300/10 border-zinc-300/20"
                  : index === 2
                  ? "bg-orange-500/10 border-orange-500/20"
                  : "bg-zinc-950 border-zinc-800"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                  index === 0 ? "bg-amber-500 text-amber-950" :
                  index === 1 ? "bg-zinc-300 text-zinc-900" :
                  index === 2 ? "bg-orange-500 text-orange-950" :
                  "bg-zinc-800 text-zinc-400"
                }`}>
                  {index + 1}
                </div>
                <div className="flex flex-col items-start">
                  <span className={`font-bold text-lg ${index === 0 ? "text-amber-400" : "text-zinc-200"}`}>
                    {p.name}
                  </span>
                  {p.id === player.id && <span className="text-xs text-indigo-400 font-medium tracking-wider uppercase">You</span>}
                </div>
              </div>
              <span className={`text-2xl font-black font-mono ${
                index === 0 ? "text-amber-400" : "text-zinc-300"
              }`}>
                {p.score.toLocaleString()}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {isHost ? (
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <button
            onClick={restartSession}
            className="flex-1 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
          >
            <RotateCcw className="w-6 h-6" />
            Play Again
          </button>
          <button
            onClick={closeRoom}
            className="flex-1 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 bg-zinc-800 hover:bg-red-500/20 hover:text-red-400 text-zinc-300 transition-all"
          >
            <LogOut className="w-6 h-6" />
            Close Room
          </button>
        </div>
      ) : (
        <p className="text-zinc-500 animate-pulse">Waiting for host to decide...</p>
      )}
    </div>
  );
}
