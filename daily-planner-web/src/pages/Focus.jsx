import { useEffect, useState } from "react";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

const modes = [
  {
    id: "focus",
    label: "Concentrare",
    minutes: 25,
  },
  {
    id: "short",
    label: "Pauză scurtă",
    minutes: 5,
  },
  {
    id: "long",
    label: "Pauză lungă",
    minutes: 15,
  },
];

const messages = [
  "Progresul se construiește prin pași mici.",
  "Concentrează-te pe progres, nu pe perfecțiune.",
  "Fiecare minut de concentrare contează.",
  "Lucrurile mari încep cu pași mici.",
  "O pauză bine meritată îți poate reda energia.",
  "Ai încredere în ritmul tău.",
  "Astăzi este o nouă oportunitate.",
];

function getDateKey(timestamp = Date.now()) {
  const date = new Date(timestamp);

  return (
    `${date.getFullYear()}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${String(date.getDate()).padStart(2, "0")}`
  );
}

function getInitialData(key) {
  const defaults = {
    mode: "focus",
    remaining: 1500,
    endTime: null,
    history: [],
    goal: 6,
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem(key) || "{}"
    );

    return {
      ...defaults,
      ...saved,
      history: Array.isArray(saved.history)
        ? saved.history
        : [],
    };
  } catch {
    return defaults;
  }
}

function playSound() {
  try {
    const AudioContext =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioContext) return;

    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 660;

    gain.gain.setValueAtTime(
      0.15,
      context.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + 0.8
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.onended = () => context.close();

    oscillator.start();
    oscillator.stop(context.currentTime + 0.8);
  } catch {
    // Cronometrul funcționează și fără sunet.
  }
}

