import { useGameStore } from "../../store/gameStore";
import { motion } from "framer-motion";
import { ShieldAlert, UserX, CheckCircle2, XCircle, Play } from "lucide-react";

export function RoundResult() {
  const { room, player, nextRound } = useGameStore();

  if (!room || !room.lastResult || !player) return null;

  const { suspectId, isCorrect, policeId, thiefId } = room.lastResult;
  const police = room.players.find(p => p.id === policeId);
  const suspect = room.players.find(p => p.id === suspectId);
  const thief = room.players.find(p => p.id === thiefId);
  const isHost = player.isHost;

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-12"
      >
        {isCorrect ? (
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
            <h2 className="text-4xl font-bold text-emerald-400 mb-2">Police Wins!</h2>
            <p className="text-xl text-zinc-300">
              <span className="font-bold text-blue-400">{police?.name}</span> correctly identified <span className="font-bold text-red-400">{thief?.name}</span> as the Thief!
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <XCircle className="w-12 h-12 text-red-400" />
            </div>
            <h2 className="text-4xl font-bold text-red-400 mb-2">Thief Escapes!</h2>
            <p className="text-xl text-zinc-300">
              <span className="font-bold text-blue-400">{police?.name}</span> wrongly accused <span className="font-bold text-zinc-400">{suspect?.name}</span>.
            </p>
            <p className="text-lg text-zinc-400 mt-2">
              The real Thief was <span className="font-bold text-red-400">{thief?.name}</span>.
            </p>
          </div>
        )}
      </motion.div>

      <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl mb-8">
        <h3 className="text-xl font-semibold mb-6">Round {room.currentRound} Scores</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {room.players.map(p => {
            let points = 0;
            if (p.role === "King") points = 500;
            else if (p.role === "Queen") points = 300;
            else if (p.role === "Minister") points = 200;
            else if (p.role === "People") points = 100;
            else if (p.role === "Police" && isCorrect) points = 1000;
            else if (p.role === "Thief" && !isCorrect) points = 1000;

            return (
              <div key={p.id} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">{p.role}</span>
                </div>
                <span className={`font-bold ${points > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  +{points}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {isHost ? (
        <button
          onClick={nextRound}
          className="w-full max-w-md py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
        >
          <Play className="w-6 h-6" />
          Start Next Round
        </button>
      ) : (
        <p className="text-zinc-500 animate-pulse">Waiting for host to start next round...</p>
      )}
    </div>
  );
}
