import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import AddActivity from "./pages/AddActivity";
import EditActivity from "./pages/EditActivity";
import SearchFilter from "./pages/SearchFilter";
import Statistics from "./pages/Statistics";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import About from "./pages/About";
import ChooseProfile from "./pages/ChooseProfile";

// PAGINILE NOI

import Calendar from "./pages/Calendar";
import Focus from "./pages/Focus";
import Habits from "./pages/Habits";
import Notes from "./pages/Notes";

import Avatar from "./components/Avatar";

import { getActiveProfile } from "./utils/profiles";

import "./App.css";

// ICONITELE APLICATIEI

function Icon({ name, size = 20 }) {
  const paths = {
    home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",

    plus: "M12 5v14M5 12h14",

    search: "M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0",

    chart: "M4 19V5M4 19h17M9 15v-4M14 15V7M19 15v-6",

    user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2",

    back: "M19 12H5m7-7-7 7 7 7",

    calendar: "M4 5h16v16H4zM8 3v4M16 3v4M4 10h16M8 14h2M14 14h2M8 17h2",

    chevron: "M6 9l6 6 6-6",

    settings: "M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6",

    info: "M12 11v6M12 7h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",

    switch: "M4 7h16l-4-4M20 17H4l4 4",

    timer: "M9 2h6M12 2v3M19 5l2 2M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 9v5l3 2",

    habits: "M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2",

    notes: "M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h5",

    heart: "M20 5a5 5 0 0 0-8 2 5 5 0 0 0-8-2c-5 5 2 11 8 16 6-5 13-11 8-16z",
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
      <path d={paths[name] || paths.user} />
    </svg>
  );
}

// APLICAREA TEMEI PROFILULUI

function applyTheme(profile) {
  let settings = {};

  try {
    const saved = localStorage.getItem(
      `daily-planner-settings-${profile?.id}`
    );

    const oldSettings =
      profile?.id === "emma"
        ? localStorage.getItem("daily-planner-settings")
        : null;

    settings = JSON.parse(
      saved || oldSettings || "{}"
    ) || {};
  } catch {
    settings = {};
  }

  const colors = {
    blue: "#527fc5",
    purple: "#8055b8",
    pink: "#c96d94",
    green: "#438d73",
  };

  document.documentElement.dataset.theme =
    settings.theme === "dark" ? "dark" : "light";

  document.documentElement.style.setProperty(
    "--accent",
    colors[settings.color] || colors.purple
  );
}

// REDIRECTIONAREA INITIALA

function HomeRedirect() {
  const profile = getActiveProfile();

  return (
    <Navigate
      to={profile ? "/dashboard" : "/choose-profile"}
      replace
    />
  );
}

// CATEGORIILE MENIULUI LATERAL

const navigationGroups = [
  {
    title: "ORGANIZARE",
    items: [
      {
        to: "/dashboard",
        label: "Dashboard",
        icon: "home",
      },
      {
        to: "/calendar",
        label: "Calendar",
        icon: "calendar",
      },
      {
        to: "/search",
        label: "Căutare și filtrare",
        icon: "search",
      },
      {
        to: "/statistics",
        label: "Statistici",
        icon: "chart",
      },
    ],
  },
  {
    title: "PRODUCTIVITATE",
    items: [
      {
        to: "/focus",
        label: "Focus Mode",
        icon: "timer",
      },
      {
        to: "/habits",
        label: "Obiceiuri zilnice",
        icon: "habits",
      },
      {
        to: "/notes",
        label: "Notițe personale",
        icon: "notes",
      },
    ],
  },
  {
    title: "CONTUL MEU",
    items: [
      {
        to: "/profile",
        label: "Profilul meu",
        icon: "user",
      },
      {
        to: "/settings",
        label: "Setări",
        icon: "settings",
      },
      {
        to: "/about",
        label: "Despre aplicație",
        icon: "info",
      },
    ],
  },
];

// STRUCTURA PRINCIPALA A APLICATIEI

