import { useEffect, useState, useRef } from "react";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

const modes = [
  { id: "focus", label: "Concentrare" },
  { id: "short", label: "Pauză scurtă" },
  { id: "long", label: "Pauză lungă" },
];

const defaultDurations = {
  focus: 25,
  short: 5,
  long: 15,
};

const defaultSounds = {
  focus: "classic",
  short: "bell",
  long: "zen",
};

const sounds = [
  {
    id: "classic",
    name: "Alarmă clasică",
    description: "Semnale sonore repetate",
    icon: "clock",
    color: "#9475c9",
    type: "sine",
    notes: [880, 1100, 1320, 880, 1100, 1320],
    interval: 0.32,
    length: 0.24,
  },
  {
    id: "bell",
    name: "Clopoțel",
    description: "Tonuri delicate și plăcute",
    icon: "bell",
    color: "#d9a34e",
    type: "sine",
    notes: [1046, 1318, 1568, 1318],
    interval: 0.55,
    length: 0.85,
  },
  {
    id: "digital",
    name: "Alarmă digitală",
    description: "Sunet electronic și energic",
    icon: "radio",
    color: "#527fc5",
    type: "square",
    notes: [660, 990, 660, 990, 1320],
    interval: 0.22,
    length: 0.16,
  },
  {
    id: "zen",
    name: "Zen",
    description: "Tonuri calme și relaxante",
    icon: "leaf",
    color: "#65b49a",
    type: "sine",
    notes: [261.63, 329.63, 392, 523.25],
    interval: 0.8,
    length: 1.2,
  },
  {
    id: "melody",
    name: "Melodie",
    description: "O succesiune de note muzicale",
    icon: "music",
    color: "#c96d94",
    type: "triangle",
    notes: [
      523.25, 659.25, 783.99, 659.25,
      587.33, 698.46, 880, 1046.5,
    ],
    interval: 0.3,
    length: 0.27,
  },
  {
    id: "urgent",
    name: "Alarmă intensă",
    description: "Semnale rapide și puternice",
    icon: "alert",
    color: "#e07885",
    type: "sawtooth",
    notes: [
      740, 1100, 740, 1100,
      740, 1100, 740, 1100,
    ],
    interval: 0.2,
    length: 0.15,
  },
  {
    id: "manea",
    name: "Așa sunt zilele mele",
    description: "Adrian Minune — ai terminat sesiunea, ești pe valoare!",
    icon: "music",
    color: "#e5ad38",
    type: "mp3",
    src: `${import.meta.env.BASE_URL}sounds/manea.mp3`,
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

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function validDuration(value, fallback) {
  const number = Number(value);

  return Number.isInteger(number) &&
    number >= 1 &&
    number <= 180
    ? number
    : fallback;
}

function validSound(value, fallback) {
  return sounds.some((sound) => sound.id === value)
    ? value
    : fallback;
}

function getInitialData(key) {
  const defaults = {
    mode: "focus",
    remaining: 1500,
    endTime: null,
    history: [],
    goal: 6,
    durations: { ...defaultDurations },
    alarmSounds: { ...defaultSounds },
    soundEnabled: true,
    repeatAlarm: false,
    volume: 80,
  };

  try {
    const saved =
      JSON.parse(localStorage.getItem(key) || "{}") || {};

    const durations = {
      focus: validDuration(saved.durations?.focus, 25),
      short: validDuration(saved.durations?.short, 5),
      long: validDuration(saved.durations?.long, 15),
    };

    const alarmSounds = {
      focus: validSound(saved.alarmSounds?.focus, "classic"),
      short: validSound(saved.alarmSounds?.short, "bell"),
      long: validSound(saved.alarmSounds?.long, "zen"),
    };

    const mode = modes.some(
      (item) => item.id === saved.mode
    )
      ? saved.mode
      : "focus";

    const duration = durations[mode] * 60;

    return {
      ...defaults,
      ...saved,
      mode,
      durations,
      alarmSounds,

      remaining: Number.isFinite(saved.remaining)
        ? Math.max(
            0,
            Math.min(duration, Math.floor(saved.remaining))
          )
        : duration,

      endTime: Number.isFinite(saved.endTime)
        ? saved.endTime
        : null,

      history: Array.isArray(saved.history)
        ? saved.history
        : [],

      goal: [2, 3, 4, 5, 6, 8, 10].includes(saved.goal)
        ? saved.goal
        : 6,

      soundEnabled: saved.soundEnabled !== false,
      repeatAlarm: saved.repeatAlarm === true,

      volume: Number.isFinite(saved.volume)
        ? Math.max(0, Math.min(100, saved.volume))
        : 80,
    };
  } catch {
    return defaults;
  }
}

// ICONITE

function Icon({ name, size = 22 }) {
  const paths = {
    play: "M8 5l12 7-12 7z",
    pause: "M9 5v14M15 5v14",
    reset: "M3 12a9 9 0 1 1 3 7M3 4v8h8",
    clock:
      "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2",
    target:
      "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    check: "M5 12l4 4L19 6",
    coffee:
      "M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M7 2v3M12 2v3",
    volume:
      "M3 9v6h4l5 4V5L7 9H3M16 9a4 4 0 0 1 0 6M19 5a9 9 0 0 1 0 14",
    mute:
      "M3 9v6h4l5 4V5L7 9H3M16 9l6 6M22 9l-6 6",
    settings:
      "M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6",
    bell:
      "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
    save:
      "M4 3h13l4 4v14H3V3zM7 3v7h10V3M7 21v-7h10v7",
    alert:
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 7v6M12 17h.01",
    music:
      "M9 18V5l12-3v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    leaf:
      "M20 3C9 3 3 9 5 17c8 4 15-2 15-14ZM3 21l11-11",
    radio:
      "M12 12h.01M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14",
    stop: "M6 6h12v12H6z",
    repeat:
      "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
    sparkles:
      "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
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
      <path d={paths[name] || paths.clock} />
    </svg>
  );
}

// STILURI

const flexCenter = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
};

const descriptionStyle = {
  color: "var(--muted)",
  marginTop: "8px",
  lineHeight: "1.6",
};

const sectionStyle = {
  marginTop: "24px",
  padding: "26px",
};

const innerCardStyle = {
  padding: "20px",
  background: "var(--bg)",
  border: "1px solid var(--line)",
  borderRadius: "14px",
};

function SectionTitle({ icon, title, description }) {
  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <span style={{ color: "var(--accent)" }}>
          <Icon name={icon} size={28} />
        </span>

        <h2>{title}</h2>
      </div>

      {description && (
        <p style={descriptionStyle}>
          {description}
        </p>
      )}
    </>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={onChange}
      style={{
        position: "relative",
        width: "52px",
        height: "30px",
        borderRadius: "999px",
        border: "none",
        cursor: "pointer",
        flexShrink: 0,
        background: checked
          ? "var(--accent)"
          : "var(--line)",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "4px",
          left: checked ? "26px" : "4px",
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          background: "#ffffff",
          transition: "left 0.2s",
        }}
      />
    </button>
  );
}

