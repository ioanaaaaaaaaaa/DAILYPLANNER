import { useEffect, useState } from "react";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

const defaultSettings = {
  theme: "light",
  color: "purple",
  showGreeting: true,
};

const colors = [
  {
    value: "blue",
    label: "Albastru",
    color: "#527fc5",
  },
  {
    value: "purple",
    label: "Mov",
    color: "#8055b8",
  },
  {
    value: "pink",
    label: "Roz",
    color: "#c96d94",
  },
  {
    value: "green",
    label: "Verde",
    color: "#438d73",
  },
];

function Settings() {
  const profile = getActiveProfile();

  const settingsKey =
    `daily-planner-settings-${profile?.id}`;

  const [saveError, setSaveError] = useState(false);

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(settingsKey);

      const oldSettings =
        profile?.id === "emma"
          ? localStorage.getItem("daily-planner-settings")
          : null;

      return {
        ...defaultSettings,
        ...JSON.parse(saved || oldSettings || "{}"),
      };
    } catch {
      return { ...defaultSettings };
    }
  });

  // SALVAREA AUTOMATA A SETARILOR

  useEffect(() => {
    if (!profile?.id) return;

    try {
      localStorage.setItem(
        settingsKey,
        JSON.stringify(settings)
      );

      setSaveError(false);

      window.dispatchEvent(
        new Event("settingsChanged")
      );
    } catch {
      setSaveError(true);
    }
  }, [settings, settingsKey, profile?.id]);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const selectedColor =
    colors.find(
      (item) => item.value === settings.color
    ) || colors[1];

  return (
    <div className="editor">

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            PREFERINȚELE TALE
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Setări
          </h1>

          <p>
            Personalizează experiența ta Daily Planner.
          </p>
        </div>
      </section>

      {/* ALEGEREA TEMEI */}

      <section className="panel">

        <h2>Aspectul aplicației</h2>

        <p style={{ margin: "8px 0 24px" }}>
          Alege tema în care te simți cel mai confortabil.
        </p>

        <div
          className="theme-options"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "16px",
          }}
        >

          {[
            {
              value: "light",
              label: "Temă deschisă",
              description: "Light Mode",
              background: "#f3f1f8",
              surface: "#ffffff",
              line: "#d6d2e1",
            },
            {
              value: "dark",
              label: "Temă întunecată",
              description: "Dark Mode",
              background: "#20202b",
              surface: "#30303e",
              line: "#666578",
            },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={settings.theme === item.value}
              onClick={() =>
                updateSetting("theme", item.value)
              }
              style={{
                padding: "14px",
                borderRadius: "16px",
                border:
                  settings.theme === item.value
                    ? "2px solid var(--accent)"
                    : "2px solid var(--line)",
                background: "var(--surface)",
                color: "var(--ink)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >

              {/* PREVIZUALIZAREA TEMEI */}

              <div
                style={{
                  background: item.background,
                  borderRadius: "12px",
                  padding: "12px",
                  marginBottom: "16px",
                }}
              >

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      background: selectedColor.color,
                    }}
                  />

                  <span
                    style={{
                      width: "55%",
                      height: "6px",
                      borderRadius: "6px",
                      background: item.line,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "30% 1fr",
                    gap: "8px",
                  }}
                >

                  <div
                    style={{
                      height: "90px",
                      borderRadius: "8px",
                      background: item.surface,
                    }}
                  />

                  <div
                    style={{
                      display: "grid",
                      gap: "8px",
                    }}
                  >

                    <div
                      style={{
                        height: "36px",
                        borderRadius: "8px",
                        background: item.surface,
                      }}
                    />

                    <div
                      style={{
                        height: "46px",
                        borderRadius: "8px",
                        background: item.surface,
                      }}
                    />

                  </div>

                </div>

              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >

                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {item.value === "light" ? (
                    <>
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
                    </>
                  ) : (
                    <path d="M21 12.8A9 9 0 0 1 11.2 3 9 9 0 1 0 21 12.8Z" />
                  )}
                </svg>

                <div style={{ flex: 1 }}>
                  <strong>{item.label}</strong>

                  <p style={{ fontSize: "12px" }}>
                    {item.description}
                  </p>
                </div>

                {settings.theme === item.value && (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 12l3 3 5-6" />
                  </svg>
                )}

              </div>

            </button>
          ))}

        </div>

      </section>

      {/* CULOAREA PRINCIPALA */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Culoarea aplicației</h2>

        <p style={{ margin: "8px 0 24px" }}>
          Alege culoarea care te reprezintă.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(85px, 1fr))",
            gap: "12px",
          }}
        >

          {colors.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={settings.color === item.value}
              onClick={() =>
                updateSetting("color", item.value)
              }
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "12px",
                padding: "16px 8px",
                borderRadius: "14px",
                border:
                  settings.color === item.value
                    ? "2px solid var(--accent)"
                    : "2px solid var(--line)",
                background: "var(--surface)",
                color: "var(--ink)",
                cursor: "pointer",
              }}
            >

              <span
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: item.color,
                  display: "grid",
                  placeItems: "center",
                  color: "#ffffff",
                }}
              >

                {settings.color === item.value && (
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12l4 4L19 6" />
                  </svg>
                )}

              </span>

              <span>{item.label}</span>

            </button>
          ))}

        </div>

        <div
          style={{
            background: selectedColor.color,
            color: "#ffffff",
            borderRadius: "12px",
            padding: "16px",
            textAlign: "center",
            marginTop: "24px",
            fontWeight: "600",
          }}
        >
          Previzualizare: {selectedColor.label}
        </div>

      </section>

      {/* PREFERINTE PERSONALE */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Preferințe personale</h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginTop: "24px",
          }}
        >

          <div>
            <h3>Mesaj de întâmpinare</h3>

            <p style={{ marginTop: "6px" }}>
              Afișează mesajul de salut pe Dashboard.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Mesaj de întâmpinare"
            aria-checked={settings.showGreeting}
            onClick={() =>
              updateSetting(
                "showGreeting",
                !settings.showGreeting
              )
            }
            style={{
              width: "48px",
              height: "28px",
              padding: "3px",
              border: "none",
              borderRadius: "20px",
              background: settings.showGreeting
                ? "var(--accent)"
                : "#999eae",
              display: "flex",
              alignItems: "center",
              justifyContent: settings.showGreeting
                ? "flex-end"
                : "flex-start",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >

            <span
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                background: "#ffffff",
              }}
            />

          </button>

        </div>

        {settings.showGreeting && (
          <div
            style={{
              background: "var(--bg)",
              border: "1px solid var(--line)",
              borderRadius: "14px",
              padding: "20px",
              marginTop: "24px",
            }}
          >

            <h3 style={{ color: "var(--accent)" }}>
              Bună, {profile?.name}!
            </h3>

            <p style={{ marginTop: "8px" }}>
              Organizează-ți ziua în ritmul tău.
            </p>

          </div>
        )}

      </section>

      {/* RESTABILIREA SETARILOR */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Setări implicite</h2>

        <p style={{ margin: "8px 0 20px" }}>
          Poți reveni oricând la aspectul inițial
          al aplicației.
        </p>

        <button
          type="button"
          className="secondary"
          onClick={() => {
            if (
              window.confirm(
                "Dorești să restabilești setările implicite?"
              )
            ) {
              setSettings({ ...defaultSettings });
            }
          }}
        >

          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-7L3 8M3 3v5h5" />
          </svg>

          Restabilește setările

        </button>

      </section>

      {/* CONFIRMAREA SALVARII */}

      <div
        role="status"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          marginTop: "24px",
          color: saveError ? "#e98da2" : "var(--muted)",
          fontSize: "13px",
        }}
      >

        {!saveError && (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#65bd98"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12l3 3 5-6" />
          </svg>
        )}

        {saveError
          ? "Preferințele nu au putut fi salvate."
          : "Preferințele tale sunt salvate automat."}

      </div>

    </div>
  );
}

export default Settings;