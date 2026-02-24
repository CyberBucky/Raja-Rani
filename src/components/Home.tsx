import React, { useState } from "react";
import { useGameStore } from "../store/gameStore";
import { motion } from "framer-motion";
import { Users, KeyRound, LogIn, Plus } from "lucide-react";

export function Home() {
  const { createRoom, joinRoom, error, clearError } = useGameStore();
  const [mode, setMode] = useState<"join" | "create">("join");
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!name.trim()) return;

    if (mode === "create") {
      createRoom(name, password);
    } else {
      if (!roomId.trim()) return;
      joinRoom(roomId, name, password);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Folding Paper</h1>
          <p className="text-zinc-400">Social deduction party game</p>
        </div>

        <div className="flex bg-zinc-800/50 p-1 rounded-lg mb-6">
          <button
            onClick={() => { setMode("join"); clearError(); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === "join" ? "bg-zinc-700 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
          >
            Join Room
          </button>
          <button
            onClick={() => { setMode("create"); clearError(); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === "create" ? "bg-zinc-700 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
          >
            Create Room
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">Nickname</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                required
                maxLength={15}
              />
            </div>
          </div>

          {mode === "join" && (
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Room Code</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  placeholder="4-letter code"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow uppercase"
                  required
                  maxLength={4}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              Password <span className="text-zinc-600">(Optional)</span>
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Room password"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
              />
            </div>
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg p-3"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-6"
          >
            {mode === "join" ? (
              <><LogIn className="w-5 h-5" /> Join Game</>
            ) : (
              <><Plus className="w-5 h-5" /> Create Game</>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
