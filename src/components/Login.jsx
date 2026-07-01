import { useState } from "react";
import { SERVER_URL } from "../config";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${SERVER_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      onLogin(data.username);
    } catch (err) {
      setError("Could not reach server. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Welcome 👋</h1>
        <p className="subtitle">Enter a username to join the chat</p>

        <input
          type="text"
          placeholder="e.g. Prashant"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Joining..." : "Join Chat"}
        </button>
      </form>
    </div>
  );
}
