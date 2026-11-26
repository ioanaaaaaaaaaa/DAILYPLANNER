import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActivities } from "../utils/storage";
import "../App.css";

const months = [
  "Ianuarie",
  "Februarie",
  "Martie",
  "Aprilie",
  "Mai",
  "Iunie",
  "Iulie",
  "August",
  "Septembrie",
  "Octombrie",
  "Noiembrie",
  "Decembrie",
];

const weekDays = [
  "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"
];

function formatDate(year, month, day) {
  return (
    `${year}-` +
    `${String(month + 1).padStart(2, "0")}-` +
    `${String(day).padStart(2, "0")}`
  );
}

function getPriorityColor(priority) {
  const value = String(priority || "").toLowerCase();

  if (value.startsWith("ridicat")) return "#e07885";
  if (value.startsWith("med")) return "#d9a34e";

  return "#65b49a";
}

function Icon({ name, size = 22 }) {
  const paths = {
    left: "M15 18l-6-6 6-6",
    right: "M9 18l6-6-6-6",
    calendar: "M4 5h16v16H4zM8 3v4M16 3v4M4 10h16",
    edit: "M12 20h9M16 4l4 4M4 16L16 4a2.8 2.8 0 0 1 4 4L8 20H4z",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2",
    check: "M5 12l4 4L19 6",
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

function Calendar() {
  const navigate = useNavigate();

  const today = new Date();

  const todayKey = formatDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [year, setYear] = useState(
    today.getFullYear()
  );

  const [month, setMonth] = useState(
    today.getMonth()
  );

  const [selectedDate, setSelectedDate] =
    useState(todayKey);

  const [activities] = useState(getActivities);

  const firstDay =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const daysInMonth =
    new Date(year, month + 1, 0).getDate();

  const totalCells =
    Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const monthPrefix =
    `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthlyActivities = activities.filter(
    (activity) =>
      activity.date?.startsWith(monthPrefix + "-")
  );

  const completedActivities =
    monthlyActivities.filter(
      (activity) => activity.status === "Complet"
    );

  const remainingActivities =
    monthlyActivities.filter(
      (activity) =>
        activity.status !== "Complet" &&
        activity.status !== "Anulat"
    );

  const progress = monthlyActivities.length
    ? Math.round(
        completedActivities.length /
          monthlyActivities.length *
          100
      )
    : 0;

  const selectedActivities = activities
    .filter(
      (activity) => activity.date === selectedDate
    )
    .sort((a, b) =>
      (a.time || "").localeCompare(b.time || "")
    );

  const selectedLabel = new Date(
    selectedDate + "T12:00:00"
  ).toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function changeMonth(direction) {
    const next = new Date(
      year,
      month + direction,
      1
    );

    setYear(next.getFullYear());
    setMonth(next.getMonth());

    setSelectedDate(
      formatDate(
        next.getFullYear(),
        next.getMonth(),
        1
      )
    );
  }

  function goToToday() {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelectedDate(todayKey);
  }

  return (
    <div>

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            PLANIFICAREA TA
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Calendar
          </h1>

          <p>
            Vizualizează activitățile și organizează-ți
            timpul, zi după zi.
          </p>
        </div>

        <button
          type="button"
          className="secondary"
          onClick={goToToday}
        >
          <Icon name="calendar" size={18} />
          Astăzi
        </button>
      </section>

      {/* STATISTICI LUNARE */}

      <div
        className="metrics"
        style={{ marginBottom: "24px" }}
      >
        {[
          {
            label: "Activități luna aceasta",
            value: monthlyActivities.length,
            color: "var(--accent)",
          },
          {
            label: "Completate",
            value: completedActivities.length,
            color: "#65b49a",
          },
          {
            label: "De realizat",
            value: remainingActivities.length,
            color: "#d9a34e",
          },
          {
            label: "Progres lunar",
            value: `${progress}%`,
            color: "var(--accent)",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="panel metric"
          >
            <p>{item.label}</p>

            <strong
              style={{
                color: item.color,
                fontSize: "30px",
              }}
            >
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* CALENDARUL PRINCIPAL */}

      <section className="panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "24px",
          }}
        >

          <button
            type="button"
            className="icon-button"
            aria-label="Luna anterioară"
            onClick={() => changeMonth(-1)}
          >
            <Icon name="left" />
          </button>

          <h2>
            {months[month]} {year}
          </h2>

          <button
            type="button"
            className="icon-button"
            aria-label="Luna următoare"
            onClick={() => changeMonth(1)}
          >
            <Icon name="right" />
          </button>

        </div>

        {/* ZILELE SAPTAMANII */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(7, minmax(0, 1fr))",
            gap: "6px",
            marginBottom: "12px",
          }}
        >
          {weekDays.map((day) => (
            <div
              key={day}
              style={{
                textAlign: "center",
                color: "var(--muted)",
                fontSize: "13px",
                fontWeight: "600",
                padding: "8px 0",
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* ZILELE LUNII */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(7, minmax(0, 1fr))",
            gap: "6px",
          }}
        >
          {Array.from(
            { length: totalCells },
            (_, index) => {
              const day = index - firstDay + 1;

              if (day < 1 || day > daysInMonth) {
                return <div key={index} />;
              }

              const date = formatDate(
                year,
                month,
                day
              );

              const dayActivities =
                monthlyActivities.filter(
                  (activity) =>
                    activity.date === date
                );

              const isSelected =
                selectedDate === date;

              const isToday = todayKey === date;

              return (
                <button
                  key={date}
                  type="button"
                  aria-pressed={isSelected}
                  aria-current={
                    isToday ? "date" : undefined
                  }
                  aria-label={
                    `${day} ${months[month]}, ` +
                    `${dayActivities.length} activități`
                  }
                  onClick={() =>
                    setSelectedDate(date)
                  }
                  style={{
                    minHeight: "76px",
                    minWidth: 0,
                    padding: "8px 2px",
                    borderRadius: "12px",
                    border: isToday
                      ? "2px solid var(--accent)"
                      : "1px solid var(--line)",
                    background: isSelected
                      ? "var(--accent)"
                      : "var(--bg)",
                    color: isSelected
                      ? "#ffffff"
                      : "var(--ink)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >

                  <strong>{day}</strong>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      flexWrap: "wrap",
                      gap: "3px",
                      minHeight: "6px",
                    }}
                  >
                    {dayActivities
                      .slice(0, 3)
                      .map((activity) => (
                        <span
                          key={activity.id}
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: isSelected
                              ? "#ffffff"
                              : getPriorityColor(
                                  activity.priority
                                ),
                          }}
                        />
                      ))}
                  </div>

                  {dayActivities.length > 3 && (
                    <span
                      style={{ fontSize: "10px" }}
                    >
                      +{dayActivities.length - 3}
                    </span>
                  )}

                </button>
              );
            }
          )}
        </div>

        {/* LEGENDA CULORILOR */}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "18px",
            marginTop: "24px",
          }}
        >
          {[
            {
              label: "Prioritate scăzută",
              color: "#65b49a",
            },
            {
              label: "Prioritate medie",
              color: "#d9a34e",
            },
            {
              label: "Prioritate ridicată",
              color: "#e07885",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                fontSize: "12px",
                color: "var(--muted)",
              }}
            >
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  borderRadius: "50%",
                  background: item.color,
                }}
              />

              {item.label}
            </div>
          ))}
        </div>

      </section>

      {/* PROGRESUL LUNAR */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <h2>Progresul lunii</h2>

          <strong
            style={{
              color: "var(--accent)",
              fontSize: "24px",
            }}
          >
            {progress}%
          </strong>
        </div>

        <p style={{ margin: "12px 0" }}>
          Ai completat {completedActivities.length} din{" "}
          {monthlyActivities.length} activități.
        </p>

        <div
          style={{
            height: "10px",
            background: "var(--bg)",
            borderRadius: "20px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "var(--accent)",
              borderRadius: "20px",
              transition: "width 0.3s",
            }}
          />
        </div>

      </section>

      {/* ACTIVITATILE ZILEI SELECTATE */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ color: "var(--accent)" }}>
            <Icon name="calendar" size={28} />
          </span>

          <div>
            <h2>Activitățile zilei</h2>

            <p style={{ marginTop: "5px" }}>
              {selectedLabel}
            </p>
          </div>
        </div>

        {selectedActivities.length === 0 ? (

          <div
            className="empty"
            style={{
              padding: "40px 16px",
              textAlign: "center",
            }}
          >

            <span
              style={{ color: "var(--accent)" }}
            >
              <Icon name="calendar" size={48} />
            </span>

            <h3 style={{ marginTop: "16px" }}>
              O zi liberă
            </h3>

            <p style={{ marginTop: "8px" }}>
              Nu ai activități planificate pentru
              această zi.
            </p>

          </div>

        ) : (

          <div
            style={{
              display: "grid",
              gap: "12px",
              marginTop: "24px",
            }}
          >

            {selectedActivities.map((activity) => (
              <div
                key={activity.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "18px",
                  borderRadius: "14px",
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  borderLeft:
                    `4px solid ${getPriorityColor(
                      activity.priority
                    )}`,
                }}
              >

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    overflowWrap: "anywhere",
                  }}
                >

                  <h3
                    style={{
                      fontSize: "16px",
                      textDecoration:
                        activity.status === "Complet"
                          ? "line-through"
                          : "none",
                    }}
                  >
                    {activity.title}
                  </h3>

                  {activity.description && (
                    <p
                      style={{
                        marginTop: "8px",
                        fontSize: "14px",
                        lineHeight: "1.6",
                      }}
                    >
                      {activity.description}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      marginTop: "12px",
                      fontSize: "12px",
                      color: "var(--muted)",
                    }}
                  >

                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <Icon name="clock" size={15} />
                      {activity.time || "Fără oră"}
                    </span>

                    <span>
                      Prioritate: {activity.priority}
                    </span>

                    <span
                      style={{
                        color:
                          activity.status === "Complet"
                            ? "#65b49a"
                            : "var(--accent)",
                        fontWeight: "600",
                      }}
                    >
                      {activity.status}
                    </span>

                  </div>

                </div>

                <button
                  type="button"
                  className="icon-button"
                  title="Editează activitatea"
                  aria-label={
                    `Editează ${activity.title}`
                  }
                  onClick={() =>
                    navigate(
                      `/edit-activity/${activity.id}`
                    )
                  }
                >
                  <Icon name="edit" size={20} />
                </button>

              </div>
            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default Calendar;