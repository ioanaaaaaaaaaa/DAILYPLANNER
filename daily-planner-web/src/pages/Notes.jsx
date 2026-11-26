import { useEffect, useState } from "react";
import { getActiveProfile } from "../utils/profiles";
import "../App.css";

const colors = [
  { id: "lavender", name: "Lavandă", value: "#e9e0fa" },
  { id: "pink", name: "Roz", value: "#f8e1e9" },
  { id: "green", name: "Mentă", value: "#dcefe5" },
  { id: "yellow", name: "Vanilie", value: "#f8edcf" },
  { id: "blue", name: "Albastru", value: "#dceafa" },
  { id: "peach", name: "Piersică", value: "#fae2d5" },
];

function loadNotes(key) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(
    "ro-RO",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function Icon({ name, size = 22 }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    check: "M5 12l4 4L19 6",
    note: "M4 3h16v12l-6 6H4zM14 21v-6h6",
    pin: "M16 3l5 5-4 2-2 6-3 1-5-5 1-3 6-2zM9 15l-6 6",
    edit: "M12 20h9M16 4l4 4M4 16L16 4a2.8 2.8 0 0 1 4 4L8 20H4z",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
    search: "M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    close: "M6 6l12 12M18 6L6 18",
    copy: "M8 8h13v13H8zM16 8V3H3v13h5",
    sparkles: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    file: "M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h8",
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

function Notes() {
  const profile = getActiveProfile();

  const storageKey =
    `daily-planner-notes-${profile?.id}`;

  const [notes, setNotes] = useState(
    () => loadNotes(storageKey)
  );

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState(colors[0].id);
  const [pinned, setPinned] = useState(false);

  const [notice, setNotice] = useState("");
  const [saveError, setSaveError] = useState(false);

  // Salvarea notițelor pentru profilul activ.

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(notes)
      );

      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [notes, storageKey]);

  useEffect(() => {
    if (!notice) return;

    const timeout = setTimeout(() => {
      setNotice("");
    }, 3500);

    return () => clearTimeout(timeout);
  }, [notice]);

  // Statistici.

  const pinnedCount = notes.filter(
    (note) => note.pinned
  ).length;

  const totalCharacters = notes.reduce(
    (total, note) =>
      total + (note.content || "").length,
    0
  );

  // Căutare și sortare.

  const filteredNotes = notes
    .filter((note) => {
      const text = normalizeText(
        `${note.title} ${note.content}`
      );

      return text.includes(
        normalizeText(search.trim())
      );
    })
    .sort((a, b) => {
      if (sort === "oldest") {
        return a.updatedAt - b.updatedAt;
      }

      if (sort === "alphabetical") {
        return a.title.localeCompare(
          b.title,
          "ro"
        );
      }

      return b.updatedAt - a.updatedAt;
    });

  const pinnedNotes = filteredNotes.filter(
    (note) => note.pinned
  );

  const otherNotes = filteredNotes.filter(
    (note) => !note.pinned
  );

  // Crearea unei notițe.

  function openNewNote() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setColor(colors[0].id);
    setPinned(false);
    setShowForm(true);
  }

  // Editarea unei notițe.

  function editNote(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setColor(note.color);
    setPinned(note.pinned);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setTitle("");
    setContent("");
    setPinned(false);
  }

  // Salvarea formularului.

  function saveNote(event) {
    event.preventDefault();

    if (!title.trim() && !content.trim()) {
      return;
    }

    const timestamp = Date.now();

    if (editingId !== null) {
      setNotes((previous) =>
        previous.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title.trim() || "Fără titlu",
                content: content.trim(),
                color,
                pinned,
                updatedAt: timestamp,
              }
            : note
        )
      );

      setNotice("Notița a fost actualizată.");
    } else {
      const newNote = {
        id: timestamp,
        title: title.trim() || "Fără titlu",
        content: content.trim(),
        color,
        pinned,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      setNotes((previous) => [
        newNote,
        ...previous,
      ]);

      setNotice("Notița a fost creată.");
    }

    closeForm();
  }

  // Fixarea notițelor importante.

  function togglePin(id) {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              pinned: !note.pinned,
            }
          : note
      )
    );
  }

  // Ștergerea unei notițe.

  function deleteNote(id) {
    const confirmed = window.confirm(
      "Sigur vrei să ștergi această notiță?"
    );

    if (!confirmed) return;

    setNotes((previous) =>
      previous.filter((note) => note.id !== id)
    );

    if (editingId === id) {
      closeForm();
    }

    setNotice("Notița a fost ștearsă.");
  }

  // Copierea conținutului.

  async function copyNote(note) {
    try {
      await navigator.clipboard.writeText(
        `${note.title}\n\n${note.content}`
      );

      setNotice("Notița a fost copiată.");
    } catch {
      setNotice("Notița nu a putut fi copiată.");
    }
  }

  // Designul unui bilețel.

  function renderNote(note) {
    const background =
      colors.find(
        (item) => item.id === note.color
      )?.value || colors[0].value;

    const iconStyle = {
      background: "transparent",
      border: "none",
      color: "#665b73",
      cursor: "pointer",
      padding: "6px",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "8px",
    };

    return (
      <article
        key={note.id}
        style={{
          background,
          color: "#393246",
          borderRadius: "18px",
          padding: "22px",
          minHeight: "220px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          boxShadow: "0 5px 15px #00000008",
          border: "1px solid #00000008",
          minWidth: 0,
        }}
      >

        {/* TITLUL NOTITEI */}

        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
          }}
        >
          <h3
            style={{
              flex: 1,
              fontSize: "18px",
              color: "#393246",
              overflowWrap: "anywhere",
            }}
          >
            {note.title}
          </h3>

          <button
            type="button"
            aria-pressed={note.pinned}
            aria-label={
              note.pinned
                ? "Desprinde notița"
                : "Fixează notița"
            }
            title={
              note.pinned
                ? "Desprinde notița"
                : "Fixează notița"
            }
            onClick={() => togglePin(note.id)}
            style={{
              ...iconStyle,
              background: note.pinned
                ? "#00000012"
                : "transparent",
              color: note.pinned
                ? "#8055b8"
                : "#665b73",
            }}
          >
            <Icon name="pin" size={20} />
          </button>
        </div>

        {/* CONTINUTUL NOTITEI */}

        <p
          style={{
            flex: 1,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            lineHeight: "1.8",
            fontSize: "14px",
            color: "#51485e",
          }}
        >
          {note.content || "Notiță fără conținut."}
        </p>

        {/* ACTIUNILE NOTITEI */}

        <div
          style={{
            borderTop: "1px solid #00000015",
            paddingTop: "12px",
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >

          <span
            style={{
              flex: 1,
              fontSize: "11px",
              color: "#756b80",
            }}
          >
            {formatDate(note.updatedAt)}
          </span>

          <button
            type="button"
            title="Copiază"
            aria-label={`Copiază ${note.title}`}
            onClick={() => copyNote(note)}
            style={iconStyle}
          >
            <Icon name="copy" size={18} />
          </button>

          <button
            type="button"
            title="Editează"
            aria-label={`Editează ${note.title}`}
            onClick={() => editNote(note)}
            style={iconStyle}
          >
            <Icon name="edit" size={18} />
          </button>

          <button
            type="button"
            title="Șterge"
            aria-label={`Șterge ${note.title}`}
            onClick={() => deleteNote(note.id)}
            style={{
              ...iconStyle,
              color: "#b84c60",
            }}
          >
            <Icon name="trash" size={18} />
          </button>

        </div>

      </article>
    );
  }

  const notesGrid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
    gap: "18px",
    marginTop: "18px",
  };

  return (
    <div>

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            SPAȚIUL TĂU CREATIV
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Notițele mele
          </h1>

          <p>
            Un loc pentru ideile, gândurile
            și planurile tale.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={openNewNote}
        >
          <Icon name="plus" size={20} />
          Notiță nouă
        </button>
      </section>

      {notice && (
        <div
          role="status"
          className="panel"
          style={{
            marginBottom: "20px",
            color: "var(--accent)",
            fontWeight: "600",
          }}
        >
          {notice}
        </div>
      )}

      {saveError && (
        <p role="alert">
          Notițele nu au putut fi salvate.
        </p>
      )}

      {/* STATISTICI */}

      <div
        className="metrics"
        style={{ marginBottom: "24px" }}
      >
        {[
          {
            label: "Total notițe",
            value: notes.length,
            icon: "note",
            color: "var(--accent)",
          },
          {
            label: "Notițe fixate",
            value: pinnedCount,
            icon: "pin",
            color: "#c96d94",
          },
          {
            label: "Alte notițe",
            value: notes.length - pinnedCount,
            icon: "file",
            color: "#65b49a",
          },
          {
            label: "Caractere scrise",
            value: totalCharacters,
            icon: "edit",
            color: "#d9a34e",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="panel metric"
          >
            <span style={{ color: item.color }}>
              <Icon name={item.icon} size={26} />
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

      {/* FORMULARUL NOTITEI */}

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
              marginBottom: "20px",
            }}
          >
            <h2>
              {editingId !== null
                ? "Editează notița"
                : "O idee nouă"}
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

          <form onSubmit={saveNote}>

            <label>
              Titlul notiței

              <input
                type="text"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder="Ex: Idei pentru proiect"
                maxLength={100}
                autoFocus
              />
            </label>

            <label>
              Conținutul notiței

              <textarea
                value={content}
                onChange={(event) =>
                  setContent(event.target.value)
                }
                placeholder="Scrie aici gândurile tale..."
                rows={7}
                maxLength={5000}
              />
            </label>

            <p
              style={{
                textAlign: "right",
                fontSize: "12px",
                color: "var(--muted)",
              }}
            >
              {content.length} / 5000 caractere
            </p>

            {/* SELECTAREA CULORII */}

            <div style={{ marginTop: "24px" }}>
              <strong>Culoarea notiței</strong>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px",
                  marginTop: "14px",
                }}
              >
                {colors.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.name}
                    aria-label={item.name}
                    aria-pressed={color === item.id}
                    onClick={() => setColor(item.id)}
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: item.value,
                      border:
                        color === item.id
                          ? "3px solid var(--accent)"
                          : "1px solid var(--line)",
                      color: "#393246",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {color === item.id && (
                      <Icon name="check" size={20} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* FIXAREA NOTITEI */}

            <button
              type="button"
              className="secondary"
              aria-pressed={pinned}
              onClick={() =>
                setPinned((previous) => !previous)
              }
              style={{
                marginTop: "24px",
                color: pinned
                  ? "var(--accent)"
                  : "var(--muted)",
                borderColor: pinned
                  ? "var(--accent)"
                  : "var(--line)",
              }}
            >
              <Icon name="pin" size={18} />

              {pinned
                ? "Notiță importantă"
                : "Fixează această notiță"}

              {pinned && <Icon name="check" size={16} />}
            </button>

            {/* PREVIZUALIZARE */}

            <div style={{ marginTop: "24px" }}>

              <p
                style={{
                  fontSize: "13px",
                  marginBottom: "10px",
                  color: "var(--muted)",
                }}
              >
                Previzualizare
              </p>

              <div
                style={{
                  padding: "20px",
                  borderRadius: "14px",
                  background:
                    colors.find(
                      (item) => item.id === color
                    )?.value || colors[0].value,
                  color: "#393246",
                  overflowWrap: "anywhere",
                }}
              >
                <h3 style={{ color: "#393246" }}>
                  {title || "Titlul notiței"}
                </h3>

                <p
                  style={{
                    marginTop: "12px",
                    whiteSpace: "pre-wrap",
                    lineHeight: "1.7",
                    color: "#51485e",
                  }}
                >
                  {content || "Gândurile tale apar aici..."}
                </p>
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
                disabled={
                  !title.trim() && !content.trim()
                }
              >
                <Icon name="check" size={18} />

                {editingId !== null
                  ? "Salvează modificările"
                  : "Creează notița"}
              </button>

            </div>

          </form>

        </section>
      )}

      {/* CAUTARE SI SORTARE */}

      <section
        className="panel"
        style={{ marginBottom: "24px" }}
      >

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
            gap: "16px",
          }}
        >

          <label>
            Caută în notițe

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Caută după titlu sau conținut..."
            />
          </label>

          <label>
            Sortează după

            <select
              value={sort}
              onChange={(event) =>
                setSort(event.target.value)
              }
            >
              <option value="recent">
                Cele mai recente
              </option>

              <option value="oldest">
                Cele mai vechi
              </option>

              <option value="alphabetical">
                Ordine alfabetică
              </option>
            </select>
          </label>

        </div>

        <p
          style={{
            marginTop: "14px",
            fontSize: "13px",
            color: "var(--muted)",
          }}
        >
          {filteredNotes.length} din {notes.length} notițe
        </p>

      </section>

      {/* PAGINA GOALA */}

      {notes.length === 0 ? (

        <section
          className="panel empty"
          style={{
            padding: "45px 20px",
            textAlign: "center",
          }}
        >
          <span style={{ color: "var(--accent)" }}>
            <Icon name="note" size={52} />
          </span>

          <h2 style={{ marginTop: "18px" }}>
            O pagină pentru ideile tale
          </h2>

          <p style={{ marginTop: "10px" }}>
            Nu ai încă nicio notiță.
            Creează prima ta notiță personală.
          </p>

        </section>

      ) : filteredNotes.length === 0 ? (

        <section
          className="panel empty"
          style={{
            textAlign: "center",
            padding: "35px 20px",
          }}
        >
          <span style={{ color: "var(--accent)" }}>
            <Icon name="search" size={42} />
          </span>

          <h3 style={{ marginTop: "14px" }}>
            Nicio notiță găsită
          </h3>

          <p style={{ marginTop: "8px" }}>
            Încearcă un alt cuvânt de căutare.
          </p>

          <button
            type="button"
            className="secondary"
            onClick={() => setSearch("")}
            style={{ marginTop: "18px" }}
          >
            Șterge căutarea
          </button>
        </section>

      ) : (

        <>

          {/* NOTITE IMPORTANTE */}

          {pinnedNotes.length > 0 && (
            <section style={{ marginBottom: "30px" }}>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  color: "var(--accent)",
                }}
              >
                <Icon name="pin" size={22} />

                <h2 style={{ color: "var(--ink)" }}>
                  Notițe importante
                </h2>

                <span>({pinnedNotes.length})</span>
              </div>

              <div style={notesGrid}>
                {pinnedNotes.map(renderNote)}
              </div>

            </section>
          )}

          {/* CELELALTE NOTITE */}

          {otherNotes.length > 0 && (
            <section>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  color: "var(--accent)",
                }}
              >
                <Icon name="note" size={22} />

                <h2 style={{ color: "var(--ink)" }}>
                  Celelalte notițe
                </h2>

                <span>({otherNotes.length})</span>
              </div>

              <div style={notesGrid}>
                {otherNotes.map(renderNote)}
              </div>

            </section>
          )}

        </>

      )}

      {/* MESAJ CREATIV */}

      <section
        className="panel"
        style={{
          marginTop: "30px",
          borderLeft: "4px solid var(--accent)",
        }}
      >
        <span style={{ color: "var(--accent)" }}>
          <Icon name="sparkles" size={28} />
        </span>

        <h3 style={{ marginTop: "12px" }}>
          Lasă-ți ideile să prindă contur, {profile?.name}!
        </h3>

        <p
          style={{
            marginTop: "10px",
            lineHeight: "1.7",
            fontStyle: "italic",
          }}
        >
          Orice idee importantă începe cu un gând.
          Păstrează aici lucrurile care contează
          pentru tine.
        </p>

      </section>

    </div>
  );
}

export default Notes;