// PAGINA FOCUS MODE

function Focus() {
  const profile = getActiveProfile();

  const storageKey =
    `daily-planner-focus-${profile?.id}`;

  const [data, setData] = useState(
    () => getInitialData(storageKey)
  );

  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState("");
  const [settingsNotice, setSettingsNotice] = useState("");
  const [soundNotice, setSoundNotice] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [alarmPlaying, setAlarmPlaying] = useState(false);
  const [previewSound, setPreviewSound] = useState(null);
  const [soundMode, setSoundMode] = useState(data.mode);

  const [customDurations, setCustomDurations] =
    useState(() => ({
      focus: String(data.durations.focus),
      short: String(data.durations.short),
      long: String(data.durations.long),
    }));

  // REFERINTE AUDIO

  const audioRef = useRef(null);
  const mp3Ref = useRef(null);
  const mp3SourceRef = useRef(null);
  const mp3GainRef = useRef(null);
  const oscillatorsRef = useRef([]);
  const alarmIntervalRef = useRef(null);
  const soundTimeoutRef = useRef(null);
  const completedRef = useRef(null);
  const audioRequestRef = useRef(0);

  // INITIALIZAREA SISTEMULUI AUDIO

  async function prepareAudio() {
    try {
      const AudioContext =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!AudioContext) return null;

      if (
        !audioRef.current ||
        audioRef.current.state === "closed"
      ) {
        audioRef.current = new AudioContext();
      }

      const context = audioRef.current;

      if (context.state !== "running") {
        await context.resume();
      }

      return context.state === "running"
        ? context
        : null;
    } catch {
      return null;
    }
  }

  // INITIALIZAREA FISIERULUI MP3

  function prepareMp3(context) {
    if (!mp3Ref.current) {
      const sound = sounds.find(
        (item) => item.id === "manea"
      );

      const audio = new Audio(sound.src);

      audio.preload = "auto";

      mp3Ref.current = audio;

      const source =
        context.createMediaElementSource(audio);

      const gain = context.createGain();

      gain.gain.value = 0;

      source.connect(gain);
      gain.connect(context.destination);

      mp3SourceRef.current = source;
      mp3GainRef.current = gain;
    }

    return mp3Ref.current;
  }

  // PREGATIREA MP3-ULUI LA APASAREA START

  async function unlockMp3() {
    const request = audioRequestRef.current;

    const context = await prepareAudio();

    if (
      !context ||
      request !== audioRequestRef.current
    ) {
      return;
    }

    try {
      const audio = prepareMp3(context);

      mp3GainRef.current.gain.value = 0;

      audio.loop = false;

      await audio.play();

      if (request !== audioRequestRef.current) {
        return;
      }

      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Browserul poate restrictiona redarea automata.
    }
  }

  // OPRIREA SUNETELOR

  function clearAudio() {
    audioRequestRef.current += 1;

    if (alarmIntervalRef.current !== null) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }

    if (soundTimeoutRef.current !== null) {
      clearTimeout(soundTimeoutRef.current);
      soundTimeoutRef.current = null;
    }

    if (mp3Ref.current) {
      const audio = mp3Ref.current;

      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.loop = false;

      try {
        audio.currentTime = 0;
      } catch {
        // Fisierul poate sa nu fie inca incarcat.
      }
    }

    const activeOscillators =
      oscillatorsRef.current;

    oscillatorsRef.current = [];

    activeOscillators.forEach((item) => {
      try {
        item.oscillator.stop();
      } catch {
        // Sunetul este deja oprit.
      }

      try {
        item.oscillator.disconnect();
        item.gain.disconnect();
      } catch {
        // Resurse deja eliberate.
      }
    });
  }

  function stopAlarm() {
    clearAudio();
    setAlarmPlaying(false);
    setPreviewSound(null);
  }

  // REDAREA FISIERULUI MP3

  async function playMp3(
    context,
    volume,
    repeat,
    preview
  ) {
    const request = audioRequestRef.current;

    const audio = prepareMp3(context);

    audio.pause();
    audio.currentTime = 0;
    audio.loop = repeat && !preview;

    mp3GainRef.current.gain.value = volume / 100;

    audio.onended = () => {
      if (request !== audioRequestRef.current) {
        return;
      }

      setAlarmPlaying(false);
      setPreviewSound(null);
      setSoundNotice("Melodia s-a terminat.");
    };

    audio.onerror = () => {
      if (request !== audioRequestRef.current) {
        return;
      }

      stopAlarm();

      setSoundNotice(
        "Fișierul manea.mp3 nu a putut fi încărcat. Verifică folderul public/sounds."
      );
    };

    await audio.play();

    if (request !== audioRequestRef.current) {
      return false;
    }

    if (preview) {
      setPreviewSound("manea");

      // Previzualizarea dureaza 20 de secunde.

      soundTimeoutRef.current = setTimeout(() => {
        stopAlarm();

        setSoundNotice(
          "Previzualizarea melodiei s-a terminat."
        );
      }, 20000);
    } else {
      setAlarmPlaying(true);
    }

    setSoundNotice(
      "Se redă: Adrian Minune — Așa sunt zilele mele"
    );

    return true;
  }

  // GENERAREA ALARMELOR ELECTRONICE

  function playSound(context, soundId, volume) {
    const sound =
      sounds.find((item) => item.id === soundId) ||
      sounds[0];

    if (
      !context ||
      context.state !== "running" ||
      sound.type === "mp3"
    ) {
      return 0;
    }

    const start = context.currentTime + 0.03;

    const overlapping =
      Math.ceil(sound.length / sound.interval);

    const loudness =
      (volume / 100) *
      (
        sound.type === "square" ||
        sound.type === "sawtooth"
          ? 0.12
          : 0.32
      ) /
      Math.max(1, overlapping);

    sound.notes.forEach((frequency, index) => {
      const oscillator =
        context.createOscillator();

      const gain = context.createGain();

      const time =
        start + index * sound.interval;

      oscillator.type = sound.type;

      oscillator.frequency.setValueAtTime(
        frequency,
        time
      );

      gain.gain.setValueAtTime(0, time);

      gain.gain.linearRampToValueAtTime(
        loudness,
        time + Math.min(0.025, sound.length / 3)
      );

      gain.gain.linearRampToValueAtTime(
        0,
        time + sound.length
      );

      oscillator.connect(gain);
      gain.connect(context.destination);

      const item = {
        oscillator,
        gain,
      };

      oscillatorsRef.current.push(item);

      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();

        oscillatorsRef.current =
          oscillatorsRef.current.filter(
            (entry) => entry !== item
          );
      };

      oscillator.start(time);

      oscillator.stop(
        time + sound.length + 0.02
      );
    });

    return (
      (sound.notes.length - 1) *
        sound.interval +
      sound.length +
      0.1
    ) * 1000;
  }

  // ALARMA DE FINALIZARE

  async function startAlarm(soundId, volume, repeat) {
    stopAlarm();

    const request = audioRequestRef.current;

    const context = audioRef.current;

    if (!context || context.state !== "running") {
      setSoundNotice(
        "Browserul nu a permis redarea automată. Apasă butonul Redă alarma."
      );

      return;
    }

    if (volume === 0) {
      setSoundNotice(
        "Alarma nu se aude deoarece volumul este 0%."
      );

      return;
    }

    try {
      // REDAREA MANELEI ADEVARATE

      if (soundId === "manea") {
        await playMp3(
          context,
          volume,
          repeat,
          false
        );

        return;
      }

      // REDAREA CELORLALTE ALARME

      const length = playSound(
        context,
        soundId,
        volume
      );

      setAlarmPlaying(true);

      setSoundNotice(
        "Alarma de finalizare a pornit."
      );

      if (repeat) {
        alarmIntervalRef.current = setInterval(
          () => {
            if (context.state !== "running") {
              stopAlarm();

              setSoundNotice(
                "Redarea sunetului a fost întreruptă."
              );

              return;
            }

            try {
              playSound(context, soundId, volume);
            } catch {
              stopAlarm();
              setSoundNotice(
                "Alarma nu a putut fi redată."
              );
            }
          },
          length + 1200
        );
      } else {
        soundTimeoutRef.current = setTimeout(
          () => {
            setAlarmPlaying(false);
            soundTimeoutRef.current = null;
            setSoundNotice("Alarma s-a terminat.");
          },
          length
        );
      }
    } catch {
      if (request !== audioRequestRef.current) {
        return;
      }

      stopAlarm();

      setSoundNotice(
        "Alarma nu a putut fi redată. Verifică fișierul audio și permisiunile browserului."
      );
    }
  }

  // TESTAREA SUNETELOR

  async function testSound(soundId) {
    stopAlarm();

    const request = audioRequestRef.current;

    const context = await prepareAudio();

    if (request !== audioRequestRef.current) {
      return;
    }

    if (!context) {
      setSoundNotice(
        "Browserul nu permite redarea sunetului."
      );

      return;
    }

    if (data.volume === 0) {
      setSoundNotice(
        "Mărește volumul pentru a asculta alarma."
      );

      return;
    }

    try {
      if (soundId === "manea") {
        await playMp3(
          context,
          data.volume,
          false,
          true
        );

        return;
      }

      const length = playSound(
        context,
        soundId,
        data.volume
      );

      setPreviewSound(soundId);

      const sound = sounds.find(
        (item) => item.id === soundId
      );

      setSoundNotice(`Se redă: ${sound.name}`);

      soundTimeoutRef.current = setTimeout(() => {
        setPreviewSound(null);
        soundTimeoutRef.current = null;

        setSoundNotice(
          "Testarea sunetului s-a terminat."
        );
      }, length);
    } catch {
      if (request !== audioRequestRef.current) {
        return;
      }

      stopAlarm();

      setSoundNotice(
        "Sunetul nu a putut fi redat. Verifică fișierul MP3."
      );
    }
  }

  // REDARE MANUALA DACA BROWSERUL BLOCHEAZA ALARMA

  async function replayAlarm() {
    const context = await prepareAudio();

    if (context) {
      startAlarm(
        data.alarmSounds[data.mode],
        data.volume,
        data.repeatAlarm
      );
    } else {
      setSoundNotice(
        "Sunetul nu este disponibil în browser."
      );
    }
  }

  // CALCULAREA TIMPULUI

  const currentMode =
    modes.find((item) => item.id === data.mode) ||
    modes[0];

  const duration =
    data.durations[currentMode.id] * 60;

  const running = data.endTime !== null;

  const remaining = running
    ? Math.max(
        0,
        Math.ceil((data.endTime - now) / 1000)
      )
    : data.remaining;

  const progress = Math.max(
    0,
    Math.min(100, (remaining / duration) * 100)
  );

  const minutes = String(
    Math.floor(remaining / 60)
  ).padStart(2, "0");

  const seconds = String(
    remaining % 60
  ).padStart(2, "0");

  const timerColor =
    data.mode === "focus"
      ? "var(--accent)"
      : "#65b49a";

  const currentSound =
    sounds.find(
      (sound) =>
        sound.id === data.alarmSounds[data.mode]
    ) || sounds[0];

  // STATISTICI

  const today = getDateKey(now);

  const todaySessions = data.history.filter(
    (session) => session.date === today
  );

  const todayMinutes = todaySessions.reduce(
    (total, session) =>
      total + (Number(session.minutes) || 0),
    0
  );

  const totalMinutes = data.history.reduce(
    (total, session) =>
      total + (Number(session.minutes) || 0),
    0
  );

  const goalProgress = Math.min(
    100,
    Math.round(
      (todaySessions.length / data.goal) * 100
    )
  );

  const message =
    messages[
      new Date(now).getDate() % messages.length
    ];

  // SALVARE AUTOMATA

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

  // ACTUALIZAREA CRONOMETRULUI

  useEffect(() => {
    function updateTimer() {
      setNow(Date.now());
    }

    const interval = setInterval(
      updateTimer,
      250
    );

    window.addEventListener(
      "focus",
      updateTimer
    );

    document.addEventListener(
      "visibilitychange",
      updateTimer
    );

    return () => {
      clearInterval(interval);

      window.removeEventListener(
        "focus",
        updateTimer
      );

      document.removeEventListener(
        "visibilitychange",
        updateTimer
      );
    };
  }, []);

  // ELIBERAREA RESURSELOR AUDIO

  useEffect(() => {
    return () => {
      clearAudio();

      if (mp3SourceRef.current) {
        mp3SourceRef.current.disconnect();
        mp3SourceRef.current = null;
      }

      if (mp3GainRef.current) {
        mp3GainRef.current.disconnect();
        mp3GainRef.current = null;
      }

      if (mp3Ref.current) {
        mp3Ref.current.removeAttribute("src");
        mp3Ref.current.load();
        mp3Ref.current = null;
      }

      const context = audioRef.current;

      audioRef.current = null;

      if (context && context.state !== "closed") {
        context.close().catch(() => {});
      }
    };
  }, []);

  // FINALIZAREA SESIUNII

  useEffect(() => {
    if (!running || remaining > 0) return;

    const completedAt = data.endTime;

    if (completedRef.current === completedAt) {
      return;
    }

    completedRef.current = completedAt;

    setData((previous) => {
      if (previous.endTime !== completedAt) {
        return previous;
      }

      const alreadyRecorded =
        previous.history.some(
          (session) => session.id === completedAt
        );

      const history =
        previous.mode === "focus" &&
        !alreadyRecorded
          ? [
              ...previous.history,
              {
                id: completedAt,
                date: getDateKey(completedAt),
                minutes:
                  previous.durations[previous.mode],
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

    const isManea =
      data.soundEnabled &&
      data.alarmSounds[data.mode] === "manea";

    setNotice(
      data.mode === "focus"
        ? isManea
          ? "Ai terminat sesiunea! Ești pe valoare! Acum meriți o pauză."
          : "Felicitări! Ai finalizat sesiunea de concentrare!"
        : "Pauza s-a terminat! Poți începe o nouă sesiune."
    );

    if (data.soundEnabled) {
      startAlarm(
        data.alarmSounds[data.mode],
        data.volume,
        data.repeatAlarm
      );
    }
  }, [
    running,
    remaining,
    data.endTime,
    data.mode,
    data.soundEnabled,
    data.volume,
    data.repeatAlarm,
    data.alarmSounds,
  ]);

  // SCHIMBAREA MODULUI

  function changeMode(mode) {
    if (mode.id === data.mode) return;

    if (
      (
        running ||
        (remaining > 0 && remaining < duration)
      ) &&
      !window.confirm(
        "Schimbarea modului va reseta sesiunea actuală. Continui?"
      )
    ) {
      return;
    }

    stopAlarm();

    setData((previous) => ({
      ...previous,
      mode: mode.id,
      remaining:
        previous.durations[mode.id] * 60,
      endTime: null,
    }));

    setSoundMode(mode.id);
    setNotice("");
    setSoundNotice("");
  }

  // PORNIREA CRONOMETRULUI

  function startTimer() {
    if (running) return;

    stopAlarm();

    setSoundNotice("");

    if (data.soundEnabled) {
      if (currentSound.id === "manea") {
        unlockMp3();
      } else {
        prepareAudio().then((context) => {
          if (!context) {
            setSoundNotice(
              "Cronometrul funcționează, dar alarma nu este disponibilă."
            );
          }
        });
      }
    }

    const timestamp = Date.now();

    const timeLeft =
      remaining > 0
        ? remaining
        : duration;

    setNow(timestamp);

    setData((previous) => ({
      ...previous,
      remaining: timeLeft,
      endTime:
        timestamp + timeLeft * 1000,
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
    stopAlarm();

    setData((previous) => ({
      ...previous,
      remaining:
        previous.durations[previous.mode] * 60,
      endTime: null,
    }));

    setNotice("");
    setSoundNotice("");
  }

  // DURATE PERSONALIZATE

  function applyDurations(durations, message) {
    const activeDurationChanged =
      durations[data.mode] !==
      data.durations[data.mode];

    if (
      activeDurationChanged &&
      (
        running ||
        (remaining > 0 && remaining < duration)
      ) &&
      !window.confirm(
        "Modificarea duratei va reseta sesiunea actuală. Continui?"
      )
    ) {
      return;
    }

    if (activeDurationChanged) {
      stopAlarm();
      setNotice("");
    }

    setData((previous) => ({
      ...previous,
      durations,

      remaining: activeDurationChanged
        ? durations[previous.mode] * 60
        : previous.remaining,

      endTime: activeDurationChanged
        ? null
        : previous.endTime,
    }));

    setCustomDurations({
      focus: String(durations.focus),
      short: String(durations.short),
      long: String(durations.long),
    });

    setSettingsNotice(message);
  }

  function saveDurations(event) {
    event.preventDefault();

    const durations = {
      focus: Number(customDurations.focus),
      short: Number(customDurations.short),
      long: Number(customDurations.long),
    };

    const valid = Object.values(durations).every(
      (value) =>
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 180
    );

    if (!valid) {
      setSettingsNotice(
        "Introdu valori între 1 și 180 de minute."
      );

      return;
    }

    applyDurations(
      durations,
      "Duratele personalizate au fost salvate!"
    );
  }

  function resetDurations() {
    applyDurations(
      { ...defaultDurations },
      "Duratele implicite au fost restaurate."
    );
  }

  // SELECTAREA SUNETELOR

  function selectSound(soundId) {
    stopAlarm();

    setData((previous) => ({
      ...previous,
      alarmSounds: {
        ...previous.alarmSounds,
        [soundMode]: soundId,
      },
    }));

    const sound = sounds.find(
      (item) => item.id === soundId
    );

    const mode = modes.find(
      (item) => item.id === soundMode
    );

    setSoundNotice(
      `${sound.name} a fost salvat pentru ${mode.label}.`
    );

    if (soundId === "manea") {
      unlockMp3();
    }
  }

  function applySoundToAll() {
    const selected =
      data.alarmSounds[soundMode];

    stopAlarm();

    setData((previous) => ({
      ...previous,
      alarmSounds: {
        focus: selected,
        short: selected,
        long: selected,
      },
    }));

    setSoundNotice(
      "Sunetul selectat a fost aplicat tuturor modurilor."
    );

    if (selected === "manea") {
      unlockMp3();
    }
  }

  function resetSounds() {
    stopAlarm();

    setData((previous) => ({
      ...previous,
      alarmSounds: { ...defaultSounds },
    }));

    setSoundNotice(
      "Sunetele implicite au fost restaurate."
    );
  }

  function toggleSound() {
    const enabled = !data.soundEnabled;

    setData((previous) => ({
      ...previous,
      soundEnabled: enabled,
    }));

    if (enabled) {
      if (currentSound.id === "manea") {
        unlockMp3();
      } else {
        prepareAudio();
      }

      setSoundNotice(
        "Alarma sonoră a fost activată."
      );
    } else {
      stopAlarm();

      setSoundNotice(
        "Alarma sonoră a fost dezactivată."
      );
    }
  }

  function toggleRepeat() {
    stopAlarm();

    setData((previous) => ({
      ...previous,
      repeatAlarm: !previous.repeatAlarm,
    }));

    setSoundNotice("");
  }

  function changeVolume(value) {
    const volume = Number(value);

    setData((previous) => ({
      ...previous,
      volume,
    }));

    // Volumul MP3 se modifica in timp real.

    if (
      mp3Ref.current &&
      !mp3Ref.current.paused &&
      mp3GainRef.current
    ) {
      mp3GainRef.current.gain.value =
        volume / 100;
    } else {
      stopAlarm();
    }
  }

  function changeGoal(value) {
    setData((previous) => ({
      ...previous,
      goal: Number(value),
    }));
  }

  const circumference = 2 * Math.PI * 110;

  return (
    <div>
      {/* ANTET */}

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
            În ritmul tău.
          </p>
        </div>
      </section>

      {/* CRONOMETRU */}

      <section
        className="panel"
        style={{
          textAlign: "center",
          padding: "30px 18px",
        }}
      >
        <div
          style={{
            ...flexCenter,
            flexWrap: "wrap",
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
                padding: "12px 20px",
              }}
            >
              {mode.label}

              <small
                style={{
                  display: "block",
                  marginTop: "5px",
                  opacity: 0.8,
                }}
              >
                {data.durations[mode.id]} min
              </small>
            </button>
          ))}
        </div>

        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "320px",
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

            <small style={{ color: "var(--muted)" }}>
              Durată: {data.durations[data.mode]} min
            </small>
          </div>
        </div>

        <div
          style={{
            ...flexCenter,
            flexWrap: "wrap",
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
              : remaining > 0 && remaining < duration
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

        <div
          style={{
            ...flexCenter,
            marginTop: "20px",
            color: "var(--muted)",
            fontSize: "13px",
            flexWrap: "wrap",
          }}
        >
          <Icon
            name={
              data.soundEnabled
                ? "volume"
                : "mute"
            }
            size={18}
          />

          {data.soundEnabled
            ? `Alarmă: ${currentSound.name}`
            : "Alarmă dezactivată"}

          {data.soundEnabled && data.repeatAlarm && (
            <span>• Repetare activată</span>
          )}
        </div>

        {/* ALARMA ACTIVA */}

        {alarmPlaying && (
          <div
            style={{
              ...innerCardStyle,
              marginTop: "24px",
              borderColor:
                currentSound.id === "manea"
                  ? "#e5ad38"
                  : "#e07885",
            }}
          >
            <span
              style={{
                color: currentSound.color,
              }}
            >
              <Icon
                name={currentSound.icon}
                size={36}
              />
            </span>

            <h3 style={{ marginTop: "10px" }}>
              {currentSound.id === "manea"
                ? "Ești pe valoare!"
                : "Timpul a expirat!"}
            </h3>

            <p style={descriptionStyle}>
              Se redă: {currentSound.name}
            </p>

            {currentSound.id === "manea" && (
              <p style={descriptionStyle}>
                Adrian Minune
              </p>
            )}

            <button
              type="button"
              className="primary"
              onClick={() => {
                stopAlarm();
                setSoundNotice(
                  "Alarma a fost oprită."
                );
              }}
              style={{
                marginTop: "16px",
                background: "#c94f62",
                borderColor: "#c94f62",
                color: "#ffffff",
              }}
            >
              <Icon name="stop" size={20} />
              Oprește alarma
            </button>
          </div>
        )}

        {!running &&
          remaining === 0 &&
          data.soundEnabled &&
          !alarmPlaying && (
            <button
              type="button"
              className="secondary"
              onClick={replayAlarm}
              style={{ marginTop: "18px" }}
            >
              <Icon name="music" size={20} />
              Redă alarma
            </button>
          )}

        {notice && (
          <div
            role="status"
            style={{
              ...innerCardStyle,
              marginTop: "24px",
              color: "var(--accent)",
              fontWeight: "600",
              lineHeight: "1.6",
            }}
          >
            {notice}
          </div>
        )}

        {soundNotice && (
          <p
            role="status"
            style={descriptionStyle}
          >
            {soundNotice}
          </p>
        )}

        {saveError && (
          <p
            role="alert"
            style={{
              marginTop: "16px",
              color: "#e07885",
            }}
          >
            Datele nu au putut fi salvate.
          </p>
        )}
      </section>

      {/* DURATE PERSONALIZATE */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="settings"
          title="Personalizează durata"
          description="Alege durata fiecărei sesiuni, între 1 și 180 de minute."
        />

        <form onSubmit={saveDurations}>
          <div
            style={{
              ...gridStyle,
              marginTop: "24px",
            }}
          >
            {[
              {
                id: "focus",
                label: "Concentrare",
                icon: "target",
                color: "var(--accent)",
              },
              {
                id: "short",
                label: "Pauză scurtă",
                icon: "coffee",
                color: "#65b49a",
              },
              {
                id: "long",
                label: "Pauză lungă",
                icon: "clock",
                color: "#d9a34e",
              },
            ].map((item) => (
              <div
                key={item.id}
                style={innerCardStyle}
              >
                <span style={{ color: item.color }}>
                  <Icon name={item.icon} size={26} />
                </span>

                <h3 style={{ marginTop: "12px" }}>
                  {item.label}
                </h3>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: "18px",
                  }}
                >
                  <input
                    type="number"
                    min="1"
                    max="180"
                    step="1"
                    required
                    aria-label={
                      `Durata pentru ${item.label}`
                    }
                    value={customDurations[item.id]}
                    onChange={(event) => {
                      setCustomDurations(
                        (previous) => ({
                          ...previous,
                          [item.id]: event.target.value,
                        })
                      );

                      setSettingsNotice("");
                    }}
                    style={{
                      width: "100%",
                      minWidth: 0,
                      fontSize: "22px",
                      fontWeight: "600",
                      textAlign: "center",
                    }}
                  />

                  <span>min</span>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "24px",
            }}
          >
            <button
              type="submit"
              className="primary"
            >
              <Icon name="save" size={20} />
              Salvează duratele
            </button>

            <button
              type="button"
              className="secondary"
              onClick={resetDurations}
            >
              <Icon name="reset" size={20} />
              Durate implicite
            </button>
          </div>

          {settingsNotice && (
            <p
              role="status"
              style={{
                ...descriptionStyle,
                color: "var(--accent)",
              }}
            >
              {settingsNotice}
            </p>
          )}
        </form>
      </section>

      {/* PERSONALIZAREA ALARMELOR */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="bell"
          title="Personalizează alarma sonoră"
          description="Alege sunetul preferat pentru fiecare mod de lucru."
        />

        <div
          style={{
            ...innerCardStyle,
            marginTop: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <div>
            <strong>Alarmă sonoră</strong>

            <p style={descriptionStyle}>
              {data.soundEnabled
                ? "Sunetul este activat"
                : "Sunetul este dezactivat"}
            </p>
          </div>

          <Toggle
            checked={data.soundEnabled}
            onChange={toggleSound}
            label="Alarmă sonoră"
          />
        </div>

        <div style={{ marginTop: "28px" }}>
          <h3>Alege modul pe care îl personalizezi</h3>

          <p style={descriptionStyle}>
            Poți avea o alarmă diferită pentru
            fiecare tip de sesiune.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "18px",
            }}
          >
            {modes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={
                  soundMode === mode.id
                    ? "primary"
                    : "secondary"
                }
                aria-pressed={soundMode === mode.id}
                onClick={() => {
                  stopAlarm();
                  setSoundMode(mode.id);
                  setSoundNotice("");
                }}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* COLECTIA DE SUNETE */}

        <div style={{ marginTop: "28px" }}>
          <h3>Colecția de sunete</h3>

          <p style={descriptionStyle}>
            Alege dintre cele {sounds.length} alarme
            disponibile.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginTop: "20px",
            }}
          >
            {sounds.map((sound) => {
              const selected =
                data.alarmSounds[soundMode] === sound.id;

              const playing =
                previewSound === sound.id;

              const isManea =
                sound.id === "manea";

              return (
                <div
                  key={sound.id}
                  style={{
                    ...innerCardStyle,
                    border: selected
                      ? "2px solid var(--accent)"
                      : isManea
                        ? "2px solid #e5ad38"
                        : "2px solid var(--line)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: `${sound.color}20`,
                        color: sound.color,
                        ...flexCenter,
                      }}
                    >
                      <Icon
                        name={sound.icon}
                        size={27}
                      />
                    </div>

                    {selected && (
                      <span
                        style={{
                          color: "var(--accent)",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        ✓ Selectat
                      </span>
                    )}

                    {isManea && !selected && (
                      <span
                        style={{
                          padding: "5px 10px",
                          borderRadius: "20px",
                          background: "#e5ad3820",
                          color: "#c28b20",
                          fontSize: "11px",
                          fontWeight: "700",
                        }}
                      >
                        SPECIAL
                      </span>
                    )}
                  </div>

                  <div>
                    <h3>{sound.name}</h3>

                    <p
                      style={{
                        ...descriptionStyle,
                        fontSize: "13px",
                      }}
                    >
                      {sound.description}
                    </p>

                    {isManea && (
                      <p
                        style={{
                          ...descriptionStyle,
                          fontSize: "12px",
                        }}
                      >
                        MP3 • Melodie originală •
                        Previzualizare 20 secunde
                      </p>
                    )}
                  </div>

                  {isManea && (
                    <div
                      aria-hidden="true"
                      style={{
                        ...flexCenter,
                        gap: "4px",
                        height: "40px",
                      }}
                    >
                      {Array.from(
                        { length: 24 },
                        (_, index) => (
                          <span
                            key={index}
                            style={{
                              width: "4px",
                              height:
                                `${8 + Math.abs(
                                  Math.sin(index * 1.7)
                                ) * 25}px`,
                              background: "#e5ad38",
                              borderRadius: "5px",
                              opacity: playing
                                ? 1
                                : 0.5,
                            }}
                          />
                        )
                      )}
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px",
                      marginTop: "auto",
                    }}
                  >
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        if (playing) {
                          stopAlarm();

                          setSoundNotice(
                            "Sunetul a fost oprit."
                          );
                        } else {
                          testSound(sound.id);
                        }
                      }}
                    >
                      <Icon
                        name={
                          playing ? "stop" : "play"
                        }
                        size={17}
                      />

                      {playing
                        ? "Oprește"
                        : "Ascultă"}
                    </button>

                    <button
                      type="button"
                      className={
                        selected
                          ? "primary"
                          : "secondary"
                      }
                      aria-pressed={selected}
                      onClick={() =>
                        selectSound(sound.id)
                      }
                      style={{ flex: 1 }}
                    >
                      {selected
                        ? "Ales"
                        : "Selectează"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "22px",
          }}
        >
          <button
            type="button"
            className="secondary"
            onClick={applySoundToAll}
          >
            <Icon name="check" size={18} />
            Aplică tuturor modurilor
          </button>

          <button
            type="button"
            className="secondary"
            onClick={resetSounds}
          >
            <Icon name="reset" size={18} />
            Sunete implicite
          </button>
        </div>

        {/* SUNETELE SELECTATE */}

        <div
          style={{
            ...innerCardStyle,
            marginTop: "24px",
          }}
        >
          <h3>Sunetele tale</h3>

          <div
            style={{
              display: "grid",
              gap: "14px",
              marginTop: "18px",
            }}
          >
            {modes.map((mode) => {
              const sound = sounds.find(
                (item) =>
                  item.id === data.alarmSounds[mode.id]
              );

              return (
                <div
                  key={mode.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <span>{mode.label}</span>

                  <strong
                    style={{
                      color: sound?.color,
                    }}
                  >
                    {sound?.name}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>

        {/* VOLUM */}

        <div
          style={{
            ...innerCardStyle,
            marginTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "18px",
            }}
          >
            <strong>Volumul alarmei</strong>

            <strong
              style={{ color: "var(--accent)" }}
            >
              {data.volume}%
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <Icon name="mute" size={20} />

            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={data.volume}
              aria-label="Volumul alarmei"
              onChange={(event) =>
                changeVolume(event.target.value)
              }
              style={{
                flex: 1,
                minWidth: 0,
                accentColor: "var(--accent)",
                cursor: "pointer",
              }}
            />

            <Icon name="volume" size={24} />
          </div>
        </div>

        {/* REPETARE */}

        <div
          style={{
            ...innerCardStyle,
            marginTop: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <div>
            <strong>Repetă alarma</strong>

            <p style={descriptionStyle}>
              {data.repeatAlarm
                ? "Alarma se repetă până când o oprești."
                : "Alarma se redă o singură dată."}
            </p>
          </div>

          <Toggle
            checked={data.repeatAlarm}
            onChange={toggleRepeat}
            label="Repetă alarma"
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "22px",
          }}
        >
          <button
            type="button"
            className="primary"
            onClick={() =>
              testSound(data.alarmSounds[soundMode])
            }
          >
            <Icon name="volume" size={20} />
            Testează sunetul selectat
          </button>

          {(previewSound || alarmPlaying) && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                stopAlarm();

                setSoundNotice(
                  "Sunetul a fost oprit."
                );
              }}
            >
              <Icon name="stop" size={20} />
              Oprește sunetul
            </button>
          )}
        </div>

        {soundNotice && (
          <p
            role="status"
            style={{
              ...innerCardStyle,
              marginTop: "18px",
              color: "var(--accent)",
            }}
          >
            {soundNotice}
          </p>
        )}

        <p
          style={{
            ...descriptionStyle,
            fontSize: "12px",
            marginTop: "20px",
          }}
        >
          Preferințele sunt salvate automat pentru
          profilul tău. Păstrează pagina Focus Mode
          deschisă pentru redarea alarmei.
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

      {/* OBIECTIV ZILNIC */}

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

            <p style={descriptionStyle}>
              Câte sesiuni vrei să finalizezi astăzi?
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
            {[2, 3, 4, 5, 6, 8, 10].map((goal) => (
              <option key={goal} value={goal}>
                {goal} sesiuni
              </option>
            ))}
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
                  ...flexCenter,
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
            Felicitări! Ți-ai atins obiectivul!
          </p>
        )}
      </section>

      {/* ISTORIC */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >
        <SectionTitle
          icon="clock"
          title="Istoricul sesiunilor"
          description="Ultimele sesiuni de concentrare finalizate."
        />

        {data.history.length === 0 ? (
          <div
            className="empty"
            style={{
              textAlign: "center",
              padding: "30px 12px",
            }}
          >
            <Icon name="clock" size={42} />

            <h3 style={{ marginTop: "12px" }}>
              Prima sesiune te așteaptă
            </h3>

            <p style={descriptionStyle}>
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
                    ...innerCardStyle,
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <span style={{ color: "#65b49a" }}>
                    <Icon name="check" size={24} />
                  </span>

                  <div style={{ flex: 1 }}>
                    <strong>
                      Sesiune de concentrare
                    </strong>

                    <p
                      style={{
                        ...descriptionStyle,
                        fontSize: "12px",
                      }}
                    >
                      {new Date(
                        session.timestamp
                      ).toLocaleString("ro-RO")}
                    </p>
                  </div>

                  <strong
                    style={{ color: "var(--accent)" }}
                  >
                    {session.minutes} min
                  </strong>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* CUM FUNCTIONEAZA */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <h2>Cum funcționează Focus Mode?</h2>

        <div
          style={{
            ...gridStyle,
            marginTop: "20px",
          }}
        >
          {[
            {
              number: "01",
              title: "Alege durata",
              description:
                "Personalizează timpul în funcție de obiectiv.",
              icon: "settings",
            },
            {
              number: "02",
              title: "Alege alarma",
              description:
                "Ascultă și selectează sunetul preferat.",
              icon: "music",
            },
            {
              number: "03",
              title: "Concentrează-te",
              description:
                "Pornește cronometrul și lucrează fără distrageri.",
              icon: "target",
            },
            {
              number: "04",
              title: "Ia o pauză",
              description:
                "Când auzi alarma, este timpul pentru relaxare.",
              icon: "coffee",
            },
          ].map((item) => (
            <div
              key={item.number}
              style={innerCardStyle}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "var(--accent)",
                }}
              >
                <strong style={{ fontSize: "24px" }}>
                  {item.number}
                </strong>

                <Icon name={item.icon} size={26} />
              </div>

              <h3 style={{ marginTop: "15px" }}>
                {item.title}
              </h3>

              <p style={descriptionStyle}>
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MESAJ MOTIVATIONAL */}

      <section
        className="panel"
        style={{
          ...sectionStyle,
          marginBottom: "24px",
          borderLeft: "4px solid var(--accent)",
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