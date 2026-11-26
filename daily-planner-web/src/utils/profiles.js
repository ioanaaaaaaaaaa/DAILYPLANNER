const PROFILES_KEY = "daily-planner-profiles";
const ACTIVE_PROFILE_KEY = "daily-planner-active-profile";

export const defaultProfiles = [
  {
    id: "emma",
    name: "Emma",
    avatar: "lavender",
  },
  {
    id: "ioana",
    name: "Ioana",
    avatar: "rose",
  },
  {
    id: "denisa",
    name: "Denisa",
    avatar: "sky",
  },
  {
    id: "teodora",
    name: "Teodora",
    avatar: "mint",
  },
];

const validAvatars = [
  "lavender",
  "rose",
  "sky",
  "mint",
  "peach",
  "lilac",
];

// ACTUALIZAREA AVATARURILOR VECHI

function normalizeProfile(profile, defaultProfile) {
  return {
    ...defaultProfile,
    ...profile,
    id: defaultProfile.id,
    avatar: validAvatars.includes(profile?.avatar)
      ? profile.avatar
      : defaultProfile.avatar,
  };
}

// CITIREA PROFILURILOR

export function getProfiles() {
  try {
    const saved = localStorage.getItem(PROFILES_KEY);

    if (saved) {
      const profiles = JSON.parse(saved);

      if (Array.isArray(profiles)) {
        return defaultProfiles.map((defaultProfile) => {
          const existing = profiles.find(
            (profile) => profile.id === defaultProfile.id
          );

          return normalizeProfile(
            existing,
            defaultProfile
          );
        });
      }
    }

    // Pastram informatiile profilului vechi.

    const oldProfile = JSON.parse(
      localStorage.getItem("daily-planner-profile") ||
        "null"
    );

    const profiles = defaultProfiles.map((profile) =>
      profile.id === "emma" && oldProfile
        ? normalizeProfile(oldProfile, profile)
        : { ...profile }
    );

    saveProfiles(profiles);

    return profiles;
  } catch (error) {
    console.error(
      "Eroare la citirea profilurilor:",
      error
    );

    return defaultProfiles.map((profile) => ({
      ...profile,
    }));
  }
}

// SALVAREA PROFILURILOR

export function saveProfiles(profiles) {
  localStorage.setItem(
    PROFILES_KEY,
    JSON.stringify(profiles)
  );
}

// CITIREA PROFILULUI ACTIV

export function getActiveProfileId() {
  const activeId = localStorage.getItem(
    ACTIVE_PROFILE_KEY
  );

  const exists = defaultProfiles.some(
    (profile) => profile.id === activeId
  );

  return exists ? activeId : null;
}

// SCHIMBAREA PROFILULUI ACTIV

export function setActiveProfileId(profileId) {
  const exists = defaultProfiles.some(
    (profile) => profile.id === profileId
  );

  if (exists) {
    localStorage.setItem(
      ACTIVE_PROFILE_KEY,
      profileId
    );
  }
}

// OBTINEREA PROFILULUI ACTIV

export function getActiveProfile() {
  const profiles = getProfiles();
  const activeId = getActiveProfileId();

  return (
    profiles.find(
      (profile) => profile.id === activeId
    ) || null
  );
}

// ACTUALIZAREA PROFILULUI

export function updateProfile(profileId, changes) {
  const profiles = getProfiles();

  const updatedProfiles = profiles.map((profile) =>
    profile.id === profileId
      ? {
          ...profile,
          ...changes,
          id: profile.id,
        }
      : profile
  );

  saveProfiles(updatedProfiles);

  return updatedProfiles;
}