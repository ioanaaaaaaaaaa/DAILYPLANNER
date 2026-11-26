import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getActivities, saveActivities } from "../utils/storage";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

function Icon({ name, size = 22 }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    total: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    check: "M5 12l4 4L19 6",
    clock: "M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    calendar: "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M7 14h2M14 14h2",
    close: "M6 6l12 12M18 6L6 18",
    edit: "M12 20h9M16 4l4 4L9 19l-5 1 1-5z",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
    timer: "M9 2h6M12 2v3M19 5l2 2M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 9v5l3 2",
    habits: "M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2",
    notes: "M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h5",
    arrow: "M7 17L17 7M7 7h10v10",
    sparkles: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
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

// FUNCTII PENTRU CITIREA DATELOR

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
  return (
    `${date.getFullYear()}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${String(date.getDate()).padStart(2, "0")}`
  );
}

function getProductivity(profileId) {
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
    focus: focus || {},
    habits: Array.isArray(habits) ? habits : [],
    notes: Array.isArray(notes) ? notes : [],
  };
}

const motivationalMessages = [
  "Fiecare zi este o nouă oportunitate de a deveni mai bună.",
  "Succesul se construiește prin pași mici, repetați zilnic.",
  "Nu trebuie să faci totul astăzi. Important este să începi.",
  "Progresul este mai important decât perfecțiunea.",
  "Organizarea de astăzi îți oferă libertatea de mâine.",
  "Ai încredere în tine și în ritmul tău.",
  "Acordă-ți timp pentru lucrurile care contează.",
];

// COMPONENTA PENTRU BARELE DE PROGRES

