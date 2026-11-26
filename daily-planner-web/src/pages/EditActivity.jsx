import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getActivities, saveActivities } from "../utils/storage";
import "../App.css";

function EditActivity() {
  const { id } = useParams();
  const navigate = useNavigate();

  const activities = getActivities();

  const activity = activities.find(
    (item) => item.id === Number(id)
  );

  const [title, setTitle] = useState(
    activity?.title || ""
  );

  const [description, setDescription] = useState(
    activity?.description || ""
  );

  const [date, setDate] = useState(
    activity?.date || ""
  );

  const [time, setTime] = useState(
    activity?.time || "12:00"
  );

  const [priority, setPriority] = useState(
    activity?.priority || "Medie"
  );

  const [status, setStatus] = useState(
    activity?.status || "Urmează"
  );

  const priorities = [
    {
      name: "Scăzută",
      color: "#438d73",
    },
    {
      name: "Medie",
      color: "#b68b43",
    },
    {
      name: "Ridicată",
      color: "#c96d79",
    },
  ];

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !activity) return;

    const updatedActivities = getActivities().map(
      (item) =>
        item.id === Number(id)
          ? {
              ...item,
              title: title.trim(),
              description: description.trim(),
              date,
              time,
              priority,
              status,
            }
          : item
    );

    saveActivities(updatedActivities);

    navigate("/dashboard");
  }

  if (!activity) {
    return (
      <section className="panel empty">
        <h2>Activitatea nu a fost găsită</h2>

        <p>
          Este posibil ca activitatea să fi fost
          ștearsă sau să aparțină altui profil.
        </p>

        <button
          type="button"
          className="primary"
          onClick={() => navigate("/dashboard")}
        >
          Înapoi la Dashboard
        </button>
      </section>
    );
  }

  return (
    <div className="editor">

      <section className="heading">
        <div>
          <span className="eyebrow">
            ACTUALIZEAZĂ-ȚI PLANURILE
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Editează activitatea
          </h1>

          <p>
            Modifică detaliile activității tale
            în funcție de planurile actuale.
          </p>
        </div>
      </section>

      <section className="panel">

        <form onSubmit={handleSubmit}>

          <h2>Detaliile activității</h2>

          <p>
            Câmpurile marcate cu * sunt obligatorii.
          </p>

          <label htmlFor="edit-title">
            Denumirea activității *

            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              required
            />
          </label>

          <label htmlFor="edit-description">
            Descriere

            <textarea
              id="edit-description"
              rows="5"
              placeholder="Adaugă detalii despre activitate..."
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
            />
          </label>

          <div className="fields">

            <label htmlFor="edit-date">
              Data *

              <input
                id="edit-date"
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(event.target.value)
                }
                required
              />
            </label>

            <label htmlFor="edit-time">
              Ora *

              <input
                id="edit-time"
                type="time"
                value={time}
                onChange={(event) =>
                  setTime(event.target.value)
                }
                required
              />
            </label>

          </div>

          <div>
            <label>Prioritate</label>

            <div
              className="theme-options"
              style={{ marginTop: "12px" }}
            >
              {priorities.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="secondary"
                  aria-pressed={priority === item.name}
                  onClick={() => setPriority(item.name)}
                  style={{
                    color: item.color,
                    background: `${item.color}15`,
                    borderColor:
                      priority === item.name
                        ? item.color
                        : "var(--line)",
                    flex: 1,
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

                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <label htmlFor="edit-status">
            Statusul activității

            <select
              id="edit-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option>Urmează</option>
              <option>Restant</option>
              <option>Complet</option>
              <option>Anulat</option>
            </select>
          </label>

          <div
            className="actions"
            style={{
              borderTop: "1px solid var(--line)",
              marginTop: "10px",
              paddingTop: "20px",
            }}
          >

            <button
              type="button"
              className="secondary"
              onClick={() => navigate("/dashboard")}
            >
              Anulează
            </button>

            <button
              type="submit"
              className="primary"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12l4 4L19 6" />
              </svg>

              Salvează modificările
            </button>

          </div>

        </form>

      </section>

      <p style={{ fontSize: "13px" }}>
        Modificările vor fi salvate în profilul tău
        personal.
      </p>

    </div>
  );
}

export default EditActivity;