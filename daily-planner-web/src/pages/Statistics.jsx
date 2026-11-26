import { useEffect, useState } from "react";
import { getActivities } from "../utils/storage";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

// FUNCTII UTILE

function readData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function percentage(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours
    ? `${hours}h ${remaining}m`
    : `${remaining} min`;
}

function getBestStreak(dates) {
  const sorted = [...new Set(dates)].sort();

  let best = 0;
  let current = 0;
  let previous = null;

  sorted.forEach((day) => {
    const expected = previous
      ? dateKey(addDays(new Date(`${previous}T12:00:00`), 1))
      : null;

    current = day === expected ? current + 1 : 1;

    best = Math.max(best, current);
    previous = day;
  });

  return best;
}

// CITIREA DATELOR PROFILULUI

function loadStatistics(profileId) {
  const activities = getActivities();

  const focus = readData(
    `daily-planner-focus-${profileId}`,
    {}
  );

  const habits = readData(
    `daily-planner-habits-${profileId}`,
    []
  );

  const notes = readData(
    `daily-planner-notes-${profileId}`,
    []
  );

  return {
    activities: Array.isArray(activities) ? activities : [],
    sessions: Array.isArray(focus?.history) ? focus.history : [],
    habits: Array.isArray(habits) ? habits : [],
    notes: Array.isArray(notes) ? notes : [],
  };
}

// ICONITE

function Icon({ name, size = 24 }) {
  const icons = {
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="M8 16v-5M13 16V7M18 16V4" />
      </>
    ),

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    alert: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 17h.01" />
      </>
    ),

    timer: (
      <>
        <circle cx="12" cy="14" r="8" />
        <path d="M12 10v4l3 2M9 2h6M12 2v4" />
      </>
    ),

    habits: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="m7 9 2 2 3-3M14 10h3M7 16h10" />
      </>
    ),

    notes: (
      <>
        <path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9Z" />
        <path d="M14 3v7h7M7 14h10M7 17h7" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M4 16v4h16v-4" />
      </>
    ),

    trophy: (
      <>
        <path d="M8 21h8M12 17v4M7 3h10v8a5 5 0 0 1-10 0Z" />
        <path d="M7 5H3v3a4 4 0 0 0 4 4M17 5h4v3a4 4 0 0 1-4 4" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),

    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),

    pin: (
      <>
        <path d="m16 3 5 5-4 1-4 5-1 4-6-6 4-1 5-4Z" />
        <path d="m9 15-6 6" />
      </>
    ),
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
      {icons[name] || icons.chart}
    </svg>
  );
}

// STILURI REUTILIZABILE

const colors = {
  green: "#65b49a",
  blue: "#759bd8",
  red: "#e07885",
  yellow: "#d9a34e",
  gray: "#999eae",
  purple: "#9475c9",
};

const responsiveGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
};

const sectionStyle = {
  marginTop: "24px",
  padding: "28px",
};

const descriptionStyle = {
  color: "var(--muted)",
  marginTop: "10px",
  lineHeight: "1.6",
};

// BARA DE PROGRES

function ProgressBar({
  value,
  color = "var(--accent)",
  height = 10,
}) {
  const safeValue = Math.max(0, Math.min(100, value || 0));

  return (
    <div
      style={{
        width: "100%",
        height: `${height}px`,
        borderRadius: "999px",
        background: "var(--bg)",
        border: "1px solid var(--line)",
        overflow: "hidden",
      }}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        style={{
          width: `${safeValue}%`,
          height: "100%",
          background: color,
          borderRadius: "999px",
          transition: "width 0.4s ease",
        }}
      />
    </div>
  );
}

// CARD PENTRU INDICATORI

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color = "var(--accent)",
}) {
  return (
    <div
      className="panel"
      style={{
        padding: "22px",
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <small style={{ color: "var(--muted)" }}>
          {title}
        </small>

        <span style={{ color }}>
          <Icon name={icon} size={25} />
        </span>
      </div>

      <strong
        style={{
          display: "block",
          fontSize: "32px",
          color,
          marginTop: "16px",
          marginBottom: "8px",
        }}
      >
        {value}
      </strong>

      <small
        style={{
          color: "var(--muted)",
          lineHeight: "1.5",
        }}
      >
        {subtitle}
      </small>
    </div>
  );
}

// TITLU DE SECTIUNE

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
          <Icon name={icon} size={27} />
        </span>

        <h2 style={{ margin: 0 }}>
          {title}
        </h2>
      </div>

      {description && (
        <p style={descriptionStyle}>
          {description}
        </p>
      )}
    </>
  );
}

