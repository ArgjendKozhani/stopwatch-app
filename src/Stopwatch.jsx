import { useState, useEffect, useRef } from "react";

function Stopwatch() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  const startTimeRef = useRef(0);
  const intervalRef = useRef(null);
  const isRunningRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - elapsed;
      intervalRef.current = setInterval(() => {
        setElapsed(Date.now() - startTimeRef.current);
      }, 10);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === "BUTTON") return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsRunning((r) => !r);
      }
      if (e.code === "KeyR") {
        setIsRunning(false);
        setElapsed(0);
        setLaps([]);
      }
      if (e.code === "KeyL" && isRunningRef.current) {
        setLaps((prev) => [...prev, elapsedRef.current]);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const toggle = () => setIsRunning((r) => !r);

  const handleLap = () => {
    if (isRunning) setLaps((prev) => [...prev, elapsed]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsed(0);
    setLaps([]);
  };

  const format = (ms) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    const base = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
    return h > 0 ? `${String(h).padStart(2, "0")}:${base}` : base;
  };

  const lapSplits = laps.map((total, i) => total - (laps[i - 1] ?? 0));
  const minSplit = laps.length > 1 ? Math.min(...lapSplits) : null;
  const maxSplit = laps.length > 1 ? Math.max(...lapSplits) : null;

  const startLabel = isRunning ? "Pause" : elapsed > 0 ? "Resume" : "Start";

  return (
    <div className="sw-container">
      <div className="sw-card">
        <p className="sw-label">STOPWATCH</p>

        <div className={`sw-display${isRunning ? " active" : ""}`}>
          <span className="sw-time">{format(elapsed)}</span>
        </div>

        <div className="sw-controls">
          <button
            className={`sw-btn sw-btn-primary${isRunning ? " pause" : ""}`}
            onClick={toggle}
          >
            {startLabel}
          </button>
          <button
            className="sw-btn sw-btn-lap"
            onClick={handleLap}
            disabled={!isRunning}
          >
            Lap
          </button>
          <button
            className="sw-btn sw-btn-reset"
            onClick={handleReset}
            disabled={elapsed === 0}
          >
            Reset
          </button>
        </div>

        {laps.length > 0 && (
          <div className="sw-laps">
            <div className="sw-laps-header">
              <span>Lap</span>
              <span>Split</span>
              <span>Total</span>
            </div>
            <ul className="sw-laps-list">
              {[...laps].reverse().map((total, ri) => {
                const i = laps.length - 1 - ri;
                const split = lapSplits[i];
                const cls =
                  split === minSplit
                    ? " best"
                    : split === maxSplit
                    ? " worst"
                    : "";
                return (
                  <li key={i} className={`sw-lap-item${cls}`}>
                    <span className="sw-lap-num">{i + 1}</span>
                    <span className="sw-lap-split">{format(split)}</span>
                    <span className="sw-lap-total">{format(total)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <p className="sw-hint">
          Space &mdash; Start / Pause &nbsp;&bull;&nbsp; L &mdash; Lap
          &nbsp;&bull;&nbsp; R &mdash; Reset
        </p>
      </div>
    </div>
  );
}

export default Stopwatch;