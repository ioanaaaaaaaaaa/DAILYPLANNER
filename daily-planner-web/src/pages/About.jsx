import "../App.css";

function Icon({ name, size = 24 }) {
  const paths = {
    calendar:
      "M4 5h16v16H4zM8 3v4M16 3v4M4 10h16",
    tasks:
      "M9 6h11M9 12h11M9 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2",
    priority:
      "M12 3v18M5 10l7-7 7 7",
    check:
      "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12l3 3 7-7",
    search:
      "M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    chart:
      "M4 19V5M4 19h17M9 15v-4M14 15V7M19 15v-6",
    users:
      "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2",
    moon:
      "M21 12.8A9 9 0 0 1 11.2 3 9 9 0 1 0 21 12.8Z",
    database:
      "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
    code:
      "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",
    heart:
      "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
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
      <path d={paths[name] || paths.calendar} />
    </svg>
  );
}

const features = [
  {
    icon: "tasks",
    title: "Gestionarea activităților",
    description:
      "Adaugă, editează și șterge activități, completând titlul, descrierea, data și ora.",
  },
  {
    icon: "priority",
    title: "Organizarea priorităților",
    description:
      "Stabilește nivelul de importanță al fiecărei activități: scăzută, medie sau ridicată.",
  },
  {
    icon: "check",
    title: "Monitorizarea activităților",
    description:
      "Urmărește statusul activităților și gestionează sarcinile completate, restante sau anulate.",
  },
  {
    icon: "search",
    title: "Căutare și filtrare",
    description:
      "Găsește rapid activitățile după cuvinte-cheie, prioritate, status, dată sau oră.",
  },
  {
    icon: "chart",
    title: "Statistici și progres",
    description:
      "Vizualizează progresul zilnic și general prin indicatori și grafice.",
  },
  {
    icon: "users",
    title: "Profiluri individuale",
    description:
      "Utilizează unul dintre cele patru profiluri, cu activități și preferințe separate.",
  },
  {
    icon: "moon",
    title: "Personalizarea aspectului",
    description:
      "Alege tema luminoasă sau întunecată, culoarea principală și avatarul preferat.",
  },
  {
    icon: "database",
    title: "Salvarea locală a datelor",
    description:
      "Păstrează activitățile și preferințele în browser, inclusiv după reîmprospătarea paginii.",
  },
];

const technologies = [
  {
    name: "React",
    description: "Interfață și componente",
  },
  {
    name: "Vite",
    description: "Mediu de dezvoltare",
  },
  {
    name: "JavaScript",
    description: "Logica aplicației",
  },
  {
    name: "CSS",
    description: "Design și responsive layout",
  },
  {
    name: "React Router",
    description: "Navigare între pagini",
  },
  {
    name: "LocalStorage",
    description: "Stocarea locală a datelor",
  },
];

const team = [
  {
    name: "Carabelea Emma",
    initials: "CE",
    background: "#ded5f5",
    color: "#65469b",
  },
  {
    name: "Baiculescu Teodora",
    initials: "BT",
    background: "#d4eee4",
    color: "#34765d",
  },
  {
    name: "Ignea Ioana-Ștefania",
    initials: "II",
    background: "#f5d6e2",
    color: "#a44e76",
  },
  {
    name: "Drăgoi Denisa-Elena",
    initials: "DD",
    background: "#d5e6f5",
    color: "#426d9b",
  },
];

