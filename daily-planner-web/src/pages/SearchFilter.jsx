import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActivities } from "../utils/storage";
import "../App.css";

function Icon({ name, size = 20 }) {
  const paths = {
    search: "M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    reset: "M3 12a9 9 0 1 1 9 9M3 12V4M3 12h8",
    edit: "M12 20h9M16 4l4 4L9 19l-5 1 1-5z",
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

function SearchFilter() {
  const navigate = useNavigate();

  const [activities] = useState(getActivities);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("Toate");
  const [priority, setPriority] = useState("Toate");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const statusColors = {
    "Urmează": "#527fc5",
    "Restant": "#d97757",
    "Complet": "#438d73",
    "Anulat": "#9292a5",
  };

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const invalidTimeRange =
    startTime && endTime && startTime > endTime;

  const filteredActivities = activities
    .filter((activity) => {
      const query = normalizeText(searchTerm.trim());

      const matchesSearch =
        normalizeText(activity.title).includes(query) ||
        normalizeText(activity.description).includes(query);

      const matchesStatus =
        status === "Toate" ||
        activity.status === status;

      const matchesPriority =
        priority === "Toate" ||
        activity.priority === priority;

      const matchesDate =
        date === "" || activity.date === date;

      const matchesStartTime =
        startTime === "" ||
        activity.time >= startTime;

      const matchesEndTime =
        endTime === "" ||
        activity.time <= endTime;

      return (
        !invalidTimeRange &&
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesDate &&
        matchesStartTime &&
        matchesEndTime
      );
    })
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(
        `${b.date} ${b.time}`
      )
    );

  function resetFilters() {
    setSearchTerm("");
    setStatus("Toate");
    setPriority("Toate");
    setDate("");
    setStartTime("");
    setEndTime("");
  }

  return (
    <div className="search-page">

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            TOTUL LA ÎNDEMÂNĂ
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Căutare și filtrare
          </h1>

          <p>
            Găsește rapid activitățile de care ai nevoie.
          </p>
        </div>
      </section>

      {/* FILTRE */}

      <section className="panel">

        <div className="heading">
          <div>
            <h2>Filtrează activitățile</h2>

            <p>
              Alege criteriile potrivite pentru tine.
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={resetFilters}
          >
            <Icon name="reset" size={18} />
            Resetează filtrele
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gap: "20px",
          }}
        >

          <label htmlFor="search-name">
            Caută o activitate

            <div
              style={{
                position: "relative",
                marginTop: "8px",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                  display: "flex",
                  pointerEvents: "none",
                }}
              >
                <Icon name="search" />
              </span>

              <input
                id="search-name"
                type="text"
                placeholder="Caută după denumire sau descriere..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                style={{
                  paddingLeft: "44px",
                  width: "100%",
                }}
              />
            </div>
          </label>

          <div className="fields">

            <label htmlFor="search-status">
              Status

              <select
                id="search-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
              >
                <option value="Toate">
                  Toate statusurile
                </option>
                <option>Urmează</option>
                <option>Restant</option>
                <option>Complet</option>
                <option>Anulat</option>
              </select>
            </label>

            <label htmlFor="search-priority">
              Prioritate

              <select
                id="search-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value)
                }
              >
                <option value="Toate">
                  Toate prioritățile
                </option>
                <option>Scăzută</option>
                <option>Medie</option>
                <option>Ridicată</option>
              </select>
            </label>

          </div>

          <div className="fields">

            <label htmlFor="search-date">
              Data

              <input
                id="search-date"
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(event.target.value)
                }
              />
            </label>

            <label htmlFor="start-time">
              De la ora

              <input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(event) =>
                  setStartTime(event.target.value)
                }
              />
            </label>

            <label htmlFor="end-time">
              Până la ora

              <input
                id="end-time"
                type="time"
                value={endTime}
                onChange={(event) =>
                  setEndTime(event.target.value)
                }
              />
            </label>

          </div>

          {invalidTimeRange && (
            <p style={{ color: "#d97757" }}>
              Ora de început trebuie să fie înaintea
              sau egală cu ora de sfârșit.
            </p>
          )}

        </div>

      </section>

      {/* REZULTATE */}

      <section style={{ marginTop: "28px" }}>

        <div className="heading">
          <div>
            <h2>Rezultatele căutării</h2>

            <p>
              Activitățile care corespund criteriilor tale.
            </p>
          </div>

          <span
            style={{
              padding: "8px 14px",
              borderRadius: "20px",
              background: "var(--surface)",
              border: "1px solid var(--line)",
              color: "var(--accent)",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {filteredActivities.length} din{" "}
            {activities.length} activități
          </span>
        </div>

        <div className="panel list">

          {filteredActivities.length === 0 ? (
            <div className="empty">

              <Icon name="search" size={38} />

              <h3>Nu am găsit activități</h3>

              <p style={{ margin: "12px 0 20px" }}>
                Încearcă alte criterii sau resetează
                filtrele de căutare.
              </p>

              <button
                type="button"
                className="secondary"
                onClick={resetFilters}
              >
                <Icon name="reset" size={18} />
                Resetează filtrele
              </button>

            </div>
          ) : (
            filteredActivities.map((activity) => (
              <article key={activity.id}>

                <div className="activity-text">

                  <h3>{activity.title}</h3>

                  {activity.description && (
                    <p style={{ marginTop: "6px" }}>
                      {activity.description}
                    </p>
                  )}

                  <small>
                    {activity.date} · {activity.time}
                  </small>

                  <small>
                    Prioritate: {activity.priority}
                  </small>

                </div>

                <span
                  style={{
                    color: statusColors[activity.status],
                    background:
                      `${statusColors[activity.status] || "#9292a5"}18`,
                    padding: "7px 12px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                  }}
                >
                  {activity.status}
                </span>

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

              </article>
            ))
          )}

        </div>

      </section>

    </div>
  );
}

export default SearchFilter;