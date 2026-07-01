import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import Login from "./components/Login";
import Chat from "./components/Chat";
import { SERVER_URL } from "./config";
import "./App.css";

function App() {
  const [username, setUsername] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!username) return;

    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [username]);

  const handleLogin = (name) => {
    setUsername(name);
  };

  if (!username || !socket) {
    return <Login onLogin={handleLogin} />;
  }

  return <Chat socket={socket} username={username} />;
}

export default App;
