export const avatarOptions = [
  {
    id: "lavender",
    name: "Lavandă",
    background: "#ded5f5",
    hair: "#513b35",
    skin: "#f4c9ad",
    shirt: "#9676c5",
    style: "long",
  },
  {
    id: "rose",
    name: "Trandafir",
    background: "#f5d6e2",
    hair: "#302b35",
    skin: "#f1c5a5",
    shirt: "#d68ba9",
    style: "short",
  },
  {
    id: "sky",
    name: "Cer senin",
    background: "#d5e6f5",
    hair: "#b88a50",
    skin: "#f7d3b9",
    shirt: "#719bc5",
    style: "long",
  },
  {
    id: "mint",
    name: "Mentă",
    background: "#d4eee4",
    hair: "#754b39",
    skin: "#eac09e",
    shirt: "#78b39c",
    style: "bun",
  },
  {
    id: "peach",
    name: "Piersică",
    background: "#f8dfcc",
    hair: "#a65d3d",
    skin: "#f6c9aa",
    shirt: "#dc9976",
    style: "short",
  },
  {
    id: "lilac",
    name: "Liliac",
    background: "#eadcf4",
    hair: "#392d36",
    skin: "#dba985",
    shirt: "#ad83c5",
    style: "bun",
  },
];

export function getAvatarId(profile) {
  const savedAvatar = avatarOptions.find(
    (item) => item.id === profile?.avatar
  );

  if (savedAvatar) {
    return savedAvatar.id;
  }

  const defaults = {
    emma: "lavender",
    ioana: "rose",
    denisa: "sky",
    teodora: "mint",
  };

  return defaults[profile?.id] || "lavender";
}

function Avatar({ profile, avatar, size = 48 }) {
  const selectedId = avatar || getAvatarId(profile);

  const design =
    avatarOptions.find(
      (item) => item.id === selectedId
    ) || avatarOptions[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Avatar ${design.name}`}
      style={{
        borderRadius: "50%",
        flexShrink: 0,
        display: "block",
      }}
    >
      {/* FUNDAL */}

      <circle
        cx="50"
        cy="50"
        r="50"
        fill={design.background}
      />

      {/* PAR */}

      {design.style === "long" && (
        <path
          d="M23 45Q18 9 50 9Q82 9 77 45L81 78H19Z"
          fill={design.hair}
        />
      )}

      {design.style === "short" && (
        <path
          d="M24 48Q18 10 50 10Q82 10 76 48L72 65H28Z"
          fill={design.hair}
        />
      )}

      {design.style === "bun" && (
        <>
          <circle
            cx="50"
            cy="12"
            r="13"
            fill={design.hair}
          />

          <path
            d="M24 48Q18 13 50 13Q82 13 76 48L72 63H28Z"
            fill={design.hair}
          />
        </>
      )}

      {/* HAINE */}

      <path
        d="M12 100V89Q50 57 88 89V100Z"
        fill={design.shirt}
      />

      {/* GAT */}

      <rect
        x="43"
        y="60"
        width="14"
        height="19"
        rx="7"
        fill={design.skin}
      />

      {/* FATA */}

      <ellipse
        cx="50"
        cy="45"
        rx="23"
        ry="28"
        fill={design.skin}
      />

      {/* BRETON */}

      <path
        d="M27 39Q18 12 50 12Q78 12 74 39Q54 33 44 23Q38 35 27 39"
        fill={design.hair}
      />

      {/* OCHI */}

      <circle
        cx="41"
        cy="45"
        r="2.2"
        fill="#40343b"
      />

      <circle
        cx="59"
        cy="45"
        r="2.2"
        fill="#40343b"
      />

      {/* OBRAJI */}

      <ellipse
        cx="34"
        cy="54"
        rx="5"
        ry="3"
        fill="#e79a9a"
        opacity="0.5"
      />

      <ellipse
        cx="66"
        cy="54"
        rx="5"
        ry="3"
        fill="#e79a9a"
        opacity="0.5"
      />

      {/* ZAMBET */}

      <path
        d="M44 57Q50 63 56 57"
        stroke="#b76d71"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default Avatar;