function AppLayout() {
  const location = useLocation();

  const [profile, setProfile] =
    useState(getActiveProfile);

  const [menuOpen, setMenuOpen] =
    useState(false);

  // INCHIDEREA MENIULUI LA SCHIMBAREA PAGINII

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // SINCRONIZAREA PROFILULUI

  useEffect(() => {
    function refreshProfile() {
      setProfile(getActiveProfile());
    }

    refreshProfile();

    window.addEventListener(
      "profileChanged",
      refreshProfile
    );

    return () => {
      window.removeEventListener(
        "profileChanged",
        refreshProfile
      );
    };
  }, []);

  // SINCRONIZAREA TEMEI

  useEffect(() => {
    function refreshTheme() {
      applyTheme(getActiveProfile());
    }

    refreshTheme();

    window.addEventListener(
      "settingsChanged",
      refreshTheme
    );

    return () => {
      window.removeEventListener(
        "settingsChanged",
        refreshTheme
      );
    };
  }, [location.pathname, profile?.id]);

  if (!profile) {
    return (
      <Navigate
        to="/choose-profile"
        replace
      />
    );
  }

  const isDashboard =
    location.pathname === "/dashboard";

  return (
    <div className="layout">

      {/* MENIUL LATERAL */}

      <aside
        style={{
          overflowY: "auto",
        }}
      >

        {/* LOGO-UL APLICATIEI */}

        <Link
          to="/dashboard"
          className="brand"
        >
          <Icon name="calendar" size={28} />
          Daily Planner
        </Link>

        {/* CATEGORIILE MENIULUI */}

        {navigationGroups.map((group, index) => (
          <div
            key={group.title}
            style={{
              marginTop: index === 0 ? "0" : "18px",
              paddingTop: index === 0 ? "0" : "16px",
              borderTop:
                index === 0
                  ? "none"
                  : "1px solid var(--line)",
            }}
          >

            <span className="eyebrow">
              {group.title}
            </span>

            <nav
              aria-label={group.title}
              style={{ marginTop: "10px" }}
            >

              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}

            </nav>

          </div>
        ))}

        {/* SUBSOLUL MENIULUI */}

        <div className="aside-foot">

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--accent)",
            }}
          >
            <Icon name="heart" size={17} />
            <strong>Daily Planner 2.0</strong>
          </div>

          <p style={{ marginTop: "8px" }}>
            Organizează-ți ziua în ritmul tău.
          </p>

        </div>

      </aside>

      {/* CONTINUTUL PRINCIPAL */}

      <main>

        {/* ANTETUL APLICATIEI */}

        <header>
          <div>
            <span className="eyebrow">
              PLANIFICATOR PERSONAL
            </span>
          </div>

          <div className="profile-menu">

            <button
              type="button"
              className="profile-trigger"
              aria-expanded={menuOpen}
              onClick={() =>
                setMenuOpen((previous) => !previous)
              }
            >

              <Avatar
                profile={profile}
                size={42}
              />

              <span>{profile.name}</span>

              <Icon
                name="chevron"
                size={16}
              />

            </button>

            {/* MENIUL PROFILULUI */}

            {menuOpen && (
              <div className="dropdown">

                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="user" size={18} />
                  Profilul meu
                </Link>

                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="settings" size={18} />
                  Setări
                </Link>

                <Link
                  to="/about"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="info" size={18} />
                  Despre aplicație
                </Link>

                <Link
                  to="/choose-profile"
                  onClick={() => setMenuOpen(false)}
                  style={{
                    borderTop: "1px solid var(--line)",
                    marginTop: "6px",
                    paddingTop: "12px",
                  }}
                >
                  <Icon name="switch" size={18} />
                  Schimbă profilul
                </Link>

              </div>
            )}

          </div>
        </header>

        {/* BUTONUL DE INTOARCERE */}

        {!isDashboard && (
          <Link
            to="/dashboard"
            className="back"
          >
            <Icon name="back" size={18} />
            Înapoi la Dashboard
          </Link>
        )}

        {/* PAGINA ACTIVA */}

        <Outlet key={profile.id} />

      </main>
    </div>
  );
}

// RUTELE APLICATIEI

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<HomeRedirect />}
        />

        <Route
          path="/choose-profile"
          element={<ChooseProfile />}
        />

        <Route element={<AppLayout />}>

          {/* DASHBOARD */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* ACTIVITATI */}

          <Route
            path="/add-activity"
            element={<AddActivity />}
          />

          <Route
            path="/edit-activity/:id"
            element={<EditActivity />}
          />

          {/* CALENDAR */}

          <Route
            path="/calendar"
            element={<Calendar />}
          />

          {/* CAUTARE SI FILTRARE */}

          <Route
            path="/search"
            element={<SearchFilter />}
          />

          {/* STATISTICI */}

          <Route
            path="/statistics"
            element={<Statistics />}
          />

          {/* FOCUS MODE */}

          <Route
            path="/focus"
            element={<Focus />}
          />

          {/* OBICEIURI ZILNICE */}

          <Route
            path="/habits"
            element={<Habits />}
          />

          {/* NOTITE PERSONALE */}

          <Route
            path="/notes"
            element={<Notes />}
          />

          {/* PROFIL */}

          <Route
            path="/profile"
            element={<Profile />}
          />

          {/* SETARI */}

          <Route
            path="/settings"
            element={<Settings />}
          />

          {/* DESPRE APLICATIE */}

          <Route
            path="/about"
            element={<About />}
          />

        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;