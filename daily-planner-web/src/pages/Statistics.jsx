import { useEffect, useState } from "react";
import { getActivities } from "../utils/storage";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

// FUNCTII UTILE

function readData(key, fallback) {
  try {
    return JSON.parse(
      localStorage.getItem(key)
    ) ?? fallback;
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
  return total
    ? Math.round((value / total) * 100)
    : 0;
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
      ? dateKey(
          addDays(
            new Date(`${previous}T12:00:00`),
            1
          )
        )
      : null;

    current = day === expected
      ? current + 1
      : 1;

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
    activities: Array.isArray(activities)
      ? activities
      : [],

    sessions: Array.isArray(focus?.history)
      ? focus.history
      : [],

    habits: Array.isArray(habits)
      ? habits
      : [],

    notes: Array.isArray(notes)
      ? notes
      : [],
  };
}

// ICONITE

function Icon({ name, size = 24 }) {
  const paths = {
    check: "M5 12l4 4L19 6",
    timer: "M9 2h6M12 2v3M19 5l2 2M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 9v5l3 2",
    habits: "M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2",
    notes: "M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h5",
    chart: "M4 19V5M4 19h17M9 15v-4M14 15V7M19 15v-6",
    calendar: "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18",
    trophy: "M8 3h8v7a4 4 0 0 1-8 0zM8 5H3v3a5 5 0 0 0 5 5M16 5h5v3a5 5 0 0 1-5 5M12 14v6M7 21h10",
    target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    download: "M12 3v12M7 10l5 5 5-5M4 16v5h16v-5",
    sparkles: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

// BARA DE PROGRES

function ProgressBar({
  value,
  color = "var(--accent)",
}) {
  return (
    <div
      role="progressbar"
      aria-label="Progres"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      style={{
        height: "9px",
        background: "var(--bg)",
        border: "1px solid var(--line)",
        borderRadius: "20px",
        overflow: "hidden",
        marginTop: "12px",
      }}
    >
      <div
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          height: "100%",
          background: color,
          borderRadius: "20px",
          transition: "width 0.3s",
        }}
      />
    </div>
  );
}

// CARD CU STATISTICI

