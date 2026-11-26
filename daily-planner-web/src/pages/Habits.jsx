import { useEffect, useState } from "react";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

const colors = [
  "#8055b8",
  "#527fc5",
  "#438d73",
  "#c96d94",
  "#d9a34e",
  "#e07885",
];

const categories = [
  "Dezvoltare personală",
  "Sănătate",
  "Sport",
  "Educație",
  "Productivitate",
  "Relaxare",
  "Altele",
];

const weekDays = [
  "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"
];

function dateKey(date = new Date()) {
  return (
    `${date.getFullYear()}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${String(date.getDate()).padStart(2, "0")}`
  );
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function getMonday(date) {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7;

  result.setDate(result.getDate() - day);
  result.setHours(12, 0, 0, 0);

  return result;
}

function getStreak(completedDates, today) {
  const completed = new Set(completedDates);

  let current = new Date(today);
  let streak = 0;

  if (!completed.has(dateKey(current))) {
    current = addDays(current, -1);
  }

  while (completed.has(dateKey(current))) {
    streak++;
    current = addDays(current, -1);
  }

  return streak;
}

function getBestStreak(completedDates) {
  const dates = [...new Set(completedDates)].sort();

  let best = 0;
  let current = 0;
  let previous = null;

  dates.forEach((date) => {
    const currentDate = new Date(date + "T12:00:00");

    if (
      previous &&
      dateKey(addDays(previous, 1)) === date
    ) {
      current++;
    } else {
      current = 1;
    }

    best = Math.max(best, current);
    previous = currentDate;
  });

  return best;
}

function loadHabits(key) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Icon({ name, size = 22 }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    check: "M5 12l4 4L19 6",
    left: "M15 18l-6-6 6-6",
    right: "M9 18l6-6-6-6",
    edit: "M12 20h9M16 4l4 4M4 16L16 4a2.8 2.8 0 0 1 4 4L8 20H4z",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
    flame: "M12 2c2 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-7 5-9 0 4 2 5 2 5s2-4 0-9z",
    target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    list: "M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2",
    lock: "M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4",
    trophy: "M8 3h8v8a4 4 0 0 1-8 0zM8 5H3v3a5 5 0 0 0 5 5M16 5h5v3a5 5 0 0 1-5 5M12 15v6M7 21h10",
    close: "M6 6l12 12M18 6L6 18",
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

function Habits() {
  const profile = getActiveProfile();

  const storageKey =
    `daily-planner-habits-${profile?.id}`;

  const [habits, setHabits] = useState(
    () => loadHabits(storageKey)
  );

  const [today, setToday] = useState(
    () => new Date()
  );

  const [weekOffset, setWeekOffset] = useState(0);

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");

  const [category, setCategory] = useState(
    categories[0]
  );

  const [color, setColor] = useState(colors[0]);

  const [saveError, setSaveError] = useState(false);

  const todayKey = dateKey(today);

  useEffect(() => {
    const interval = setInterval(() => {
      setToday(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Salvarea obiceiurilor pentru profilul activ.

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(habits)
      );

      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [habits, storageKey]);

  // Calcularea săptămânii selectate.

  const monday = addDays(
    getMonday(today),
    weekOffset * 7
  );

  const weekDates = Array.from(
    { length: 7 },
    (_, index) => addDays(monday, index)
  );

  const weekKeys = weekDates.map(
    (date) => dateKey(date)
  );

  const weekLabel =
    weekDates[0].toLocaleDateString("ro-RO", {
      day: "numeric",
      month: "short",
    }) +
    " – " +
    weekDates[6].toLocaleDateString("ro-RO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // Statistici.

  const completedToday = habits.filter(
    (habit) =>
      habit.completedDates.includes(todayKey)
  ).length;

  const dailyProgress = habits.length
    ? Math.round(
        completedToday / habits.length * 100
      )
    : 0;

  const bestStreak = Math.max(
    0,
    ...habits.map((habit) =>
      getBestStreak(habit.completedDates)
    )
  );

  const weeklyCompleted = habits.reduce(
    (total, habit) =>
      total +
      weekKeys.filter((date) =>
        habit.completedDates.includes(date)
      ).length,
    0
  );

  const weeklyProgress = habits.length
    ? Math.round(
        weeklyCompleted /
          (habits.length * 7) *
          100
      )
    : 0;

  // Adăugarea unui obicei.

  function openNewHabit() {
    setEditingId(null);
    setName("");
    setCategory(categories[0]);
    setColor(colors[0]);
    setShowForm(true);
  }

  // Editarea unui obicei existent.

  function editHabit(habit) {
    setEditingId(habit.id);
    setName(habit.name);
    setCategory(habit.category);
    setColor(habit.color);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setName("");
  }

  function saveHabit(event) {
    event.preventDefault();

    if (!name.trim()) return;

    if (editingId !== null) {
      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === editingId
            ? {
                ...habit,
                name: name.trim(),
                category,
                color,
              }
            : habit
        )
      );
    } else {
      const newHabit = {
        id: Date.now(),
        name: name.trim(),
        category,
        color,
        createdAt: todayKey,
        completedDates: [],
      };

      setHabits((previous) => [
        ...previous,
        newHabit,
      ]);
    }

    closeForm();
  }

  // Ștergerea unui obicei.

  function deleteHabit(id) {
    const confirmed = window.confirm(
      "Sigur vrei să ștergi acest obicei și istoricul lui?"
    );

    if (!confirmed) return;

    setHabits((previous) =>
      previous.filter((habit) => habit.id !== id)
    );

    if (editingId === id) {
      closeForm();
    }
  }

  // Bifarea și debifarea zilelor.

  function toggleHabit(id, date) {
    if (date > todayKey) return;

    setHabits((previous) =>
      previous.map((habit) => {
        if (habit.id !== id) return habit;

        if (date < habit.createdAt) return habit;

        const exists =
          habit.completedDates.includes(date);

        return {
          ...habit,
          completedDates: exists
            ? habit.completedDates.filter(
                (item) => item !== date
              )
            : [...habit.completedDates, date],
        };
      })
    );
  }

  return (
    <div>

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            DEZVOLTARE PERSONALĂ
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Obiceiurile mele
          </h1>

          <p>
            Construiește obiceiuri bune,
            zi după zi, în ritmul tău.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={openNewHabit}
        >
          <Icon name="plus" size={20} />
          Adaugă obicei
        </button>
      </section>

      {saveError && (
        <p role="alert">
          Obiceiurile nu au putut fi salvate.
        </p>
      )}

      {/* FORMULARUL */}

      {showForm && (
        <section
          className="panel"
          style={{ marginBottom: "24px" }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <h2>
              {editingId !== null
                ? "Editează obiceiul"
                : "Un obicei nou"}
            </h2>

            <button
              type="button"
              className="icon-button"
              aria-label="Închide formularul"
              onClick={closeForm}
            >
              <Icon name="close" />
            </button>
          </div>

          <form onSubmit={saveHabit}>

            <label>
              Numele obiceiului

              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Ex: Citește 20 de minute"
                maxLength={100}
                required
                autoFocus
              />
            </label>

            <label>
              Categorie

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <div style={{ marginTop: "20px" }}>
              <strong>Alege o culoare</strong>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "14px",
                }}
              >
                {colors.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Culoare ${item}`}
                    aria-pressed={color === item}
                    onClick={() => setColor(item)}
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      background: item,
                      color: "#ffffff",
                      border:
                        color === item
                          ? "3px solid var(--ink)"
                          : "3px solid transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {color === item && (
                      <Icon name="check" size={20} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="actions">
              <button
                type="button"
                className="secondary"
                onClick={closeForm}
              >
                Anulează
              </button>

              <button
                type="submit"
                className="primary"
              >
                <Icon name="check" size={18} />

                {editingId !== null
                  ? "Salvează modificările"
                  : "Creează obiceiul"}
              </button>
            </div>

          </form>

        </section>
      )}

      {/* STATISTICI */}

      <div
        className="metrics"
        style={{ marginBottom: "24px" }}
      >
        {[
          {
            label: "Obiceiuri active",
            value: habits.length,
            icon: "list",
            color: "var(--accent)",
          },
          {
            label: "Realizate astăzi",
            value: `${completedToday}/${habits.length}`,
            icon: "check",
            color: "#65b49a",
          },
          {
            label: "Cea mai bună serie",
            value: `${bestStreak} zile`,
            icon: "flame",
            color: "#d98b48",
          },
          {
            label: "Progres săptămânal",
            value: `${weeklyProgress}%`,
            icon: "target",
            color: "#c96d94",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="panel metric"
          >
            <span style={{ color: item.color }}>
              <Icon name={item.icon} size={27} />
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

      {/* PROGRESUL ZILNIC */}

      <section
        className="panel"
        style={{ marginBottom: "24px" }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2>Progresul de astăzi</h2>

          <strong
            style={{
              fontSize: "26px",
              color: "var(--accent)",
            }}
          >
            {dailyProgress}%
          </strong>
        </div>

        <p style={{ margin: "12px 0" }}>
          Ai realizat {completedToday} din{" "}
          {habits.length} obiceiuri.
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
              height: "100%",
              width: `${dailyProgress}%`,
              background: "var(--accent)",
              borderRadius: "20px",
              transition: "width 0.3s",
            }}
          />
        </div>

        {habits.length > 0 &&
          completedToday === habits.length && (
            <p
              style={{
                marginTop: "16px",
                color: "#65b49a",
                fontWeight: "600",
              }}
            >
              Felicitări! Ai realizat toate
              obiceiurile de astăzi!
            </p>
          )}

      </section>

      {/* NAVIGAREA INTRE SAPTAMANI */}

      <section
        className="panel"
        style={{ marginBottom: "24px" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >

          <button
            type="button"
            className="icon-button"
            aria-label="Săptămâna anterioară"
            onClick={() =>
              setWeekOffset((previous) => previous - 1)
            }
          >
            <Icon name="left" />
          </button>

          <div style={{ textAlign: "center" }}>
            <h3>Obiceiurile săptămânii</h3>

            <p style={{ marginTop: "6px" }}>
              {weekLabel}
            </p>
          </div>

          <button
            type="button"
            className="icon-button"
            aria-label="Săptămâna următoare"
            disabled={weekOffset >= 0}
            onClick={() =>
              setWeekOffset((previous) =>
                Math.min(0, previous + 1)
              )
            }
            style={{
              opacity: weekOffset >= 0 ? 0.35 : 1,
            }}
          >
            <Icon name="right" />
          </button>

        </div>

        {weekOffset !== 0 && (
          <button
            type="button"
            className="secondary"
            onClick={() => setWeekOffset(0)}
            style={{
              display: "flex",
              margin: "18px auto 0",
            }}
          >
            Săptămâna curentă
          </button>
        )}
      </section>

      {/* LISTA OBICEIURILOR */}

      {habits.length === 0 ? (

        <section
          className="panel empty"
          style={{
            textAlign: "center",
            padding: "40px 20px",
          }}
        >

          <span style={{ color: "var(--accent)" }}>
            <Icon name="target" size={52} />
          </span>

          <h2 style={{ marginTop: "16px" }}>
            Începe cu un pas mic
          </h2>

          <p style={{ marginTop: "10px" }}>
            Nu ai încă niciun obicei.
            Creează primul tău obiectiv zilnic.
          </p>

        </section>

      ) : (

        <div
          style={{
            display: "grid",
            gap: "18px",
          }}
        >

          {habits.map((habit) => {
            const completedWeek = weekKeys.filter(
              (date) =>
                habit.completedDates.includes(date)
            ).length;

            const streak = getStreak(
              habit.completedDates,
              today
            );

            return (
              <section
                key={habit.id}
                className="panel"
                style={{
                  borderLeft:
                    `4px solid ${habit.color}`,
                }}
              >

                {/* INFORMATIILE OBICEIULUI */}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >

                  <div
                    style={{
                      width: "46px",
                      height: "46px",
                      flexShrink: 0,
                      borderRadius: "14px",
                      background: `${habit.color}22`,
                      color: habit.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="target" size={26} />
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      overflowWrap: "anywhere",
                    }}
                  >
                    <h3>{habit.name}</h3>

                    <p
                      style={{
                        fontSize: "13px",
                        marginTop: "5px",
                      }}
                    >
                      {habit.category}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="icon-button"
                    title="Editează"
                    aria-label={
                      `Editează ${habit.name}`
                    }
                    onClick={() => editHabit(habit)}
                  >
                    <Icon name="edit" size={19} />
                  </button>

                  <button
                    type="button"
                    className="icon-button"
                    title="Șterge"
                    aria-label={
                      `Șterge ${habit.name}`
                    }
                    onClick={() =>
                      deleteHabit(habit.id)
                    }
                    style={{ color: "#e07885" }}
                  >
                    <Icon name="trash" size={19} />
                  </button>

                </div>

                {/* ZILELE SAPTAMANII */}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(7, minmax(0, 1fr))",
                    gap: "6px",
                    marginTop: "24px",
                  }}
                >

                  {weekDates.map((date, index) => {
                    const key = dateKey(date);

                    const completed =
                      habit.completedDates.includes(key);

                    const isToday = key === todayKey;

                    const disabled =
                      key > todayKey ||
                      key < habit.createdAt;

                    return (
                      <div
                        key={key}
                        style={{
                          textAlign: "center",
                          minWidth: 0,
                        }}
                      >

                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: isToday
                              ? "700"
                              : "400",
                            color: isToday
                              ? "var(--accent)"
                              : "var(--muted)",
                          }}
                        >
                          {weekDays[index]}
                        </div>

                        <div
                          style={{
                            fontSize: "11px",
                            color: "var(--muted)",
                            margin: "5px 0 9px",
                          }}
                        >
                          {date.getDate()}
                        </div>

                        <button
                          type="button"
                          disabled={disabled}
                          aria-pressed={completed}
                          aria-label={
                            `${habit.name}, ${key}`
                          }
                          onClick={() =>
                            toggleHabit(habit.id, key)
                          }
                          style={{
                            width: "100%",
                            minWidth: 0,
                            height: "44px",
                            padding: "4px",
                            borderRadius: "10px",
                            background: completed
                              ? habit.color
                              : "var(--bg)",
                            color: completed
                              ? "#ffffff"
                              : "var(--muted)",
                            border: isToday
                              ? "2px solid var(--accent)"
                              : "1px solid var(--line)",
                            cursor: disabled
                              ? "not-allowed"
                              : "pointer",
                            opacity: disabled ? 0.45 : 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "background 0.2s",
                          }}
                        >
                          <Icon
                            name={
                              completed
                                ? "check"
                                : disabled
                                ? "lock"
                                : "plus"
                            }
                            size={17}
                          />
                        </button>

                      </div>
                    );
                  })}

                </div>

                {/* PROGRESUL OBICEIULUI */}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginTop: "20px",
                    fontSize: "13px",
                  }}
                >

                  <span style={{ color: "var(--muted)" }}>
                    {completedWeek} din 7 zile
                  </span>

                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#d98b48",
                      fontWeight: "600",
                    }}
                  >
                    <Icon name="flame" size={18} />
                    {streak} zile consecutive
                  </span>

                </div>

                <div
                  style={{
                    height: "7px",
                    background: "var(--bg)",
                    borderRadius: "20px",
                    overflow: "hidden",
                    marginTop: "12px",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width:
                        `${completedWeek / 7 * 100}%`,
                      background: habit.color,
                      borderRadius: "20px",
                      transition: "width 0.3s",
                    }}
                  />
                </div>

              </section>
            );
          })}

        </div>

      )}

      {/* MESAJ MOTIVATIONAL */}

      <section
        className="panel"
        style={{
          marginTop: "24px",
          borderLeft: "4px solid var(--accent)",
        }}
      >

        <span style={{ color: "var(--accent)" }}>
          <Icon name="trophy" size={30} />
        </span>

        <h3 style={{ marginTop: "12px" }}>
          Micile victorii contează, {profile?.name}!
        </h3>

        <p
          style={{
            marginTop: "10px",
            lineHeight: "1.7",
            fontStyle: "italic",
          }}
        >
          Consecvența de astăzi construiește
          rezultatele de mâine. Nu trebuie să
          fii perfectă, trebuie doar să continui.
        </p>

      </section>

    </div>
  );
}

export default Habits;