// GRAFIC CU BARE

function BarChart({
  data,
  color = "var(--accent)",
  unit = "",
  compare = false,
}) {
  const maximum = Math.max(
    1,
    ...data.map((item) => item.value)
  );

  return (
    <div style={{ overflowX: "auto" }}>
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          gap: "12px",
          minWidth: `${data.length * (compare ? 68 : 42)}px`,
          padding: "24px 5px 5px",
        }}
      >
        {data.map((item) => (
          <div
            key={item.date}
            style={{
              flex: 1,
              minWidth: "30px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                height: "180px",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: "5px",
              }}
            >
              {(compare
                ? [
                    {
                      value: item.value,
                      color,
                      label: "Programate",
                    },
                    {
                      value: item.completed,
                      color: colors.green,
                      label: "Finalizate",
                    },
                  ]
                : [
                    {
                      value: item.value,
                      color,
                      label: "",
                    },
                  ]
              ).map((bar, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    maxWidth: "48px",
                    display: "grid",
                    justifyItems: "center",
                    gap: "8px",
                  }}
                >
                  <strong
                    style={{
                      fontSize: "12px",
                      color: "var(--ink)",
                    }}
                  >
                    {bar.value}
                  </strong>

                  <div
                    title={`${item.date} ${bar.label}: ${bar.value}${unit}`}
                    style={{
                      width: "85%",
                      height: `${
                        bar.value
                          ? Math.max(
                              5,
                              (bar.value / maximum) * 145
                            )
                          : 3
                      }px`,
                      background: bar.value
                        ? bar.color
                        : "var(--line)",
                      borderRadius: "8px 8px 3px 3px",
                      transition: "height 0.3s",
                    }}
                  />
                </div>
              ))}
            </div>

            <small
              style={{
                display: "block",
                marginTop: "12px",
                color: "var(--muted)",
                fontSize: "11px",
              }}
            >
              {item.label}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

// GRAFIC LINIAR PENTRU FOCUS MODE

function LineChart({ data }) {
  const width = Math.max(650, data.length * 48);
  const height = 260;

  const left = 45;
  const right = 25;
  const top = 25;
  const bottom = 40;

  const maximum = Math.max(
    5,
    ...data.map((item) => item.value)
  );

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const points = data.map((item, index) => ({
    ...item,

    x:
      left +
      (index / Math.max(1, data.length - 1)) *
        chartWidth,

    y:
      top +
      chartHeight -
      (item.value / maximum) * chartHeight,
  }));

  const line = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const area = points.length
    ? `${left},${height - bottom} ${line} ${
        points[points.length - 1].x
      },${height - bottom}`
    : "";

  return (
    <div style={{ overflowX: "auto", marginTop: "20px" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: "100%",
          minWidth: `${width}px`,
          display: "block",
        }}
        role="img"
        aria-label="Graficul minutelor de concentrare"
      >
        {[0, 1, 2, 3, 4].map((index) => {
          const y = top + (index / 4) * chartHeight;

          return (
            <g key={index}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="var(--line)"
                strokeDasharray="4 5"
              />

              <text
                x={left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--muted)"
              >
                {Math.round(maximum * (1 - index / 4))}
              </text>
            </g>
          );
        })}

        <polygon
          points={area}
          fill="var(--accent)"
          opacity="0.09"
        />

        <polyline
          points={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((point) => (
          <g key={point.date}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4.5"
              fill="var(--accent)"
              stroke="var(--surface)"
              strokeWidth="2"
            >
              <title>
                {point.date}: {point.value} minute
              </title>
            </circle>

            <text
              x={point.x}
              y={point.y - 12}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink)"
            >
              {point.value}
            </text>

            <text
              x={point.x}
              y={height - 12}
              textAnchor="middle"
              fontSize="10"
              fill="var(--muted)"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// DIAGRAMA CIRCULARA

function CircleProgress({
  value,
  label,
  color = "var(--accent)",
}) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div
      style={{
        width: "180px",
        height: "180px",
        borderRadius: "50%",
        background: `conic-gradient(
          ${color} ${safeValue}%,
          var(--line) ${safeValue}% 100%
        )`,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: "150px",
          height: "150px",
          borderRadius: "50%",
          background: "var(--surface)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <strong
          style={{
            fontSize: "36px",
            color,
          }}
        >
          {safeValue}%
        </strong>

        <small style={{ color: "var(--muted)" }}>
          {label}
        </small>
      </div>
    </div>
  );
}

// PAGINA STATISTICI

function Statistics() {
  const profile = getActiveProfile();

  const [data, setData] = useState(
    () => loadStatistics(profile?.id)
  );

  const [period, setPeriod] = useState("7");

  const [now, setNow] = useState(
    () => new Date()
  );

  const today = dateKey(now);

  // ACTUALIZAREA AUTOMATA

  useEffect(() => {
    function refreshStatistics() {
      setData(loadStatistics(profile?.id));
      setNow(new Date());
    }

    refreshStatistics();

    const interval = setInterval(
      refreshStatistics,
      3000
    );

    window.addEventListener(
      "focus",
      refreshStatistics
    );

    return () => {
      clearInterval(interval);

      window.removeEventListener(
        "focus",
        refreshStatistics
      );
    };
  }, [profile?.id]);

  // PERIOADA SELECTATA

  const startDate =
    period === "all"
      ? null
      : dateKey(
          addDays(now, -(Number(period) - 1))
        );

  const periodLabel =
    period === "all"
      ? "Toate datele"
      : `Ultimele ${period} zile`;

  function isInPeriod(date) {
    if (period === "all") return true;

    return Boolean(
      date &&
      date >= startDate &&
      date <= today
    );
  }

  // IMPORTANT:
  // Toate activitatile sunt incluse in statisticile generale,
  // inclusiv activitatile programate in viitor.

  const activities = data.activities;

  const sessions = data.sessions.filter(
    (session) => isInPeriod(session.date)
  );

  const habits = data.habits;

  const notes = data.notes.filter((note) =>
    isInPeriod(
      note.createdAt
        ? dateKey(new Date(note.createdAt))
        : ""
    )
  );

  // STATISTICILE ACTIVITATILOR

  const total = activities.length;

  const completed = activities.filter(
    (activity) => activity.status === "Complet"
  ).length;

  const upcoming = activities.filter(
    (activity) => activity.status === "Urmează"
  ).length;

  const overdue = activities.filter(
    (activity) => activity.status === "Restant"
  ).length;

  const canceled = activities.filter(
    (activity) => activity.status === "Anulat"
  ).length;

  const completionRate = percentage(
    completed,
    total
  );

  const todayActivities = activities.filter(
    (activity) => activity.date === today
  );

  const todayCompleted = todayActivities.filter(
    (activity) => activity.status === "Complet"
  ).length;

  const dailyProgress = percentage(
    todayCompleted,
    todayActivities.length
  );

  // STATISTICILE FOCUS MODE

  const focusMinutes = sessions.reduce(
    (sum, session) =>
      sum + (Number(session.minutes) || 0),
    0
  );

  const todaySessions = data.sessions.filter(
    (session) => session.date === today
  );

  const todayFocusMinutes = todaySessions.reduce(
    (sum, session) =>
      sum + (Number(session.minutes) || 0),
    0
  );

  const totalFocusMinutes = data.sessions.reduce(
    (sum, session) =>
      sum + (Number(session.minutes) || 0),
    0
  );

  // STATISTICILE OBICEIURILOR

  const habitCompletions = habits.reduce(
    (sum, habit) =>
      sum +
      (habit.completedDates || []).filter(
        isInPeriod
      ).length,
    0
  );

  const todayHabits = habits.filter(
    (habit) =>
      habit.completedDates?.includes(today)
  ).length;

  const todayHabitProgress = percentage(
    todayHabits,
    habits.length
  );

  const bestStreak = Math.max(
    0,
    ...habits.map((habit) =>
      getBestStreak(habit.completedDates || [])
    )
  );

  // STATISTICILE NOTITELOR

  const pinnedNotes = notes.filter(
    (note) => note.pinned
  ).length;

  const unpinnedNotes = notes.length - pinnedNotes;

  const totalCharacters = notes.reduce(
    (sum, note) =>
      sum + (note.content || "").length,
    0
  );

  // DISTRIBUTIA DUPA STATUS

  const statuses = [
    {
      name: "Finalizate",
      value: completed,
      color: colors.green,
    },
    {
      name: "Urmează",
      value: upcoming,
      color: colors.blue,
    },
    {
      name: "Restante",
      value: overdue,
      color: colors.red,
    },
    {
      name: "Anulate",
      value: canceled,
      color: colors.gray,
    },
  ];

  // DISTRIBUTIA DUPA PRIORITATE

  const priorities = [
    {
      name: "Prioritate scăzută",
      value: activities.filter(
        (activity) => activity.priority === "Scăzută"
      ).length,
      color: colors.green,
    },
    {
      name: "Prioritate medie",
      value: activities.filter(
        (activity) => activity.priority === "Medie"
      ).length,
      color: colors.yellow,
    },
    {
      name: "Prioritate ridicată",
      value: activities.filter(
        (activity) => activity.priority === "Ridicată"
      ).length,
      color: colors.red,
    },
  ];

  // CALCULAREA DIAGRAMEI CIRCULARE

  let currentAngle = 0;

  const chartSegments = statuses
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = currentAngle;

      currentAngle += (item.value / total) * 360;

      return `${item.color} ${start}deg ${currentAngle}deg`;
    });

  if (currentAngle < 359.999 && total > 0) {
    chartSegments.push(
      `var(--line) ${currentAngle}deg 360deg`
    );
  }

  const chartBackground =
    chartSegments.length > 0
      ? `conic-gradient(${chartSegments.join(", ")})`
      : "var(--line)";

  // DATELE PENTRU GRAFICE

  const chartDays =
    period === "7" ? 7 : 30;

  const days = Array.from(
    { length: chartDays },
    (_, index) => {
      const date = addDays(
        now,
        index - chartDays + 1
      );

      return {
        date: dateKey(date),

        label: date.toLocaleDateString(
          "ro-RO",
          {
            day: "numeric",
            month: "numeric",
          }
        ),
      };
    }
  );

  // EVOLUTIA ACTIVITATILOR
  // Prima bara reprezinta toate activitatile programate.
  // A doua bara reprezinta activitatile finalizate.

  const activityChart = days.map((day) => ({
    ...day,

    value: activities.filter(
      (activity) => activity.date === day.date
    ).length,

    completed: activities.filter(
      (activity) =>
        activity.date === day.date &&
        activity.status === "Complet"
    ).length,
  }));

  // EVOLUTIA MINUTELOR DE CONCENTRARE

  const focusChart = days.map((day) => ({
    ...day,

    value: data.sessions
      .filter(
        (session) => session.date === day.date
      )
      .reduce(
        (sum, session) =>
          sum + (Number(session.minutes) || 0),
        0
      ),
  }));

  // EVOLUTIA OBICEIURILOR

  const habitChart = days.map((day) => ({
    ...day,

    value: habits.filter(
      (habit) =>
        habit.completedDates?.includes(day.date)
    ).length,
  }));

  // PERFORMANTA FIECARUI OBICEI

  const habitPerformance = habits.map((habit) => {
    const createdAt = habit.createdAt || today;

    const firstDate =
      startDate && startDate > createdAt
        ? startDate
        : createdAt;

    const start = new Date(
      `${firstDate}T00:00:00Z`
    );

    const end = new Date(
      `${today}T00:00:00Z`
    );

    const availableDays = Math.max(
      0,
      Math.round(
        (end - start) / 86400000
      ) + 1
    );

    const completedDays = [
      ...new Set(habit.completedDates || []),
    ].filter(
      (date) =>
        date >= firstDate &&
        date <= today
    ).length;

    return {
      ...habit,
      availableDays,
      completedDays,

      progress: Math.min(
        100,
        percentage(
          completedDays,
          availableDays
        )
      ),

      bestStreak: getBestStreak(
        habit.completedDates || []
      ),
    };
  });

  // EXPORTAREA RAPORTULUI CSV

  function exportReport() {
    const rows = [
      ["Daily Planner - Raport de productivitate", ""],
      ["Profil", profile?.name || ""],
      ["Data raportului", today],
      ["Perioada de analiză", periodLabel],

      ["", ""],

      ["ACTIVITĂȚI - TOATE DATELE", ""],
      ["Indicator", "Valoare"],
      ["Total activități", total],
      ["Activități finalizate", completed],
      ["Activități în așteptare", upcoming],
      ["Activități restante", overdue],
      ["Activități anulate", canceled],
      ["Rata de finalizare", `${completionRate}%`],

      ...priorities.map((priority) => [
        priority.name,
        priority.value,
      ]),

      ["", ""],

      ["PRODUCTIVITATE - PERIOADA SELECTATĂ", ""],
      ["Sesiuni Pomodoro", sessions.length],
      ["Minute de concentrare", focusMinutes],
      ["Obiceiuri existente", habits.length],
      ["Bifări ale obiceiurilor", habitCompletions],
      ["Record personal - toate datele", bestStreak],
      ["Notițe create în perioadă", notes.length],
      ["Notițe fixate", pinnedNotes],
      ["Caractere în notițe", totalCharacters],

      ["", ""],

      ["Obicei", "Progres"],

      ...habitPerformance.map((habit) => [
        habit.name,
        `${habit.progress}%`,
      ]),
    ];

    function escapeCell(value) {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const csvContent =
      "\uFEFF" +
      rows
        .map((row) =>
          row.map(escapeCell).join(";")
        )
        .join("\n");

    const blob = new Blob(
      [csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `daily-planner-statistici-${today}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // MESAJE MOTIVATIONALE

  const messages = [
    "Fiecare pas mic contribuie la un progres mare.",
    "Consecvența este mai importantă decât perfecțiunea.",
    "Organizarea de astăzi construiește succesul de mâine.",
    "Nu uita să te bucuri de fiecare obiectiv atins.",
    "Progresul se construiește prin obiceiuri zilnice.",
    "Timpul investit în tine este întotdeauna valoros.",
    "Continuă să lucrezi în ritmul tău.",
  ];

  const motivation = messages[now.getDay()];

  return (
    <div>

      {/* ANTETUL PAGINII */}

      <div
        className="heading"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div>
          <div
            className="eyebrow"
            style={{ color: "var(--accent)" }}
          >
            ANALIZA PRODUCTIVITĂȚII
          </div>

          <h1>Statistici</h1>

          <p>
            Urmărește-ți progresul și descoperă
            cât de productivă este fiecare zi.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={exportReport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Icon name="download" size={20} />
          Export CSV
        </button>
      </div>

      {/* SELECTAREA PERIOADEI */}

      <section
        className="panel"
        style={{
          padding: "24px",
          marginBottom: "24px",
        }}
      >
        <h2>Perioada de analiză</h2>

        <p style={descriptionStyle}>
          Alege perioada pentru graficele de evoluție,
          sesiunile de concentrare, obiceiuri și notițe.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px",
          }}
        >
          {[
            {
              value: "7",
              label: "Ultimele 7 zile",
            },
            {
              value: "30",
              label: "Ultimele 30 de zile",
            },
            {
              value: "all",
              label: "Toate datele",
            },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              className={
                period === item.value
                  ? "primary"
                  : "secondary"
              }
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          style={{
            marginTop: "20px",
            padding: "16px",
            background: "var(--bg)",
            border: "1px solid var(--line)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
          }}
        >
          <span
            style={{
              color: "var(--accent)",
              flexShrink: 0,
            }}
          >
            <Icon name="alert" size={22} />
          </span>

          <div>
            <strong>
              Statisticile generale includ toate activitățile.
            </strong>

            <p
              style={{
                color: "var(--muted)",
                marginTop: "6px",
                lineHeight: "1.6",
                fontSize: "14px",
              }}
            >
              Distribuția după status și prioritate
              include și activitățile programate în viitor.
              Filtrul de perioadă nu modifică aceste totaluri.
              Pentru opțiunea Toate datele, graficele
              temporale afișează ultimele 30 de zile.
            </p>
          </div>
        </div>
      </section>

      {/* INDICATORI GENERALI */}

      <div style={responsiveGrid}>
        <MetricCard
          title="Total activități"
          value={total}
          subtitle="Toate activitățile profilului"
          icon="calendar"
          color={colors.blue}
        />

        <MetricCard
          title="Activități finalizate"
          value={completed}
          subtitle="Obiective îndeplinite"
          icon="check"
          color={colors.green}
        />

        <MetricCard
          title="Activități viitoare sau în așteptare"
          value={upcoming}
          subtitle="Activități cu statusul Urmează"
          icon="clock"
          color={colors.purple}
        />

        <MetricCard
          title="Activități restante"
          value={overdue}
          subtitle="Termene depășite"
          icon="alert"
          color={colors.red}
        />

        <MetricCard
          title="Rata de finalizare"
          value={`${completionRate}%`}
          subtitle="Din totalul activităților"
          icon="target"
          color="var(--accent)"
        />
      </div>

      {/* PROGRESUL ZILNIC */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="target"
          title="Progresul de astăzi"
          description="O imagine de ansamblu asupra obiectivelor tale zilnice."
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "35px",
            marginTop: "30px",
          }}
        >
          <CircleProgress
            value={dailyProgress}
            label="Progres zilnic"
            color={colors.green}
          />

          <div
            style={{
              flex: 1,
              minWidth: "220px",
            }}
          >
            <h3>
              {todayCompleted} din {todayActivities.length}
              {" "}activități finalizate
            </h3>

            <p style={descriptionStyle}>
              {todayActivities.length === 0
                ? "Nu ai activități programate pentru astăzi."
                : dailyProgress === 100
                  ? "Felicitări! Ai finalizat toate activitățile de astăzi."
                  : "Continuă să lucrezi pentru a-ți atinge obiectivele."}
            </p>

            <div style={{ marginTop: "24px" }}>
              <ProgressBar
                value={dailyProgress}
                color={colors.green}
                height={12}
              />
            </div>

            <div
              style={{
                ...responsiveGrid,
                marginTop: "25px",
              }}
            >
              <div>
                <strong
                  style={{
                    fontSize: "24px",
                    color: "var(--accent)",
                  }}
                >
                  {formatMinutes(todayFocusMinutes)}
                </strong>

                <small
                  style={{
                    display: "block",
                    color: "var(--muted)",
                    marginTop: "5px",
                  }}
                >
                  Concentrare astăzi
                </small>
              </div>

              <div>
                <strong
                  style={{
                    fontSize: "24px",
                    color: colors.green,
                  }}
                >
                  {todayHabits}/{habits.length}
                </strong>

                <small
                  style={{
                    display: "block",
                    color: "var(--muted)",
                    marginTop: "5px",
                  }}
                >
                  Obiceiuri realizate astăzi
                </small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EVOLUTIA ACTIVITATILOR */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="chart"
          title="Evoluția activităților"
          description={`Compară activitățile programate cu cele finalizate, pentru fiecare zi din ultimele ${chartDays} zile.`}
        />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "24px",
            marginTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "var(--accent)",
              }}
            />

            <small>Activități programate</small>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: colors.green,
              }}
            />

            <small>Activități finalizate</small>
          </div>
        </div>

        <BarChart
          data={activityChart}
          color="var(--accent)"
          compare
        />

        <p
          style={{
            ...descriptionStyle,
            fontSize: "13px",
            marginTop: "20px",
          }}
        >
          Activitățile sunt grupate după data programată.
          Bara activităților finalizate indică activitățile
          care au în prezent statusul Complet,
          nu data exactă la care au fost finalizate.
        </p>
      </section>

      {/* DISTRIBUTIA ACTIVITATILOR */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <h2>Distribuția activităților</h2>

        <p style={descriptionStyle}>
          Situația tuturor activităților în funcție de status,
          inclusiv a celor programate în viitor.
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "40px",
            marginTop: "35px",
          }}
        >
          <div
            style={{
              width: "230px",
              height: "230px",
              borderRadius: "50%",
              background: chartBackground,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: "170px",
                height: "170px",
                borderRadius: "50%",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <strong
                style={{
                  fontSize: "46px",
                  color: "var(--ink)",
                }}
              >
                {total}
              </strong>

              <small style={{ color: "var(--muted)" }}>
                Total activități
              </small>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              minWidth: "220px",
              display: "grid",
              gap: "24px",
            }}
          >
            {statuses.map((item) => (
              <div key={item.name}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: item.color,
                        flexShrink: 0,
                      }}
                    />

                    <span>{item.name}</span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <strong>{item.value}</strong>

                    <small style={{ color: "var(--muted)" }}>
                      {percentage(item.value, total)}%
                    </small>
                  </div>
                </div>

                <ProgressBar
                  value={
                    total
                      ? (item.value / total) * 100
                      : 0
                  }
                  color={item.color}
                />
              </div>
            ))}
          </div>
        </div>

        {total === 0 && (
          <p style={descriptionStyle}>
            Adaugă activități pentru a vedea distribuția lor.
          </p>
        )}
      </section>

      {/* ACTIVITATI DUPA PRIORITATE */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <h2>Activități după prioritate</h2>

        <p style={descriptionStyle}>
          Distribuția tuturor activităților în funcție
          de nivelul de prioritate, inclusiv cele viitoare.
        </p>

        <div
          style={{
            display: "grid",
            gap: "28px",
            marginTop: "30px",
          }}
        >
          {priorities.map((item) => (
            <div key={item.name}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <span>{item.name}</span>

                <strong>
                  {item.value} (
                  {percentage(item.value, total)}%)
                </strong>
              </div>

              <ProgressBar
                value={
                  total
                    ? (item.value / total) * 100
                    : 0
                }
                color={item.color}
              />
            </div>
          ))}
        </div>
      </section>

      {/* STATISTICI FOCUS MODE */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="timer"
          title="Statistici Focus Mode"
          description="Monitorizează timpul dedicat concentrării și sesiunile Pomodoro finalizate."
        />

        <div
          style={{
            ...responsiveGrid,
            marginTop: "25px",
          }}
        >
          <MetricCard
            title="Sesiuni finalizate"
            value={sessions.length}
            subtitle={periodLabel}
            icon="check"
            color="var(--accent)"
          />

          <MetricCard
            title="Timp de concentrare"
            value={formatMinutes(focusMinutes)}
            subtitle="Timp total în perioada selectată"
            icon="clock"
            color={colors.green}
          />

          <MetricCard
            title="Sesiuni astăzi"
            value={todaySessions.length}
            subtitle="Sesiuni de concentrare finalizate"
            icon="timer"
            color={colors.blue}
          />

          <MetricCard
            title="Concentrare astăzi"
            value={formatMinutes(todayFocusMinutes)}
            subtitle="Minute de lucru concentrat"
            icon="target"
            color={colors.yellow}
          />
        </div>

        <div style={{ marginTop: "35px" }}>
          <h3>Evoluția timpului de concentrare</h3>

          <p style={descriptionStyle}>
            Numărul minutelor de concentrare înregistrate
            în fiecare zi.
          </p>

          <LineChart data={focusChart} />
        </div>

        {sessions.length === 0 && (
          <div
            style={{
              marginTop: "20px",
              padding: "18px",
              background: "var(--bg)",
              borderRadius: "12px",
              color: "var(--muted)",
            }}
          >
            Nu ai sesiuni de concentrare finalizate
            în perioada selectată.
            Încearcă modul Focus Mode pentru a începe.
          </div>
        )}
      </section>

      {/* STATISTICI HABIT TRACKER */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="habits"
          title="Statistici obiceiuri zilnice"
          description="Descoperă cât de consecventă este rutina ta zilnică."
        />

        <div
          style={{
            ...responsiveGrid,
            marginTop: "25px",
          }}
        >
          <MetricCard
            title="Obiceiuri existente"
            value={habits.length}
            subtitle="Obiceiuri create în profilul tău"
            icon="habits"
            color="var(--accent)"
          />

          <MetricCard
            title="Bifări înregistrate"
            value={habitCompletions}
            subtitle={periodLabel}
            icon="check"
            color={colors.green}
          />

          <MetricCard
            title="Obiceiuri astăzi"
            value={`${todayHabits}/${habits.length}`}
            subtitle="Obiceiuri realizate astăzi"
            icon="calendar"
            color={colors.blue}
          />

          <MetricCard
            title="Record personal"
            value={`${bestStreak} zile`}
            subtitle="Cel mai bun șir consecutiv, din toate datele"
            icon="trophy"
            color={colors.yellow}
          />
        </div>

        <div
          style={{
            marginTop: "30px",
            padding: "20px",
            background: "var(--bg)",
            borderRadius: "14px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "15px",
            }}
          >
            <strong>Progresul obiceiurilor de astăzi</strong>

            <strong style={{ color: colors.green }}>
              {todayHabitProgress}%
            </strong>
          </div>

          <ProgressBar
            value={todayHabitProgress}
            color={colors.green}
            height={12}
          />
        </div>

        <div style={{ marginTop: "35px" }}>
          <h3>Evoluția obiceiurilor</h3>

          <p style={descriptionStyle}>
            Numărul obiceiurilor realizate în fiecare zi.
          </p>

          <BarChart
            data={habitChart}
            color={colors.green}
          />
        </div>
      </section>

      {/* PERFORMANTA FIECARUI OBICEI */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="target"
          title="Performanța fiecărui obicei"
          description="Progresul fiecărui obicei în perioada selectată, calculat începând cu data creării acestuia."
        />

        {habitPerformance.length === 0 ? (
          <div
            className="empty"
            style={{
              textAlign: "center",
              padding: "40px 15px",
            }}
          >
            <span style={{ color: "var(--accent)" }}>
              <Icon name="habits" size={40} />
            </span>

            <h3 style={{ marginTop: "15px" }}>
              Nu ai obiceiuri create
            </h3>

            <p style={descriptionStyle}>
              Creează un obicei în Habit Tracker
              pentru a-i urmări progresul.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "18px",
              marginTop: "25px",
            }}
          >
            {habitPerformance.map((habit) => (
              <div
                key={habit.id}
                style={{
                  padding: "20px",
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  borderRadius: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "15px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <span
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background:
                          habit.color || "var(--accent)",
                      }}
                    />

                    <div>
                      <strong>{habit.name}</strong>

                      <small
                        style={{
                          display: "block",
                          color: "var(--muted)",
                          marginTop: "5px",
                        }}
                      >
                        {habit.category}
                      </small>
                    </div>
                  </div>

                  <strong
                    style={{
                      fontSize: "22px",
                      color:
                        habit.color || "var(--accent)",
                    }}
                  >
                    {habit.progress}%
                  </strong>
                </div>

                <div style={{ marginTop: "20px" }}>
                  <ProgressBar
                    value={habit.progress}
                    color={
                      habit.color || "var(--accent)"
                    }
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginTop: "15px",
                    color: "var(--muted)",
                    fontSize: "13px",
                  }}
                >
                  <span>
                    {habit.completedDays} din{" "}
                    {habit.availableDays} zile realizate
                  </span>

                  <span>
                    Record: {habit.bestStreak} zile consecutive
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* STATISTICI NOTITE */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="notes"
          title="Statistici notițe personale"
          description="Informații despre notițele create în perioada selectată."
        />

        <div
          style={{
            ...responsiveGrid,
            marginTop: "25px",
          }}
        >
          <MetricCard
            title="Notițe create"
            value={notes.length}
            subtitle={periodLabel}
            icon="notes"
            color="var(--accent)"
          />

          <MetricCard
            title="Notițe fixate"
            value={pinnedNotes}
            subtitle="Informații importante"
            icon="pin"
            color={colors.yellow}
          />

          <MetricCard
            title="Notițe obișnuite"
            value={unpinnedNotes}
            subtitle="Notițe care nu sunt fixate"
            icon="notes"
            color={colors.blue}
          />

          <MetricCard
            title="Caractere scrise"
            value={totalCharacters.toLocaleString("ro-RO")}
            subtitle="Totalul caracterelor din conținut"
            icon="chart"
            color={colors.green}
          />
        </div>

        <div
          style={{
            display: "grid",
            gap: "24px",
            marginTop: "30px",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <span>Notițe fixate</span>

              <strong>
                {percentage(pinnedNotes, notes.length)}%
              </strong>
            </div>

            <ProgressBar
              value={percentage(pinnedNotes, notes.length)}
              color={colors.yellow}
            />
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <span>Notițe obișnuite</span>

              <strong>
                {percentage(unpinnedNotes, notes.length)}%
              </strong>
            </div>

            <ProgressBar
              value={percentage(unpinnedNotes, notes.length)}
              color={colors.blue}
            />
          </div>
        </div>
      </section>

      {/* REALIZARI SI RECORDURI */}

      <section
        className="panel"
        style={sectionStyle}
      >
        <SectionTitle
          icon="trophy"
          title="Realizările tale"
          description="Rezultatele acumulate de-a lungul timpului."
        />

        <div
          style={{
            ...responsiveGrid,
            marginTop: "25px",
          }}
        >
          {[
            {
              icon: "check",
              value: completed,
              title: "Activități finalizate",
              color: colors.green,
            },
            {
              icon: "timer",
              value: formatMinutes(totalFocusMinutes),
              title: "Timp total de concentrare",
              color: "var(--accent)",
            },
            {
              icon: "trophy",
              value: `${bestStreak} zile`,
              title: "Record de consecvență",
              color: colors.yellow,
            },
            {
              icon: "notes",
              value: data.notes.length,
              title: "Notițe personale existente",
              color: colors.blue,
            },
          ].map((item) => (
            <div
              key={item.title}
              style={{
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "16px",
                padding: "24px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 15px",
                  color: item.color,
                  background: "var(--surface)",
                }}
              >
                <Icon name={item.icon} size={30} />
              </div>

              <strong
                style={{
                  display: "block",
                  fontSize: "27px",
                  color: item.color,
                }}
              >
                {item.value}
              </strong>

              <p
                style={{
                  color: "var(--muted)",
                  marginTop: "10px",
                }}
              >
                {item.title}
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
          marginBottom: "25px",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div
          style={{
            width: "65px",
            height: "65px",
            borderRadius: "18px",
            background: "var(--bg)",
            color: "var(--accent)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon name="heart" size={30} />
        </div>

        <div style={{ flex: 1, minWidth: "180px" }}>
          <h3>Continuă să progresezi!</h3>

          <p style={descriptionStyle}>
            {motivation}
          </p>
        </div>
      </section>
    </div>
  );
}

export default Statistics;