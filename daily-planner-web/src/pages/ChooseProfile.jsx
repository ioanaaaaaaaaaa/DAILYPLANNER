import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getProfiles,
  setActiveProfileId,
  getActiveProfile,
} from "../utils/profiles";

import Avatar from "../components/Avatar";

import "../App.css";

function ChooseProfile() {
  const [profiles] = useState(getProfiles);

  const navigate = useNavigate();

  const activeProfile = getActiveProfile();

  function selectProfile(profile) {
    setActiveProfileId(profile.id);

    window.dispatchEvent(
      new Event("profileChanged")
    );

    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="chooser">

      {/* LOGO */}

      <div className="brand">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="5"
            width="18"
            height="16"
            rx="3"
          />

          <path d="M7 3v4M17 3v4M3 10h18" />
          <path d="m8 15 3 3 5-5" />
        </svg>

        Daily Planner
      </div>

      {/* TITLUL PAGINII */}

      <span className="eyebrow">
        SPAȚIUL TĂU PERSONAL
      </span>

      <h1>Cine planifică astăzi?</h1>

      <p>
        Alege profilul tău și organizează-ți ziua
        în propriul ritm.
      </p>

      {/* LISTA PROFILURILOR */}

      <div className="profile-grid">

        {profiles.map((profile) => {
          const isActive =
            activeProfile?.id === profile.id;

          return (
            <button
              type="button"
              key={profile.id}
              className="profile-tile"
              onClick={() => selectProfile(profile)}
              style={{
                position: "relative",
                border: isActive
                  ? "2px solid var(--accent)"
                  : "2px solid var(--line)",
              }}
            >

              {/* PROFIL ACTIV */}

              {isActive && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "5px 10px",
                    borderRadius: "20px",
                    background: "var(--bg)",
                    color: "var(--accent)",
                    fontSize: "11px",
                    fontWeight: "600",
                  }}
                >
                  <span
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "50%",
                      background: "var(--accent)",
                    }}
                  />

                  Profil activ
                </span>
              )}

              {/* AVATAR PERSONALIZAT */}

              <Avatar
                profile={profile}
                size={88}
              />

              {/* NUMELE PROFILULUI */}

              <strong>{profile.name}</strong>

              <span>
                Planificator personal
              </span>

              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  color: "var(--accent)",
                  fontWeight: "500",
                }}
              >

                {isActive
                  ? "Continuă planificarea"
                  : "Accesează profilul"}

                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14m-7-7 7 7-7 7" />
                </svg>

              </span>

            </button>
          );
        })}

      </div>

      {/* INTOARCERE LA PROFILUL ACTUAL */}

      {activeProfile && (
        <button
          type="button"
          className="secondary"
          onClick={() => navigate("/dashboard")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
          }}
        >

          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>

          Înapoi la profilul actual

        </button>
      )}

      {/* SUBSOL */}

      <p style={{ marginTop: "24px" }}>
        O zi organizată începe cu un plan bun.
      </p>

      <small>Daily Planner · 2026</small>

    </div>
  );
}

export default ChooseProfile;