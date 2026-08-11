import React, { useState, useEffect } from "react";
const audioCtx =
  new (window.AudioContext ||
    window.webkitAudioContext)();
function beep(freq, duration, volume = 0.02) {
  const ctx = audioCtx;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.value = freq;

  gain.gain.value = volume;

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function chime(
  startFreq,
  endFreq,
  duration = 1.5,
  volume = 0.008
) {
  const ctx = audioCtx;

  const fundamental =
    ctx.createOscillator();

  const harmonic =
    ctx.createOscillator();

  const gain =
    ctx.createGain();

  fundamental.type = "sine";
  harmonic.type = "sine";

  fundamental.frequency.setValueAtTime(
    startFreq,
    ctx.currentTime
  );

  harmonic.frequency.setValueAtTime(
    startFreq * 1.5,
    ctx.currentTime
  );

  fundamental.frequency.exponentialRampToValueAtTime(
    endFreq,
    ctx.currentTime + duration
  );

  harmonic.frequency.exponentialRampToValueAtTime(
    endFreq * 1.5,
    ctx.currentTime + duration
  );

  gain.gain.setValueAtTime(
    volume,
    ctx.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + duration
  );

  fundamental.connect(gain);
  harmonic.connect(gain);
  gain.connect(ctx.destination);

  fundamental.start();
  harmonic.start();

  fundamental.stop(
    ctx.currentTime + duration
  );

  harmonic.stop(
    ctx.currentTime + duration
  );
}

function inhaleSound() {
  chime(
    396,
    528,
    1.4,
    0.006
  );
}
function bell(freq, decay = 3, volume = 0.02) {
  const ctx = audioCtx;

  const gain = ctx.createGain();

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc3 = ctx.createOscillator();

  osc1.type = "sine";
  osc2.type = "sine";
  osc3.type = "sine";

  osc1.frequency.value = freq;
  osc2.frequency.value = freq * 2.01;
  osc3.frequency.value = freq * 3.97;

  gain.gain.setValueAtTime(
    volume,
    ctx.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.00001,
    ctx.currentTime + decay
  );

  osc1.connect(gain);
  osc2.connect(gain);
  osc3.connect(gain);

  gain.connect(ctx.destination);

  osc1.start();
  osc2.start();
  osc3.start();

  osc1.stop(ctx.currentTime + decay);
  osc2.stop(ctx.currentTime + decay);
  osc3.stop(ctx.currentTime + decay);
  osc1.onended = () => osc1.disconnect();
osc2.onended = () => osc2.disconnect();
osc3.onended = () => osc3.disconnect();
}


function inhaleSound() {
  bell(587, 1.6, 0.008);
}

function exhaleSound() {
  bell(440, 1.6, 0.008);
}

function holdPing() {
  bell(784, 4, 0.03);
}

function recoveryPing() {
  bell(659, 4, 0.025);
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [totalRounds, setTotalRounds] =
  useState(3);
  const [sessionStart, setSessionStart] =
  useState(null);

const [sessionLength, setSessionLength] =
  useState(0);
  const [holdHistory, setHoldHistory] =

useState([]);
  const [phase, setPhase] =
    useState("breathing");

  const [breathMode, setBreathMode] =
    useState("INHALE");

  const [breathCount, setBreathCount] =
    useState(1);

  const [holdTime, setHoldTime] =
    useState(0);

  const [recoveryTime, setRecoveryTime] =
    useState(15);

  const [round, setRound] =
    useState(1);

  useEffect(() => {
    if (!started) return;

    let timer;

    if (phase === "breathing") {
      timer = setInterval(() => {
        if (breathMode === "INHALE") {
          inhaleSound();
          setBreathMode("EXHALE");
        } else {
          exhaleSound();
          setBreathMode("INHALE");

          setBreathCount((count) => {
            const next = count + 1;

            if (next > 40) {
              audioCtx.resume();
              holdPing();
              setHoldTime(0);
              setPhase("hold");
              return 40;
            }

            return next;
          });
        }
      }, 1500);
    }

    if (phase === "hold") {
      timer = setInterval(() => {
        setHoldTime((t) => t + 1);
      }, 1000);
    }

    if (phase === "recovery") {
      timer = setInterval(() => {
        setRecoveryTime((r) => {
          if (r <= 1) {

            const nextRound = round + 1;
          
            if (nextRound > totalRounds) {

              const duration =
                Math.floor(
                  (Date.now() - sessionStart) / 1000
                );
            
              setSessionLength(duration);
            
              setStarted(false);
              setRound(1);
            
              return 15;
            }
          
            setRound(nextRound);
          
            setBreathCount(1);
            setHoldTime(0);
            setRecoveryTime(15);
            setBreathMode("INHALE");
            setPhase("breathing");
          
            return 15;
          }

          return r - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [started, phase, breathMode]);
  if (!started && sessionLength > 0) {

    const bestHold =
      holdHistory.length > 0
        ? Math.max(...holdHistory)
        : 0;
  
    return (
      <div style={styles.page}>
        <h1>🌿 Session Complete</h1>
  
        <h2>
          Rounds Completed: {totalRounds}
        </h2>
  
        <h2>Breath Hold Results</h2>
  
        {holdHistory.map((hold, index) => (
  <p key={index}>
    Round {index + 1}:{" "}
    {hold < 60
      ? `0:${String(hold).padStart(2, "0")}`
      : `${Math.floor(hold / 60)}:${String(
          hold % 60
        ).padStart(2, "0")}`}
  </p>
))}
  
  <h2>
  Best Hold:{" "}
  {bestHold < 60
    ? `0:${String(bestHold).padStart(2, "0")}`
    : `${Math.floor(bestHold / 60)}:${String(
        bestHold % 60
      ).padStart(2, "0")}`}
</h2>
  
        <button
          style={styles.button}
          onClick={() => {
            setSessionLength(0);
            setHoldHistory([]);
          }}
        >
          Back Home
        </button>
      </div>
    );
  }
  
  if (!started) {
    return (
      <div style={styles.page}>
        <h1>🌬️ Breathe With Ben 🌿</h1>
  
        <h3>Select Number of Rounds</h3>
  
        <select
          value={totalRounds}
          onChange={(e) =>
            setTotalRounds(
              Number(e.target.value)
            )
          }
          style={{
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            fontSize: "18px",
            marginBottom: "20px",
            background: "#F3F1ED",
            color: "#5A885B"
          }}
        >
          <option value={1}>1 Round</option>
          <option value={2}>2 Rounds</option>
          <option value={3}>3 Rounds</option>
          <option value={4}>4 Rounds</option>
          <option value={5}>5 Rounds</option>
          <option value={6}>6 Rounds</option>
          <option value={8}>8 Rounds</option>
          <option value={10}>10 Rounds</option>
        </select>
  
        <button
  style={styles.button}
  onClick={() => {

    holdPing();

    setHoldHistory([]);
    setRound(1);
    setBreathCount(1);
    setHoldTime(0);
    setRecoveryTime(15);
    setPhase("breathing");
    setSessionStart(Date.now());
    setStarted(true);
  }}
>
          Start Session
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h2>Round {round}</h2>
      {phase === "breathing" && (
        <div
          onDoubleClick={() => {
            holdPing();
            setHoldTime(0);
            setPhase("hold");
          }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            cursor: "pointer"
          }}
        >
          <div
            style={{
              ...styles.orb,
              width:
                breathMode === "INHALE"
                  ? 320
                  : 220,
              height:
                breathMode === "INHALE"
                  ? 320
                  : 220
            }}
          />

          <h1>{breathMode}</h1>

          <h2>
            Breath {breathCount}/40
          </h2>

          <p>
            Double tap anywhere to start hold
          </p>
        </div>
      )}

      {phase === "hold" && (
        <>
          <h1
            style={{
              fontSize: 100
            }}
          >
{holdTime < 60
  ? `0:${String(holdTime).padStart(2, "0")}`
  : `${Math.floor(holdTime / 60)}:${String(
      holdTime % 60
    ).padStart(2, "0")}`}
          </h1>

          <h2>Breath Hold</h2>

          <button
            style={styles.button}
            onDoubleClick={() => {
              setHoldHistory((history) => [
                ...history,
                holdTime
              ]);
            
              recoveryPing();
              setRecoveryTime(15);
              setPhase("recovery");
            }}
            
          >
            Double Tap To End Hold
          </button>
        </>
      )}

      {phase === "recovery" && (
        <>
          <h1
            style={{
              fontSize: 100
            }}
          >
            {recoveryTime}
          </h1>

          <h2>Recovery Hold</h2>
        </>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    color: "#5A885B",
  
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial"
  },

  button: {
    background: "#5A885B",
    color: "#F3F1ED",
    border: "none",
    borderRadius: 25,
    padding: "16px 30px",
    fontSize: 18,
    cursor: "pointer"
  },

  orb: {
    borderRadius: "50%",
    transition: "all 1.5s ease",
    background:
    "radial-gradient(circle,#CFE3CF,#5A885B)",
    boxShadow:
      "0 0 120px rgba(0,150,255,.8)"
  }
};