function Icon({ name, size = 22 }) {
  const paths = {
    play: "M8 5l12 7-12 7z",
    pause: "M9 5v14M15 5v14",
    reset: "M3 12a9 9 0 1 1 3 7M3 4v8h8",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2",
    target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    check: "M5 12l4 4L19 6",
    sparkles: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    coffee: "M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M7 2v3M12 2v3",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Focus() {
  const profile = getActiveProfile();

  const storageKey =
    `daily-planner-focus-${profile?.id}`;

  const [data, setData] = useState(
    () => getInitialData(storageKey)
  );

  const [now, setNow] = useState(Date.now());

  const [notice, setNotice] = useState("");

  const [saveError, setSaveError] =
    useState(false);

  const currentMode =
    modes.find((item) => item.id === data.mode) ||
    modes[0];

  const duration = currentMode.minutes * 60;

  const running = data.endTime !== null;

  const remaining = running
    ? Math.max(
        0,
        Math.ceil((data.endTime - now) / 1000)
      )
    : data.remaining;

  const progress = Math.min(
    100,
    Math.max(0, (remaining / duration) * 100)
  );

  const minutes = String(
    Math.floor(remaining / 60)
  ).padStart(2, "0");

  const seconds = String(
    remaining % 60
  ).padStart(2, "0");

  const today = getDateKey(now);

  const todaySessions = data.history.filter(
    (session) => session.date === today
  );

  const todayMinutes = todaySessions.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const totalMinutes = data.history.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const goalProgress = Math.min(
    100,
    Math.round(
      (todaySessions.length / data.goal) * 100
    )
  );

  const timerColor =
    data.mode === "focus"
      ? "var(--accent)"
      : "#65b49a";

  const message =
    messages[
      new Date(now).getDate() % messages.length
    ];

  // Salvarea datelor pentru profilul activ.

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(data)
      );

      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [data, storageKey]);

  // Actualizarea cronometrului.

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
  }, []);

  // Finalizarea automată a sesiunii.

  useEffect(() => {
    if (!running || remaining > 0) return;

    const completedAt = data.endTime;

    setData((previous) => {
      if (previous.endTime !== completedAt) {
        return previous;
      }

      const history =
        previous.mode === "focus"
          ? [
              ...previous.history,
              {
                id: completedAt,
                date: getDateKey(completedAt),
                minutes: currentMode.minutes,
                timestamp: completedAt,
              },
            ]
          : previous.history;

      return {
        ...previous,
        remaining: 0,
        endTime: null,
        history,
      };
    });

    setNotice(
      data.mode === "focus"
        ? "Felicitări! Ai finalizat o sesiune de concentrare. Este timpul pentru o pauză!"
        : "Pauza s-a terminat. Ești pregătită pentru o nouă sesiune?"
    );

    playSound();
  }, [
    running,
    remaining,
    data.endTime,
    data.mode,
    currentMode.minutes,
  ]);

  function changeMode(mode) {
    if (
      (running ||
        (remaining > 0 && remaining < duration)) &&
      !window.confirm(
        "Schimbarea modului va reseta sesiunea actuală. Continui?"
      )
    ) {
      return;
    }

    setData((previous) => ({
      ...previous,
      mode: mode.id,
      remaining: mode.minutes * 60,
      endTime: null,
    }));

    setNotice("");
  }

  function startTimer() {
    const timestamp = Date.now();

    const timeLeft =
      remaining > 0 ? remaining : duration;

    setNow(timestamp);

    setData((previous) => ({
      ...previous,
      remaining: timeLeft,
      endTime: timestamp + timeLeft * 1000,
    }));

    setNotice("");
  }

  function pauseTimer() {
    const timeLeft = Math.max(
      0,
      Math.ceil(
        (data.endTime - Date.now()) / 1000
      )
    );

    if (timeLeft === 0) {
      setNow(Date.now());
      return;
    }

    setData((previous) => ({
      ...previous,
      remaining: timeLeft,
      endTime: null,
    }));
  }

  function resetTimer() {
    setData((previous) => ({
      ...previous,
      remaining: duration,
      endTime: null,
    }));

    setNotice("");
  }

  function changeGoal(value) {
    setData((previous) => ({
      ...previous,
      goal: Number(value),
    }));
  }

  const radius = 110;
  const circumference = 2 * Math.PI * radius;

  return (
    <div>

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            SPAȚIUL TĂU DE PRODUCTIVITATE
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Focus Mode
          </h1>

          <p>
            Mai puține distrageri.
            Mai multă concentrare.
          </p>
        </div>
      </section>

      {/* CRONOMETRUL PRINCIPAL */}

      <section
        className="panel"
        style={{
          textAlign: "center",
          padding: "30px 18px",
        }}
      >

        {/* SELECTAREA MODULUI */}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          {modes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className="secondary"
              aria-pressed={data.mode === mode.id}
              onClick={() => changeMode(mode)}
              style={{
                background:
                  data.mode === mode.id
                    ? "var(--accent)"
                    : "var(--bg)",
                color:
                  data.mode === mode.id
                    ? "#ffffff"
                    : "var(--ink)",
                borderColor:
                  data.mode === mode.id
                    ? "var(--accent)"
                    : "var(--line)",
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* CERCUL ANIMAT */}

        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "300px",
            aspectRatio: "1",
            margin: "32px auto",
          }}
        >

          <svg
            viewBox="0 0 260 260"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r="110"
              fill="none"
              stroke="var(--line)"
              strokeWidth="10"
            />

            <circle
              cx="130"
              cy="130"
              r="110"
              fill="none"
              stroke={timerColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={
                circumference *
                (1 - progress / 100)
              }
              transform="rotate(-90 130 130)"
              style={{
                transition:
                  "stroke-dashoffset 0.5s linear",
              }}
            />

            <circle
              cx="130"
              cy="130"
              r="94"
              fill="var(--bg)"
            />
          </svg>

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
            }}
          >

            <span style={{ color: timerColor }}>
              <Icon
                name={
                  data.mode === "focus"
                    ? "target"
                    : "coffee"
                }
                size={28}
              />
            </span>

            <span
              style={{
                fontSize: "11px",
                letterSpacing: "2px",
                fontWeight: "600",
                color: timerColor,
              }}
            >
              {data.mode === "focus"
                ? "FOCUS TIME"
                : "BREAK TIME"}
            </span>

            <strong
              role="timer"
              style={{
                fontSize: "clamp(38px, 8vw, 56px)",
                fontVariantNumeric: "tabular-nums",
                color: "var(--ink)",
                lineHeight: "1",
              }}
            >
              {minutes}:{seconds}
            </strong>

            <span
              style={{
                fontSize: "12px",
                color: "var(--muted)",
              }}
            >
              {running
                ? "Sesiune în desfășurare"
                : remaining === 0
                ? "Sesiune finalizată"
                : remaining < duration
                ? "Sesiune întreruptă"
                : "Pregătită să începi?"}
            </span>

          </div>
        </div>

        {/* BUTOANELE CRONOMETRULUI */}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >

          <button
            type="button"
            className="primary"
            onClick={
              running ? pauseTimer : startTimer
            }
          >
            <Icon
              name={running ? "pause" : "play"}
              size={20}
            />

            {running
              ? "Pauză"
              : remaining > 0 &&
                remaining < duration
              ? "Continuă sesiunea"
              : "Pornește sesiunea"}
          </button>

          <button
            type="button"
            className="secondary"
            onClick={resetTimer}
          >
            <Icon name="reset" size={20} />
            Resetează
          </button>

        </div>

        {notice && (
          <div
            role="status"
            style={{
              marginTop: "24px",
              padding: "16px",
              borderRadius: "12px",
              background: "var(--bg)",
              color: "var(--accent)",
              lineHeight: "1.6",
              fontWeight: "600",
            }}
          >
            {notice}
          </div>
        )}

        {saveError && (
          <p role="alert" style={{ marginTop: "16px" }}>
            Progresul nu a putut fi salvat.
          </p>
        )}

        <p
          style={{
            marginTop: "24px",
            fontSize: "13px",
            color: "var(--muted)",
          }}
        >
          Un singur obiectiv. O singură sesiune.
          Fără distrageri.
        </p>

      </section>

      {/* STATISTICI */}

      <div
        className="metrics"
        style={{ margin: "24px 0" }}
      >
        {[
          {
            label: "Sesiuni astăzi",
            value: todaySessions.length,
            icon: "target",
            color: "var(--accent)",
          },
          {
            label: "Concentrare astăzi",
            value: `${todayMinutes} min`,
            icon: "clock",
            color: "#65b49a",
          },
          {
            label: "Total sesiuni",
            value: data.history.length,
            icon: "check",
            color: "var(--accent)",
          },
          {
            label: "Timp total",
            value: `${totalMinutes} min`,
            icon: "clock",
            color: "#d9a34e",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="panel metric"
          >
            <span style={{ color: item.color }}>
              <Icon name={item.icon} size={26} />
            </span>

            <p>{item.label}</p>

            <strong
              style={{
                fontSize: "28px",
                color: item.color,
              }}
            >
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* OBIECTIVUL ZILNIC */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <h2>Obiectivul zilei</h2>

            <p style={{ marginTop: "8px" }}>
              Stabilește câte sesiuni vrei să
              finalizezi astăzi.
            </p>
          </div>

          <select
            aria-label="Obiectiv zilnic"
            value={data.goal}
            onChange={(event) =>
              changeGoal(event.target.value)
            }
            style={{ width: "auto" }}
          >
            {[2, 3, 4, 5, 6, 8, 10].map(
              (goal) => (
                <option key={goal} value={goal}>
                  {goal} sesiuni
                </option>
              )
            )}
          </select>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              `repeat(${data.goal}, minmax(0, 1fr))`,
            gap: "6px",
            marginTop: "24px",
          }}
        >
          {Array.from(
            { length: data.goal },
            (_, index) => (
              <div
                key={index}
                style={{
                  height: "38px",
                  borderRadius: "8px",
                  background:
                    index < todaySessions.length
                      ? "var(--accent)"
                      : "var(--bg)",
                  border: "1px solid var(--line)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {index < todaySessions.length && (
                  <Icon name="check" size={18} />
                )}
              </div>
            )
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "14px",
            gap: "12px",
          }}
        >
          <p>
            {todaySessions.length} din {data.goal}
            {" "}sesiuni
          </p>

          <strong
            style={{ color: "var(--accent)" }}
          >
            {goalProgress}%
          </strong>
        </div>

        {todaySessions.length >= data.goal && (
          <p
            style={{
              marginTop: "18px",
              color: "#65b49a",
              fontWeight: "600",
            }}
          >
            Felicitări! Ți-ai atins obiectivul
            de astăzi!
          </p>
        )}

      </section>

      {/* ISTORICUL SESIUNILOR */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Istoricul sesiunilor</h2>

        <p style={{ marginTop: "8px" }}>
          Ultimele sesiuni de concentrare finalizate.
        </p>

        {data.history.length === 0 ? (
          <div
            className="empty"
            style={{
              textAlign: "center",
              padding: "30px 12px",
            }}
          >
            <span
              style={{ color: "var(--accent)" }}
            >
              <Icon name="clock" size={42} />
            </span>

            <h3 style={{ marginTop: "12px" }}>
              Prima sesiune te așteaptă
            </h3>

            <p style={{ marginTop: "8px" }}>
              Sesiunile finalizate vor apărea aici.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            {[...data.history]
              .reverse()
              .slice(0, 7)
              .map((session) => (
                <div
                  key={session.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px",
                    background: "var(--bg)",
                    borderRadius: "12px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <span
                    style={{ color: "#65b49a" }}
                  >
                    <Icon name="check" size={24} />
                  </span>

                  <div style={{ flex: 1 }}>
                    <strong>
                      Sesiune de concentrare
                    </strong>

                    <p
                      style={{
                        fontSize: "12px",
                        marginTop: "5px",
                      }}
                    >
                      {new Date(
                        session.timestamp
                      ).toLocaleString("ro-RO")}
                    </p>
                  </div>

                  <strong
                    style={{
                      color: "var(--accent)",
                    }}
                  >
                    {session.minutes} min
                  </strong>
                </div>
              ))}
          </div>
        )}

      </section>

      {/* MESAJUL MOTIVATIONAL */}

      <section
        className="panel"
        style={{
          marginTop: "24px",
          borderLeft: "4px solid var(--accent)",
          padding: "24px",
        }}
      >
        <span style={{ color: "var(--accent)" }}>
          <Icon name="sparkles" size={28} />
        </span>

        <h3 style={{ marginTop: "12px" }}>
          Un gând pentru tine, {profile?.name}
        </h3>

        <p
          style={{
            marginTop: "10px",
            fontStyle: "italic",
            lineHeight: "1.7",
          }}
        >
          „{message}”
        </p>
      </section>

    </div>
  );
}

export default Focus;