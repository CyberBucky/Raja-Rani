import { useGameStore } from "../store/gameStore";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Crown, Play, LogOut, Copy, Check } from "lucide-react";
import { useState } from "react";

export function Lobby() {
  const { room, player, startGame, closeRoom, error } = useGameStore();
  const [copied, setCopied] = useState(false);

  if (!room || !player) return null;

  const isHost = player.isHost;
  const canStart = room.players.length >= 5;

  const copyRoomCode = () => {
    navigator.clipboard.writeText(room.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl">
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">Lobby</h1>
            <div className="flex items-center gap-2 text-zinc-400">
              <span className="text-sm">Room Code:</span>
              <button 
                onClick={copyRoomCode}
                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1 rounded-md transition-colors font-mono font-bold tracking-widest"
              >
                {room.id}
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-sm text-zinc-400">Players</span>
              <span className="text-xl font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                {room.players.length}/10
              </span>
            </div>
            {isHost && (
              <button
                onClick={closeRoom}
                className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-colors"
                title="Close Room"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Player List */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex-1">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-zinc-400" />
            Connected Players
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AnimatePresence>
              {room.players.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex items-center justify-between p-4 rounded-xl border ${p.id === player.id ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-zinc-950 border-zinc-800'} ${!p.connected ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${p.id === player.id ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium flex items-center gap-2">
                        {p.name}
                        {p.id === player.id && <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">You</span>}
                      </span>
                      {!p.connected && <span className="text-xs text-red-400">Disconnected</span>}
                    </div>
                  </div>
                  {p.isHost && <Crown className="w-5 h-5 text-amber-400" />}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {room.players.length < 5 && (
            <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400/90 text-sm flex items-center justify-center text-center">
              Waiting for at least {5 - room.players.length} more player(s) to start...
            </div>
          )}
        </div>

        {/* Host Controls */}
        {isHost && (
          <div className="flex flex-col gap-3">
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button
              onClick={startGame}
              disabled={!canStart}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${canStart ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}
            >
              <Play className="w-6 h-6" />
              Start Game
            </button>
          </div>
        )}
        {!isHost && (
          <div className="text-center text-zinc-500 animate-pulse">
            Waiting for host to start the game...
          </div>
        )}
      </div>
    </div>
  );
}