function MetricCard({
  label,
  value,
  description,
  icon,
  color,
}) {
  return (
    <div className="panel metric">

      <div
        style={{
          width: "48px",
          height: "48px",
          borderRadius: "14px",
          background: `${color}20`,
          color,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon name={icon} size={26} />
      </div>

      <p>{label}</p>

      <strong
        style={{
          color,
          fontSize: "28px",
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </strong>

      <small>{description}</small>

    </div>
  );
}

// GRAFIC CU BARE

function BarChart({
  data,
  color = "var(--accent)",
  unit = "",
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
          minWidth: `${data.length * 42}px`,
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
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >

              <strong
                style={{
                  fontSize: "12px",
                  marginBottom: "8px",
                  color: "var(--ink)",
                }}
              >
                {item.value}
              </strong>

              <div
                title={`${item.date}: ${item.value}${unit}`}
                style={{
                  width: "75%",
                  maxWidth: "48px",
                  height: `${
                    item.value
                      ? Math.max(
                          5,
                          item.value / maximum * 145
                        )
                      : 3
                  }px`,
                  background:
                    item.value > 0
                      ? color
                      : "var(--line)",
                  borderRadius: "8px 8px 3px 3px",
                  transition: "height 0.3s",
                }}
              />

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

// GRAFIC LINIAR

function LineChart({ data }) {
  const width = Math.max(
    320,
    data.length * 45
  );

  const height = 220;
  const padding = 28;

  const maximum = Math.max(
    25,
    ...data.map((item) => item.value)
  );

  const points = data.map((item, index) => ({
    ...item,

    x:
      padding +
      index *
        ((width - padding * 2) /
          Math.max(1, data.length - 1)),

    y:
      height -
      padding -
      item.value / maximum *
        (height - padding * 2),
  }));

  const line = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const area = points.length
    ? `${points[0].x},${height - padding} ` +
      line +
      ` ${points[points.length - 1].x},${height - padding}`
    : "";

  return (
    <div
      style={{
        overflowX: "auto",
        marginTop: "20px",
      }}
    >

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label="Grafic cu minutele de concentrare"
        style={{
          minWidth: `${width}px`,
          display: "block",
        }}
      >

        {[0, 1, 2, 3, 4].map((index) => {
          const y =
            padding +
            index *
              ((height - padding * 2) / 4);

          return (
            <line
              key={index}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              stroke="var(--line)"
              strokeDasharray="4 4"
            />
          );
        })}

        <polygon
          points={area}
          fill="var(--accent)"
          opacity="0.10"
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
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth="2.5"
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
              y={height - 5}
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

// COMPONENTA PRINCIPALA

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

  const activities = data.activities.filter(
    (activity) => isInPeriod(activity.date)
  );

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

  const todayActivities = data.activities.filter(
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

  const bestStreak = Math.max(
    0,
    ...habits.map((habit) =>
      getBestStreak(
        habit.completedDates || []
      )
    )
  );

  // STATISTICILE NOTITELOR

  const pinnedNotes = notes.filter(
    (note) => note.pinned
  ).length;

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
      color: "#65b49a",
    },
    {
      name: "Urmează",
      value: upcoming,
      color: "#759bd8",
    },
    {
      name: "Restante",
      value: overdue,
      color: "#e07885",
    },
    {
      name: "Anulate",
      value: canceled,
      color: "#999eae",
    },
  ];

  // DISTRIBUTIA DUPA PRIORITATE

  const priorities = [
    {
      name: "Prioritate scăzută",
      value: activities.filter(
        (a) => a.priority === "Scăzută"
      ).length,
      color: "#65b49a",
    },
    {
      name: "Prioritate medie",
      value: activities.filter(
        (a) => a.priority === "Medie"
      ).length,
      color: "#d9a34e",
    },
    {
      name: "Prioritate ridicată",
      value: activities.filter(
        (a) => a.priority === "Ridicată"
      ).length,
      color: "#e07885",
    },
  ];

  // DIAGRAMA CIRCULARA

  let currentAngle = 0;

  const chartSegments = statuses
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = currentAngle;

      currentAngle +=
        item.value / total * 360;

      return (
        `${item.color} ` +
        `${start}deg ${currentAngle}deg`
      );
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

  const activityChart = days.map((day) => ({
    ...day,

    value: data.activities.filter(
      (activity) =>
        activity.date === day.date &&
        activity.status === "Complet"
    ).length,
  }));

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
      ["Perioada", periodLabel],
      ["", ""],
      ["Indicator", "Valoare"],
      ["Total activități", total],
      ["Activități finalizate", completed],
      ["Activități în așteptare", upcoming],
      ["Activități restante", overdue],
      ["Activități anulate", canceled],
      ["Rata de finalizare", `${completionRate}%`],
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

      if (/^[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const csv = rows
      .map((row) =>
        row.map(escapeCell).join(";")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `daily-planner-raport-${today}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  // CARDURILE PRINCIPALE

  const metrics = [
    {
      label: "Total activități",
      value: total,
      description: `${completed} finalizate`,
      icon: "calendar",
      color: "#527fc5",
    },
    {
      label: "Rata de finalizare",
      value: `${completionRate}%`,
      description: `${completed} din ${total} activități`,
      icon: "check",
      color: "#438d73",
    },
    {
      label: "Timp de concentrare",
      value: formatMinutes(focusMinutes),
      description: `${sessions.length} sesiuni Pomodoro`,
      icon: "timer",
      color: "#8055b8",
    },
    {
      label: "Obiceiuri realizate",
      value: habitCompletions,
      description: `${habits.length} obiceiuri existente`,
      icon: "habits",
      color: "#527fc5",
    },
    {
      label: "Notițe personale",
      value: notes.length,
      description: `${pinnedNotes} notițe fixate`,
      icon: "notes",
      color: "#c96d94",
    },
  ];

  const responsiveGrid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
    gap: "20px",
  };

  return (
    <div
      className="statistics-page"
      style={{
        display: "grid",
        gap: "26px",
      }}
    >

      {/* TITLUL PAGINII */}

      <section className="heading">

        <div>
          <span className="eyebrow">
            ANALIZĂ ȘI PRODUCTIVITATE
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Statisticile mele
          </h1>

          <p>
            Descoperă cât de mult ai progresat
            și urmărește-ți evoluția.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={exportReport}
        >
          <Icon name="download" size={20} />
          Exportă raportul
        </button>

      </section>

      {/* SELECTAREA PERIOADEI */}

      <section className="panel">

        <h2>Perioada de analiză</h2>

        <p style={{ marginTop: "8px" }}>
          Alege perioada pentru care dorești
          să vizualizezi statisticile.
        </p>

        <div
          className="theme-options"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px",
          }}
        >

          {[
            { value: "7", label: "Ultimele 7 zile" },
            { value: "30", label: "Ultimele 30 de zile" },
            { value: "all", label: "Toate datele" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={period === item.value}
              className={
                period === item.value
                  ? "primary"
                  : "secondary"
              }
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}

        </div>

        <small
          style={{
            display: "block",
            marginTop: "16px",
            color: "var(--muted)",
          }}
        >
          {startDate
            ? `${startDate} — ${today}`
            : "Toate înregistrările disponibile"}
        </small>

      </section>

      {/* STATISTICI GENERALE */}

      <section>

        <h2 style={{ marginBottom: "18px" }}>
          Rezultatele tale
        </h2>

        <div
          className="metrics"
          style={{
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 170px), 1fr))",
          }}
        >

          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              {...metric}
            />
          ))}

        </div>

      </section>

      {/* PROGRESUL ZILNIC */}

      <section className="panel">

        <span className="eyebrow">
          ASTĂZI
        </span>

        <h2 style={{ margin: "12px 0 22px" }}>
          Progresul zilei
        </h2>

        <div style={responsiveGrid}>

          <div>
            <p>Activități finalizate</p>

            <strong
              style={{
                display: "block",
                fontSize: "30px",
                margin: "10px 0",
                color: "var(--accent)",
              }}
            >
              {todayCompleted}/{todayActivities.length}
            </strong>

            <ProgressBar value={dailyProgress} />
          </div>

          <div>
            <p>Obiceiuri realizate</p>

            <strong
              style={{
                display: "block",
                fontSize: "30px",
                margin: "10px 0",
                color: "#438d73",
              }}
            >
              {todayHabits}/{habits.length}
            </strong>

            <ProgressBar
              value={percentage(
                todayHabits,
                habits.length
              )}
              color="#438d73"
            />
          </div>

          <div>
            <p>Timp de concentrare</p>

            <strong
              style={{
                display: "block",
                fontSize: "30px",
                margin: "10px 0",
                color: "var(--accent)",
              }}
            >
              {formatMinutes(todayFocusMinutes)}
            </strong>

            <small>
              {todaySessions.length} sesiuni Pomodoro
            </small>
          </div>

        </div>

      </section>

      {/* GRAFICUL ACTIVITATILOR */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ color: "var(--accent)" }}>
            <Icon name="chart" size={28} />
          </span>

          <h2>Evoluția activităților</h2>
        </div>

        <p style={{ marginTop: "10px" }}>
          Activități cu statusul Complet,
          grupate după data programată,
          în ultimele {chartDays} zile.
        </p>

        <BarChart
          data={activityChart}
          color="var(--accent)"
        />

      </section>

      {/* DISTRIBUTIA ACTIVITATILOR */}

      <section className="panel">

        <h2>Distribuția activităților</h2>

        <p style={{ marginTop: "8px" }}>
          Situația activităților în funcție de status.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "35px",
            padding: "30px 0 10px",
          }}
        >

          <div
            role="img"
            aria-label={
              `${completed} finalizate, ` +
              `${upcoming} în așteptare, ` +
              `${overdue} restante, ` +
              `${canceled} anulate`
            }
            style={{
              width: "210px",
              height: "210px",
              maxWidth: "100%",
              borderRadius: "50%",
              background: chartBackground,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >

            <div
              style={{
                width: "74%",
                height: "74%",
                borderRadius: "50%",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >

              <strong style={{ fontSize: "42px" }}>
                {total}
              </strong>

              <small>Total activități</small>

            </div>

          </div>

          <div
            style={{
              flex: 1,
              minWidth: "180px",
              display: "grid",
              gap: "22px",
            }}
          >

            {statuses.map((item) => (
              <div key={item.name}>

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
                    }}
                  />

                  <span style={{ flex: 1 }}>
                    {item.name}
                  </span>

                  <strong>
                    {item.value}
                  </strong>

                  <small>
                    {percentage(item.value, total)}%
                  </small>

                </div>

                <ProgressBar
                  value={percentage(
                    item.value,
                    total
                  )}
                  color={item.color}
                />

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* DISTRIBUTIA DUPA PRIORITATE */}

      <section className="panel">

        <h2>Activități după prioritate</h2>

        <p style={{ marginTop: "8px" }}>
          Descoperă cum sunt distribuite
          responsabilitățile tale.
        </p>

        {priorities.map((item) => (
          <div
            key={item.name}
            style={{ marginTop: "24px" }}
          >

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >

              <span>{item.name}</span>

              <strong>
                {item.value}
                {" ("}
                {percentage(item.value, total)}
                {"%)"}
              </strong>

            </div>

            <ProgressBar
              value={percentage(item.value, total)}
              color={item.color}
            />

          </div>
        ))}

      </section>

      {/* ISTORICUL CONCENTRARII */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >

          <span style={{ color: "var(--accent)" }}>
            <Icon name="timer" size={28} />
          </span>

          <h2>Istoricul concentrării</h2>

        </div>

        <p style={{ marginTop: "10px" }}>
          Minute de concentrare în ultimele
          {" "}{chartDays} zile.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "30px",
            marginTop: "24px",
          }}
        >

          <div>
            <small>Timp total în perioada selectată</small>

            <h2
              style={{
                color: "var(--accent)",
                marginTop: "8px",
              }}
            >
              {formatMinutes(focusMinutes)}
            </h2>
          </div>

          <div>
            <small>Sesiuni finalizate</small>

            <h2
              style={{
                color: "var(--accent)",
                marginTop: "8px",
              }}
            >
              {sessions.length}
            </h2>
          </div>

        </div>

        <LineChart data={focusChart} />

      </section>

      {/* EVOLUTIA OBICEIURILOR */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >

          <span style={{ color: "#438d73" }}>
            <Icon name="habits" size={28} />
          </span>

          <h2>Evoluția obiceiurilor</h2>

        </div>

        <p style={{ marginTop: "10px" }}>
          Numărul obiceiurilor bifate în fiecare zi,
          în ultimele {chartDays} zile.
        </p>

        <BarChart
          data={habitChart}
          color="#65b49a"
        />

      </section>

      {/* PERFORMANTA OBICEIURILOR */}

      <section className="panel">

        <h2>Performanța obiceiurilor</h2>

        <p style={{ marginTop: "8px" }}>
          Progresul fiecărui obicei în perioada
          selectată.
        </p>

        {habitPerformance.length === 0 ? (

          <div
            className="empty"
            style={{ padding: "30px 10px" }}
          >

            <Icon name="habits" size={42} />

            <h3 style={{ marginTop: "14px" }}>
              Nu ai obiceiuri înregistrate
            </h3>

            <p style={{ marginTop: "10px" }}>
              Adaugă obiceiuri pentru a urmări
              evoluția acestora.
            </p>

          </div>

        ) : (

          habitPerformance.map((habit) => (
            <div
              key={habit.id}
              style={{
                marginTop: "24px",
                paddingBottom: "20px",
                borderBottom: "1px solid var(--line)",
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
                      habit.color || "#65b49a",
                  }}
                />

                <div style={{ flex: 1 }}>
                  <h3>{habit.name}</h3>

                  <small>{habit.category}</small>
                </div>

                <strong
                  style={{
                    color:
                      habit.color || "#65b49a",
                  }}
                >
                  {habit.progress}%
                </strong>

              </div>

              <ProgressBar
                value={habit.progress}
                color={habit.color || "#65b49a"}
              />

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginTop: "12px",
                }}
              >

                <small>
                  {habit.completedDays} din{" "}
                  {habit.availableDays} zile
                </small>

                <small>
                  Record total: {habit.bestStreak} zile
                </small>

              </div>

            </div>
          ))

        )}

      </section>

      {/* STATISTICILE NOTITELOR */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >

          <span style={{ color: "#c96d94" }}>
            <Icon name="notes" size={28} />
          </span>

          <h2>Spațiul tău creativ</h2>

        </div>

        <p style={{ margin: "12px 0 24px" }}>
          Statistici despre notițele create
          în perioada selectată.
        </p>

        <div style={responsiveGrid}>

          {[
            {
              label: "Notițe create",
              value: notes.length,
            },
            {
              label: "Notițe importante",
              value: pinnedNotes,
            },
            {
              label: "Caractere scrise",
              value: totalCharacters,
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: "var(--bg)",
                borderRadius: "16px",
                padding: "22px",
                border: "1px solid var(--line)",
              }}
            >

              <p>{item.label}</p>

              <strong
                style={{
                  display: "block",
                  marginTop: "12px",
                  fontSize: "30px",
                  color: "#c96d94",
                }}
              >
                {item.value}
              </strong>

            </div>
          ))}

        </div>

      </section>

      {/* RECORDURI PERSONALE */}

      <section>

        <h2 style={{ marginBottom: "18px" }}>
          Rezultate și recorduri
        </h2>

        <div style={responsiveGrid}>

          <div
            className="panel"
            style={{
              borderTop: "4px solid #d9a34e",
            }}
          >

            <span style={{ color: "#d9a34e" }}>
              <Icon name="trophy" size={38} />
            </span>

            <h3 style={{ marginTop: "16px" }}>
              Record personal
            </h3>

            <strong
              style={{
                display: "block",
                fontSize: "36px",
                color: "#d9a34e",
                margin: "12px 0",
              }}
            >
              {bestStreak} zile
            </strong>

            <p>
              Cel mai lung șir de zile consecutive
              pentru un obicei, din toate datele.
            </p>

          </div>

          <div
            className="panel"
            style={{
              borderTop: "4px solid var(--accent)",
            }}
          >

            <span style={{ color: "var(--accent)" }}>
              <Icon name="target" size={38} />
            </span>

            <h3 style={{ marginTop: "16px" }}>
              Rată de finalizare
            </h3>

            <strong
              style={{
                display: "block",
                fontSize: "36px",
                color: "var(--accent)",
                margin: "12px 0",
              }}
            >
              {completionRate}%
            </strong>

            <p>
              Procentul activităților finalizate
              în perioada selectată.
            </p>

            <ProgressBar value={completionRate} />

          </div>

          <div
            className="panel"
            style={{
              borderTop: "4px solid #438d73",
            }}
          >

            <span style={{ color: "#438d73" }}>
              <Icon name="timer" size={38} />
            </span>

            <h3 style={{ marginTop: "16px" }}>
              Concentrare medie
            </h3>

            <strong
              style={{
                display: "block",
                fontSize: "36px",
                color: "#438d73",
                margin: "12px 0",
              }}
            >
              {sessions.length
                ? Math.round(
                    focusMinutes / sessions.length
                  )
                : 0}
              {" min"}
            </strong>

            <p>
              Durata medie a unei sesiuni
              de concentrare finalizate.
            </p>

          </div>

        </div>

      </section>

      {/* MESAJ FINAL */}

      <section
        className="panel"
        style={{
          borderLeft: "4px solid var(--accent)",
          background:
            "linear-gradient(120deg, var(--surface), var(--bg))",
          padding: "28px",
        }}
      >

        <span style={{ color: "var(--accent)" }}>
          <Icon name="sparkles" size={32} />
        </span>

        <h2 style={{ marginTop: "14px" }}>
          Fiecare progres contează!
        </h2>

        <p
          style={{
            marginTop: "12px",
            lineHeight: "1.8",
            fontStyle: "italic",
          }}
        >
          Progresul nu înseamnă perfecțiune,
          ci consecvență. Fiecare activitate
          finalizată, fiecare obicei realizat
          și fiecare minut de concentrare
          reprezintă un pas înainte.
        </p>

      </section>

    </div>
  );
}

export default Statistics;