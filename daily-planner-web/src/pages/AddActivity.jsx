import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getActivities, saveActivities } from "../utils/storage";
import "../App.css";

function AddActivity() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState("Medie");

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim()) return;

    const activities = getActivities();

    const newActivity = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      priority,
      status: "Urmează",
    };

    saveActivities([...activities, newActivity]);

    navigate("/dashboard");
  }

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

  return (
    <div className="editor">

      <section className="heading">
        <div>
          <span className="eyebrow">
            ORGANIZEAZĂ-ȚI TIMPUL
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Activitate nouă
          </h1>

          <p>
            Planifică următorul tău obiectiv și
            adaugă detaliile importante.
          </p>
        </div>
      </section>

      <section className="panel">

        <form onSubmit={handleSubmit}>

          <h2>Detaliile activității</h2>

          <p>
            Completează informațiile de mai jos.
            Câmpurile marcate cu * sunt obligatorii.
          </p>

          <label htmlFor="title">
            Denumirea activității *

            <input
              id="title"
              type="text"
              placeholder="Ex: Învățat pentru facultate"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              required
            />
          </label>

          <label htmlFor="description">
            Descriere

            <textarea
              id="description"
              rows="5"
              placeholder="Adaugă detalii, idei sau lucruri pe care vrei să le reții..."
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
            />
          </label>

          <div className="fields">

            <label htmlFor="date">
              Data *

              <input
                id="date"
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(event.target.value)
                }
                required
              />
            </label>

            <label htmlFor="time">
              Ora *

              <input
                id="time"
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

          <div
            style={{
              borderTop: "1px solid var(--line)",
              marginTop: "10px",
              paddingTop: "20px",
            }}
            className="actions"
          >

            <Link
              to="/dashboard"
              className="secondary"
            >
              Anulează
            </Link>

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

              Salvează activitatea
            </button>

          </div>

        </form>

      </section>

      <p style={{ fontSize: "13px" }}>
        Activitatea va fi salvată în profilul tău personal.
      </p>

    </div>
  );
}

export default AddActivity;