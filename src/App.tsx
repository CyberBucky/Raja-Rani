import { useEffect } from "react";
import { useGameStore } from "./store/gameStore";
import { Home } from "./components/Home";
import { Lobby } from "./components/Lobby";
import { Game } from "./components/Game";

export default function App() {
  const { connect, room, reconnectRoom } = useGameStore();

  useEffect(() => {
    connect();
    const session = localStorage.getItem("folding_paper_session");
    if (session) {
      const { roomId, playerId } = JSON.parse(session);
      reconnectRoom(roomId, playerId);
    }
  }, [connect, reconnectRoom]);

  if (!room) {
    return <Home />;
  }

  if (room.status === "lobby") {
    return <Lobby />;
  }

  return <Game />;
}
