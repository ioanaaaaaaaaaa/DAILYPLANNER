import { useState } from "react";
import { getActiveProfile, updateProfile } from "../utils/profiles";
import Avatar, {
  avatarOptions,
  getAvatarId,
} from "../components/Avatar";
import "../App.css";

function Profile() {
  const [profile, setProfile] = useState(getActiveProfile);

  const [name, setName] = useState(
    profile?.name || ""
  );

  const [selectedAvatar, setSelectedAvatar] = useState(
    getAvatarId(profile)
  );

  const [saved, setSaved] = useState(false);

  function handleSave(event) {
    event.preventDefault();

    if (!name.trim() || !profile) return;

    const updatedProfiles = updateProfile(profile.id, {
      name: name.trim(),
      avatar: selectedAvatar,
    });

    const updatedProfile = updatedProfiles.find(
      (item) => item.id === profile.id
    );

    setProfile(updatedProfile);
    setName(updatedProfile.name);
    setSaved(true);

    window.dispatchEvent(
      new Event("profileChanged")
    );
  }

  function resetChanges() {
    setName(profile.name);
    setSelectedAvatar(getAvatarId(profile));
    setSaved(false);
  }

  if (!profile) {
    return (
      <section className="panel empty">
        <h2>Nu există un profil selectat.</h2>
        <p>Alege un profil pentru a continua.</p>
      </section>
    );
  }

  return (
    <div className="editor">

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            SPAȚIUL TĂU PERSONAL
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Profilul meu
          </h1>

          <p>
            Personalizează-ți experiența Daily Planner.
          </p>
        </div>
      </section>

      <section className="panel">

        {/* PREVIZUALIZAREA PROFILULUI */}

        <div
          className="profile-preview"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            padding: "24px 0",
            marginBottom: "24px",
            borderBottom: "1px solid var(--line)",
          }}
        >

          <Avatar
            profile={profile}
            avatar={selectedAvatar}
            size={112}
          />

          <h2>{name.trim() || profile.name}</h2>

          <p>Profil personal</p>

        </div>

        <form onSubmit={handleSave}>

          {/* MODIFICAREA NUMELUI */}

          <label htmlFor="profile-name">
            Numele tău

            <input
              id="profile-name"
              type="text"
              placeholder="Introdu numele tău"
              value={name}
              maxLength={40}
              required
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
            />
          </label>

          {/* SELECTAREA AVATARULUI */}

          <div style={{ marginTop: "12px" }}>

            <h3>Alege avatarul preferat</h3>

            <p style={{ margin: "8px 0 20px" }}>
              Selectează ilustrația care te reprezintă.
            </p>

            <div
              className="avatar-options"
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(95px, 1fr))",
                gap: "12px",
              }}
            >

              {avatarOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.name}
                  aria-pressed={
                    selectedAvatar === item.id
                  }
                  onClick={() => {
                    setSelectedAvatar(item.id);
                    setSaved(false);
                  }}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "14px 8px",
                    borderRadius: "16px",
                    border:
                      selectedAvatar === item.id
                        ? "2px solid var(--accent)"
                        : "2px solid var(--line)",
                    background:
                      selectedAvatar === item.id
                        ? "var(--bg)"
                        : "var(--surface)",
                    color: "var(--ink)",
                    cursor: "pointer",
                  }}
                >

                  <Avatar
                    avatar={item.id}
                    size={64}
                  />

                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "500",
                    }}
                  >
                    {item.name}
                  </span>

                  <span
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      border: "1px solid var(--line)",
                      background:
                        selectedAvatar === item.id
                          ? "var(--accent)"
                          : "transparent",
                      display: "grid",
                      placeItems: "center",
                      color: "#ffffff",
                    }}
                  >
                    {selectedAvatar === item.id && (
                      <svg
                        width="14"
                        height="14"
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

                </button>
              ))}

            </div>

          </div>

          {/* MESAJ DE CONFIRMARE */}

          {saved && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "14px",
                borderRadius: "12px",
                background: "#65bd9818",
                color: "var(--ink)",
                border: "1px solid #65bd98",
              }}
            >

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

              Profilul tău a fost actualizat cu succes!

            </div>
          )}

          {/* BUTOANE */}

          <div
            className="actions"
            style={{
              borderTop: "1px solid var(--line)",
              marginTop: "20px",
              paddingTop: "20px",
            }}
          >

            <button
              type="button"
              className="secondary"
              onClick={resetChanges}
            >
              Anulează
            </button>

            <button
              type="submit"
              className="primary"
              disabled={!name.trim()}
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

      {/* INFORMATII DESPRE PROFIL */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >

          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "var(--bg)",
              color: "var(--accent)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >

            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect
                x="5"
                y="10"
                width="14"
                height="11"
                rx="2"
              />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="M12 14v3" />
            </svg>

          </div>

          <div>
            <h3>Spațiul tău personal</h3>

            <p style={{ marginTop: "6px" }}>
              Activitățile, preferințele și statisticile
              tale sunt salvate separat de celelalte
              profiluri, în acest browser.
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Profile;