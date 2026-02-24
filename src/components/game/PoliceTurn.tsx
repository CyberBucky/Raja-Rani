import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { motion } from "framer-motion";
import { ShieldAlert, User, CheckCircle2 } from "lucide-react";

export function PoliceTurn() {
  const { room, player, guessThief } = useGameStore();
  const [selectedSuspect, setSelectedSuspect] = useState<string | null>(null);

  if (!room || !player) return null;

  const isPolice = player.role === "Police";
  const suspects = room.players.filter(p => p.id !== player.id);

  if (!isPolice) {
    return (
      <div className="flex flex-col items-center justify-center text-center max-w-md w-full">
        <ShieldAlert className="w-24 h-24 text-blue-500 mb-6 animate-pulse" />
        <h2 className="text-3xl font-bold mb-4">Police Investigation</h2>
        <p className="text-zinc-400 text-lg">
          The Police is currently investigating and choosing a suspect. Act natural!
        </p>
        <div className="mt-12 flex items-center gap-3 text-zinc-500">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" />
          Waiting for decision...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-2xl">
      <div className="text-center mb-8">
        <ShieldAlert className="w-16 h-16 text-blue-500 mx-auto mb-4" />
        <h2 className="text-3xl font-bold mb-2">You are the Police</h2>
        <p className="text-zinc-400">Select the player you believe is the Thief.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mb-8">
        {suspects.map((suspect) => (
          <motion.button
            key={suspect.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedSuspect(suspect.id)}
            className={`relative flex flex-col items-center p-6 rounded-2xl border-2 transition-all ${
              selectedSuspect === suspect.id
                ? "bg-blue-500/10 border-blue-500 shadow-lg shadow-blue-500/20"
                : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
            }`}
          >
            {selectedSuspect === suspect.id && (
              <CheckCircle2 className="absolute top-3 right-3 w-5 h-5 text-blue-500" />
            )}
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mb-3 ${
              selectedSuspect === suspect.id ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-300"
            }`}>
              {suspect.name.charAt(0).toUpperCase()}
            </div>
            <span className="font-medium text-zinc-200">{suspect.name}</span>
          </motion.button>
        ))}
      </div>

      <button
        onClick={() => selectedSuspect && guessThief(selectedSuspect)}
        disabled={!selectedSuspect}
        className={`w-full max-w-md py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
          selectedSuspect
            ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25"
            : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
        }`}
      >
        Arrest Suspect
      </button>
    </div>
  );
}
