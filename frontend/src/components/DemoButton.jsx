import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, PlayCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ui } from "../lib/ui";

// "Try the demo": creates a sandbox account full of data, then opens the board
export default function DemoButton({ className = "", label = "Try the live demo", variant = "primary" }) {
  const { tryDemo } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    setLoading(true);
    try {
      await tryDemo();
      navigate("/board");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const style = variant === "primary" ? ui.btnPrimary : `${ui.btnGhost} border border-line bg-surface`;

  return (
    <div className={className}>
      <button type="button" onClick={start} disabled={loading} className={`${style} w-full`}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : <PlayCircle className="size-4" />}
        {loading ? "Preparing your demo…" : label}
      </button>
      {loading && <p className="mt-2 text-center text-xs text-muted">The first visit can take up to a minute while the server wakes up.</p>}
      {error && <p className={`${ui.alert} mt-2`}>{error}</p>}
    </div>
  );
}