function About() {
  return (
    <div className="editor">

      {/* TITLUL PAGINII */}

      <section className="heading">
        <div>
          <span className="eyebrow">
            POVESTEA PROIECTULUI
          </span>

          <h1 style={{ marginTop: "12px" }}>
            Despre aplicație
          </h1>

          <p>
            Descoperă proiectul Daily Planner și echipa
            din spatele acestuia.
          </p>
        </div>
      </section>

      {/* PREZENTAREA APLICATIEI */}

      <section
        className="panel"
        style={{
          textAlign: "center",
          padding: "40px 24px",
        }}
      >

        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "24px",
            background: "var(--accent)",
            color: "#ffffff",
            display: "grid",
            placeItems: "center",
            margin: "0 auto 24px",
          }}
        >
          <Icon name="calendar" size={40} />
        </div>

        <h1 style={{ fontSize: "36px" }}>
          Daily Planner
        </h1>

        <span
          style={{
            display: "inline-block",
            marginTop: "12px",
            padding: "6px 14px",
            borderRadius: "20px",
            background: "var(--bg)",
            border: "1px solid var(--line)",
            color: "var(--accent)",
            fontSize: "13px",
            fontWeight: "600",
          }}
        >
          Versiunea 2.0
        </span>

        <p
          style={{
            maxWidth: "580px",
            margin: "24px auto 0",
            lineHeight: "1.8",
          }}
        >
          Daily Planner este o aplicație de organizare
          personală care te ajută să îți planifici
          activitățile zilnice, să îți stabilești
          prioritățile și să urmărești progresul,
          într-un spațiu digital modern și personalizat.
        </p>

        <p
          style={{
            marginTop: "24px",
            color: "var(--accent)",
            fontWeight: "600",
          }}
        >
          Organizează-ți ziua în ritmul tău.
        </p>

      </section>

      {/* SCOPUL PROIECTULUI */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Scopul proiectului</h2>

        <p
          style={{
            marginTop: "16px",
            lineHeight: "1.8",
          }}
        >
          Proiectul Daily Planner urmărește dezvoltarea
          unei aplicații web intuitive, care facilitează
          gestionarea timpului, organizarea sarcinilor
          și monitorizarea activităților personale.
        </p>

        <p
          style={{
            marginTop: "12px",
            lineHeight: "1.8",
          }}
        >
          Aplicația îmbină funcționalitatea cu un design
          modern, oferind utilizatorilor posibilitatea
          de a-și personaliza experiența și de a-și
          organiza activitățile într-un mod eficient.
        </p>

      </section>

      {/* FUNCTIONALITATI */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Ce poți face cu Daily Planner?</h2>

        <p style={{ margin: "8px 0 24px" }}>
          Instrumentele de care ai nevoie pentru
          o zi mai bine organizată.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "16px",
          }}
        >

          {features.map((feature) => (
            <div
              key={feature.title}
              style={{
                padding: "20px",
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "16px",
              }}
            >

              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: "var(--surface)",
                  color: "var(--accent)",
                  display: "grid",
                  placeItems: "center",
                  marginBottom: "16px",
                }}
              >
                <Icon name={feature.icon} />
              </div>

              <h3 style={{ fontSize: "16px" }}>
                {feature.title}
              </h3>

              <p
                style={{
                  fontSize: "14px",
                  lineHeight: "1.7",
                  marginTop: "10px",
                }}
              >
                {feature.description}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* TEHNOLOGII UTILIZATE */}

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
            <Icon name="code" size={28} />
          </span>

          <h2>Tehnologii utilizate</h2>
        </div>

        <p style={{ margin: "12px 0 24px" }}>
          Aplicația a fost dezvoltată folosind
          tehnologii web moderne.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "12px",
          }}
        >

          {technologies.map((technology) => (
            <div
              key={technology.name}
              style={{
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                padding: "18px",
              }}
            >

              <strong
                style={{ color: "var(--accent)" }}
              >
                {technology.name}
              </strong>

              <p
                style={{
                  marginTop: "8px",
                  fontSize: "13px",
                }}
              >
                {technology.description}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* ECHIPA PROIECTULUI */}

      <section
        className="panel"
        style={{ marginTop: "24px" }}
      >

        <h2>Echipa proiectului</h2>

        <p style={{ margin: "8px 0 24px" }}>
          Membrii echipei Daily Planner.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "16px",
          }}
        >

          {team.map((member) => (
            <div
              key={member.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "18px",
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "16px",
              }}
            >

              <div
                style={{
                  width: "54px",
                  height: "54px",
                  borderRadius: "50%",
                  background: member.background,
                  color: member.color,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: "700",
                  fontSize: "17px",
                  flexShrink: 0,
                }}
              >
                {member.initials}
              </div>

              <div>
                <strong>{member.name}</strong>

                <p
                  style={{
                    fontSize: "12px",
                    marginTop: "5px",
                  }}
                >
                  Membru al echipei
                </p>
              </div>

            </div>
          ))}

        </div>

      </section>

      {/* INFORMATII DESPRE STOCAREA DATELOR */}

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
            <Icon name="database" />
          </span>

          <h2>Despre datele tale</h2>
        </div>

        <p
          style={{
            marginTop: "16px",
            lineHeight: "1.8",
          }}
        >
          Activitățile, profilurile și preferințele
          sunt stocate local în browser, prin
          intermediul tehnologiei LocalStorage.
        </p>

        <p
          style={{
            marginTop: "12px",
            lineHeight: "1.8",
          }}
        >
          Profilurile permit organizarea separată
          a activităților, dar nu reprezintă conturi
          securizate prin parolă. Ștergerea datelor
          browserului poate duce la pierderea
          informațiilor salvate.
        </p>

      </section>

      {/* SUBSOLUL PAGINII */}

      <section
        className="panel"
        style={{
          marginTop: "24px",
          textAlign: "center",
          padding: "32px 20px",
        }}
      >

        <div
          style={{
            color: "var(--accent)",
            marginBottom: "16px",
          }}
        >
          <Icon name="heart" size={30} />
        </div>

        <h3>Proiect universitar SOPM</h3>

        <p style={{ marginTop: "12px" }}>
          Realizat în cadrul proiectului universitar
          SOPM.
        </p>

        <p
          style={{
            color: "var(--accent)",
            fontWeight: "600",
            marginTop: "20px",
          }}
        >
          Daily Planner – Organizează-ți ziua,
          pas cu pas.
        </p>

        <p
          style={{
            marginTop: "20px",
            fontSize: "12px",
          }}
        >
          © 2026 Daily Planner · Versiunea 2.0
        </p>

      </section>

    </div>
  );
}

export default About;