import { useEffect, useRef, useState } from "react";

export default function Chat({ socket, username }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    socket.emit("user_join", username);

    socket.on("chat_history", (history) => {
      setMessages(history);
    });

    socket.on("receive_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("system_message", (text) => {
      setMessages((prev) => [
        ...prev,
        { id: `sys-${Date.now()}`, system: true, text, timestamp: new Date().toISOString() },
      ]);
    });

    socket.on("user_list", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off("chat_history");
      socket.off("receive_message");
      socket.off("system_message");
      socket.off("user_list");
    };
  }, [socket, username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    socket.emit("send_message", { username, text: text.trim() });
    setText("");
  };

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chat-screen">
      <header className="chat-header">
        <div>
          <h2>Group Chat</h2>
          <span className="online-count">{onlineUsers.length} online</span>
        </div>
        <span className="me-badge">You: {username}</span>
      </header>

      <div className="messages-list">
        {messages.map((msg) =>
          msg.system ? (
            <div key={msg.id} className="system-message">
              {msg.text}
            </div>
          ) : (
            <div
              key={msg.id}
              className={`message-row ${msg.username === username ? "own" : ""}`}
            >
              <div className="message-bubble">
                {msg.username !== username && (
                  <span className="message-sender">{msg.username}</span>
                )}
                <p>{msg.text}</p>
                <span className="message-time">{formatTime(msg.timestamp)}</span>
              </div>
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      <form className="message-input-bar" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