function ProgressBar({ value, color = "var(--accent)" }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Progres"
      style={{
        height: "8px",
        background: "var(--bg)",
        border: "1px solid var(--line)",
        borderRadius: "20px",
        overflow: "hidden",
        marginTop: "14px",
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

// COMPONENTA PRINCIPALA

function Dashboard() {
  const navigate = useNavigate();
  const profile = getActiveProfile();

  const [activities, setActivities] =
    useState(getActivities);

  const [today, setToday] = useState(
    () => new Date()
  );

  const [productivity, setProductivity] =
    useState(() => getProductivity(profile?.id));

  const [saveError, setSaveError] =
    useState(false);

  const todayKey = dateKey(today);

  // SETARILE PROFILULUI

  const settings = readData(
    `daily-planner-settings-${profile?.id}`,
    profile?.id === "emma"
      ? readData("daily-planner-settings", {})
      : {}
  );

  const showGreeting =
    settings?.showGreeting !== false;

  // SALVAREA ACTIVITATILOR

  useEffect(() => {
    try {
      saveActivities(activities);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [activities]);

  // ACTUALIZAREA AUTOMATA

  useEffect(() => {
    function refreshDashboard() {
      const now = new Date();

      setToday(now);

      setProductivity(
        getProductivity(profile?.id)
      );

      setActivities((currentActivities) => {
        let changed = false;

        const updated = currentActivities.map(
          (activity) => {
            if (
              !activity.date ||
              activity.status !== "Urmează"
            ) {
              return activity;
            }

            const activityDate = new Date(
              `${activity.date}T${activity.time || "23:59"}:00`
            );

            if (activityDate < now) {
              changed = true;

              return {
                ...activity,
                status: "Restant",
              };
            }

            return activity;
          }
        );

        return changed
          ? updated
          : currentActivities;
      });
    }

    refreshDashboard();

    const interval = setInterval(
      refreshDashboard,
      30000
    );

    window.addEventListener(
      "focus",
      refreshDashboard
    );

    return () => {
      clearInterval(interval);

      window.removeEventListener(
        "focus",
        refreshDashboard
      );
    };
  }, [profile?.id]);

  // STATISTICILE ACTIVITATILOR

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

  const progress = activities.length
    ? Math.round(
        completed / activities.length * 100
      )
    : 0;

  const sortedActivities = [...activities].sort(
    (a, b) =>
      `${a.date || ""} ${a.time || ""}`.localeCompare(
        `${b.date || ""} ${b.time || ""}`
      )
  );

  const todayActivities = sortedActivities.filter(
    (activity) => activity.date === todayKey
  );

  const todayCompleted = todayActivities.filter(
    (activity) => activity.status === "Complet"
  ).length;

  const todayProgress = todayActivities.length
    ? Math.round(
        todayCompleted /
          todayActivities.length *
          100
      )
    : 0;

  // STATISTICILE FOCUS MODE

  const focusHistory = Array.isArray(
    productivity.focus.history
  )
    ? productivity.focus.history
    : [];

  const todaySessions = focusHistory.filter(
    (session) => session.date === todayKey
  );

  const focusMinutes = todaySessions.reduce(
    (total, session) =>
      total + (Number(session.minutes) || 0),
    0
  );

  const focusGoal = Math.max(
    1,
    Number(productivity.focus.goal) || 6
  );

  const focusProgress = Math.min(
    100,
    Math.round(
      todaySessions.length / focusGoal * 100
    )
  );

  // STATISTICILE OBICEIURILOR

  const totalHabits = productivity.habits.length;

  const completedHabits = productivity.habits.filter(
    (habit) =>
      habit.completedDates?.includes(todayKey)
  ).length;

  const habitsProgress = totalHabits
    ? Math.round(
        completedHabits / totalHabits * 100
      )
    : 0;

  // STATISTICILE NOTITELOR

  const totalNotes = productivity.notes.length;

  const pinnedNotes = productivity.notes.filter(
    (note) => note.pinned
  ).length;

  // CARDURILE ACTIVITATILOR

  const metrics = [
    {
      label: "Total activități",
      value: activities.length,
      icon: "total",
      color: "#8055b8",
    },
    {
      label: "Finalizate",
      value: completed,
      icon: "check",
      color: "#438d73",
    },
    {
      label: "Urmează",
      value: upcoming,
      icon: "calendar",
      color: "#527fc5",
    },
    {
      label: "Restante",
      value: overdue,
      icon: "clock",
      color: "#d97757",
    },
    {
      label: "Anulate",
      value: canceled,
      icon: "close",
      color: "#9292a5",
    },
  ];

  // CARDURILE DE ACCES RAPID

  const quickLinks = [
    {
      title: "Calendar",
      description: "Planifică-ți zilele",
      icon: "calendar",
      color: "#527fc5",
      to: "/calendar",
    },
    {
      title: "Focus Mode",
      description: "Concentrează-te mai bine",
      icon: "timer",
      color: "#8055b8",
      to: "/focus",
    },
    {
      title: "Obiceiuri zilnice",
      description: "Construiește o rutină",
      icon: "habits",
      color: "#438d73",
      to: "/habits",
    },
    {
      title: "Notițe personale",
      description: "Păstrează-ți ideile",
      icon: "notes",
      color: "#c96d94",
      to: "/notes",
    },
  ];

  const statusColors = {
    "Complet": "#438d73",
    "Urmează": "#527fc5",
    "Restant": "#d97757",
    "Anulat": "#9292a5",
  };

  // MODIFICAREA STATUSULUI

  function changeStatus(id, newStatus) {
    setActivities((currentActivities) =>
      currentActivities.map((activity) =>
        activity.id === id
          ? {
              ...activity,
              status: newStatus,
            }
          : activity
      )
    );
  }

  // STERGEREA ACTIVITATILOR

  function deleteActivity(id) {
    const confirmed = window.confirm(
      "Sigur dorești să ștergi această activitate?"
    );

    if (!confirmed) return;

    setActivities((currentActivities) =>
      currentActivities.filter(
        (activity) => activity.id !== id
      )
    );
  }

  const responsiveGrid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
    gap: "18px",
  };

  return (
    <div
      className="dashboard"
      style={{
        display: "grid",
        gap: "26px",
      }}
    >

      {/* SECTIUNEA DE INTAMPINARE */}

      <section
        className="panel"
        style={{
          background:
            "linear-gradient(120deg, var(--surface), var(--bg))",
          borderLeft: "5px solid var(--accent)",
          padding: "30px",
        }}
      >

        <div className="heading" style={{ margin: 0 }}>

          <div>
            <span className="eyebrow">
              {today.toLocaleDateString("ro-RO", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>

            <h1
              style={{
                marginTop: "14px",
                fontSize: "clamp(26px, 4vw, 38px)",
              }}
            >
              {showGreeting
                ? `Bună, ${profile?.name}!`
                : "Dashboard"}
            </h1>

            {showGreeting && (
              <p
                style={{
                  marginTop: "12px",
                  lineHeight: "1.7",
                }}
              >
                O nouă zi, noi oportunități.
                Transformă-ți planurile în realizări!
              </p>
            )}
          </div>

          <Link
            to="/add-activity"
            className="primary"
          >
            <Icon name="plus" />
            Adaugă activitate
          </Link>

        </div>

      </section>

      {saveError && (
        <p role="alert">
          Activitățile nu au putut fi salvate.
        </p>
      )}

      {/* STATISTICILE ACTIVITATILOR */}

      <section>

        <h2 style={{ marginBottom: "16px" }}>
          Activitățile tale
        </h2>

        <div
          className="metrics"
          style={{
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 145px), 1fr))",
          }}
        >

          {metrics.map((metric) => (
            <div
              className="panel metric"
              key={metric.label}
            >

              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "13px",
                  background: `${metric.color}20`,
                  color: metric.color,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Icon name={metric.icon} size={24} />
              </div>

              <span>{metric.label}</span>

              <strong style={{ color: metric.color }}>
                {metric.value}
              </strong>

            </div>
          ))}

        </div>

      </section>

      {/* PRODUCTIVITATEA ZILNICA */}

      <section>

        <div style={{ marginBottom: "18px" }}>
          <h2>Productivitatea de astăzi</h2>

          <p style={{ marginTop: "8px" }}>
            Urmărește-ți progresul într-un singur loc.
          </p>
        </div>

        <div style={responsiveGrid}>

          {/* FOCUS MODE */}

          <div className="panel">

            <div
              style={{
                color: "var(--accent)",
                marginBottom: "14px",
              }}
            >
              <Icon name="timer" size={30} />
            </div>

            <p>Timp de concentrare</p>

            <h2
              style={{
                fontSize: "32px",
                color: "var(--accent)",
                margin: "10px 0",
              }}
            >
              {focusMinutes} min
            </h2>

            <p>
              {todaySessions.length} din {focusGoal}
              {" "}sesiuni Pomodoro
            </p>

            <ProgressBar value={focusProgress} />

            <Link
              to="/focus"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--accent)",
                marginTop: "20px",
                fontWeight: "600",
                fontSize: "13px",
              }}
            >
              Deschide Focus Mode
              <Icon name="arrow" size={16} />
            </Link>

          </div>

          {/* OBICEIURI */}

          <div className="panel">

            <div
              style={{
                color: "#438d73",
                marginBottom: "14px",
              }}
            >
              <Icon name="habits" size={30} />
            </div>

            <p>Obiceiuri realizate</p>

            <h2
              style={{
                fontSize: "32px",
                color: "#438d73",
                margin: "10px 0",
              }}
            >
              {completedHabits}/{totalHabits}
            </h2>

            <p>
              {habitsProgress}% din obiectivul zilnic
            </p>

            <ProgressBar
              value={habitsProgress}
              color="#438d73"
            />

            <Link
              to="/habits"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--accent)",
                marginTop: "20px",
                fontWeight: "600",
                fontSize: "13px",
              }}
            >
              Vezi obiceiurile
              <Icon name="arrow" size={16} />
            </Link>

          </div>

          {/* NOTITE */}

          <div className="panel">

            <div
              style={{
                color: "#c96d94",
                marginBottom: "14px",
              }}
            >
              <Icon name="notes" size={30} />
            </div>

            <p>Notițe personale</p>

            <h2
              style={{
                fontSize: "32px",
                color: "#c96d94",
                margin: "10px 0",
              }}
            >
              {totalNotes}
            </h2>

            <p>{pinnedNotes} notițe importante</p>

            <ProgressBar
              value={
                totalNotes
                  ? Math.round(
                      pinnedNotes / totalNotes * 100
                    )
                  : 0
              }
              color="#c96d94"
            />

            <Link
              to="/notes"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--accent)",
                marginTop: "20px",
                fontWeight: "600",
                fontSize: "13px",
              }}
            >
              Deschide notițele
              <Icon name="arrow" size={16} />
            </Link>

          </div>

        </div>

      </section>

      {/* PROGRES GENERAL SI ZILNIC */}

      <section style={responsiveGrid}>

        <div className="panel">

          <h2>Progres general</h2>

          <p style={{ marginTop: "8px" }}>
            Toate activitățile tale
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              margin: "24px 0",
            }}
          >

            <div
              role="img"
              aria-label={`Progres general ${progress}%`}
              style={{
                width: "155px",
                height: "155px",
                borderRadius: "50%",
                background:
                  `conic-gradient(var(--accent) ${progress}%, var(--bg) 0)`,
                display: "grid",
                placeItems: "center",
              }}
            >

              <div
                style={{
                  width: "128px",
                  height: "128px",
                  borderRadius: "50%",
                  background: "var(--surface)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >

                <strong
                  style={{
                    fontSize: "34px",
                    color: "var(--accent)",
                  }}
                >
                  {progress}%
                </strong>

                <small>Finalizate</small>

              </div>

            </div>

          </div>

          <p style={{ textAlign: "center" }}>
            Ai finalizat {completed} din{" "}
            {activities.length} activități.
          </p>

        </div>

        <div className="panel">

          <h2>Progresul de astăzi</h2>

          <p style={{ marginTop: "8px" }}>
            Activitățile planificate pentru astăzi
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              margin: "24px 0",
            }}
          >

            <div
              role="img"
              aria-label={`Progres zilnic ${todayProgress}%`}
              style={{
                width: "155px",
                height: "155px",
                borderRadius: "50%",
                background:
                  `conic-gradient(#65b49a ${todayProgress}%, var(--bg) 0)`,
                display: "grid",
                placeItems: "center",
              }}
            >

              <div
                style={{
                  width: "128px",
                  height: "128px",
                  borderRadius: "50%",
                  background: "var(--surface)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >

                <strong
                  style={{
                    fontSize: "34px",
                    color: "#438d73",
                  }}
                >
                  {todayProgress}%
                </strong>

                <small>Astăzi</small>

              </div>

            </div>

          </div>

          <p style={{ textAlign: "center" }}>
            Ai finalizat {todayCompleted} din{" "}
            {todayActivities.length} activități.
          </p>

        </div>

      </section>

      {/* ACCES RAPID */}

      <section>

        <h2 style={{ marginBottom: "18px" }}>
          Acces rapid
        </h2>

        <div style={responsiveGrid}>

          {quickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="panel"
              style={{
                textDecoration: "none",
                color: "var(--ink)",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                borderTop: `3px solid ${item.color}`,
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >

                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "14px",
                    background: `${item.color}20`,
                    color: item.color,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon name={item.icon} size={26} />
                </div>

                <span style={{ color: item.color }}>
                  <Icon name="arrow" size={20} />
                </span>

              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

            </Link>
          ))}

        </div>

      </section>

      {/* ACTIVITATILE DE ASTAZI */}

      <section>

        <div className="heading">
          <div>
            <h2>Activitățile de astăzi</h2>

            <p>
              Concentrează-te pe ceea ce ai de făcut.
            </p>
          </div>

          <small>
            {todayActivities.length} activități
          </small>
        </div>

        <div className="panel">

          {todayActivities.length === 0 ? (

            <div
              className="empty"
              style={{ padding: "25px 10px" }}
            >

              <span style={{ color: "var(--accent)" }}>
                <Icon name="calendar" size={42} />
              </span>

              <h3 style={{ marginTop: "12px" }}>
                O zi fără activități planificate
              </h3>

              <p style={{ marginTop: "10px" }}>
                Nu ai activități programate pentru astăzi.
              </p>

            </div>

          ) : (

            todayActivities.map((activity, index) => (
              <div
                key={activity.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "14px",
                  padding: "16px 0",
                  borderBottom:
                    index < todayActivities.length - 1
                      ? "1px solid var(--line)"
                      : "none",
                }}
              >

                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background:
                      `${statusColors[activity.status] || "#9292a5"}20`,
                    color:
                      statusColors[activity.status] ||
                      "var(--muted)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon
                    name={
                      activity.status === "Complet"
                        ? "check"
                        : "clock"
                    }
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>

                  <h3 style={{ overflowWrap: "anywhere" }}>
                    {activity.title}
                  </h3>

                  <small>
                    {activity.time || "Fără oră"}
                    {" · "}
                    Prioritate: {activity.priority}
                  </small>

                </div>

                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: "600",
                    color: statusColors[activity.status],
                  }}
                >
                  {activity.status}
                </span>

                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Editează ${activity.title}`}
                  onClick={() =>
                    navigate(
                      `/edit-activity/${activity.id}`
                    )
                  }
                >
                  <Icon name="edit" size={18} />
                </button>

              </div>
            ))

          )}

        </div>

      </section>

      {/* LISTA COMPLETA A ACTIVITATILOR */}

      <section>

        <div className="heading">

          <div>
            <h2>Toate activitățile mele</h2>

            <p>
              Gestionează activitățile și obiectivele tale.
            </p>
          </div>

          <small>
            {activities.length} activități
          </small>

        </div>

        <div className="panel list">

          {activities.length === 0 ? (

            <div className="empty">

              <Icon name="calendar" size={40} />

              <h3>Nu ai activități încă</h3>

              <p style={{ margin: "12px 0 20px" }}>
                Folosește butonul de sus pentru
                a adăuga prima ta activitate.
              </p>

            </div>

          ) : (

            sortedActivities.map((activity) => (
              <article key={activity.id}>

                <div className="activity-text">

                  <h3>{activity.title}</h3>

                  {activity.description && (
                    <p
                      style={{
                        marginTop: "6px",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {activity.description}
                    </p>
                  )}

                  <small>
                    {activity.date || "Fără dată"}
                    {" · "}
                    {activity.time || "Fără oră"}
                  </small>

                  <small>
                    Prioritate: {activity.priority}
                  </small>

                </div>

                <select
                  value={activity.status}
                  onChange={(event) =>
                    changeStatus(
                      activity.id,
                      event.target.value
                    )
                  }
                  aria-label={
                    `Status pentru ${activity.title}`
                  }
                >
                  <option>Urmează</option>
                  <option>Restant</option>
                  <option>Complet</option>
                  <option>Anulat</option>
                </select>

                <button
                  type="button"
                  className="icon-button"
                  title="Editează activitatea"
                  aria-label={`Editează ${activity.title}`}
                  onClick={() =>
                    navigate(
                      `/edit-activity/${activity.id}`
                    )
                  }
                >
                  <Icon name="edit" size={18} />
                </button>

                <button
                  type="button"
                  className="icon-button"
                  title="Șterge activitatea"
                  aria-label={`Șterge ${activity.title}`}
                  style={{ color: "#d97777" }}
                  onClick={() =>
                    deleteActivity(activity.id)
                  }
                >
                  <Icon name="trash" size={18} />
                </button>

              </article>
            ))

          )}

        </div>

      </section>

      {/* MOTIVATIA ZILEI */}

      <section
        className="panel"
        style={{
          borderLeft: "4px solid var(--accent)",
          background:
            "linear-gradient(120deg, var(--surface), var(--bg))",
          padding: "26px",
        }}
      >

        <span style={{ color: "var(--accent)" }}>
          <Icon name="sparkles" size={32} />
        </span>

        <h2 style={{ marginTop: "14px" }}>
          Motivația zilei
        </h2>

        <p
          style={{
            marginTop: "14px",
            fontSize: "16px",
            lineHeight: "1.8",
            fontStyle: "italic",
          }}
        >
          „{motivationalMessages[today.getDay()]}”
        </p>

        {showGreeting && (
          <p
            style={{
              marginTop: "14px",
              fontWeight: "600",
              color: "var(--accent)",
            }}
          >
            Continuă în ritmul tău, {profile?.name}!
          </p>
        )}

      </section>

    </div>
  );
}

export default Dashboard;