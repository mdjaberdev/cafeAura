export const ADMIN_CREDENTIALS_KEY = "cafe_aura_admin_credentials_v1";
export const ADMIN_SESSION_KEY = "cafe_aura_admin_session_v1";
export const USERS_STORAGE_KEY = "cafe_aura_users_v1";
export const USER_SESSION_KEY = "cafe_aura_user_session_v1";
export const ADMIN_AUTH_EVENT = "cafe-aura-admin-auth";

export const DEFAULT_ADMIN_EMAIL = "admin@cafeaura.com";
export const DEFAULT_ADMIN_PASSWORD = "AuraAdmin@2026";

function canUseSubtleCrypto() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.isSecureContext) &&
    Boolean(window.crypto?.subtle) &&
    typeof TextEncoder !== "undefined"
  );
}

async function hashSecret(secret) {
  const input = String(secret || "");
  if (canUseSubtleCrypto()) {
    try {
      const bytes = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      // Fall through to deterministic JS hash if subtle crypto fails
    }
  }

  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}

async function buildDefaultCredentials() {
  return {
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash: await hashSecret(DEFAULT_ADMIN_PASSWORD),
  };
}

export async function resetDefaultAdminCredentials() {
  if (typeof window === "undefined") return null;
  const fresh = await buildDefaultCredentials();
  try {
    window.localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(fresh));
  } catch {}
  return fresh;
}

async function getOrInitCredentials() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(ADMIN_CREDENTIALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.email && parsed?.passwordHash) {
        const isStoredFnva = String(parsed.passwordHash).startsWith("fnv1a_");
        const shouldUseFnva = !canUseSubtleCrypto();

        if (
          String(parsed.email).trim().toLowerCase() === DEFAULT_ADMIN_EMAIL &&
          isStoredFnva !== shouldUseFnva
        ) {
          const synced = await buildDefaultCredentials();
          window.localStorage.setItem(
            ADMIN_CREDENTIALS_KEY,
            JSON.stringify(synced),
          );
          return synced;
        }

        return parsed;
      }
    }
  } catch {
    // Re-initialize corrupted credential storage
  }

  const initial = await buildDefaultCredentials();
  try {
    window.localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(initial));
  } catch {}

  return initial;
}

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
  }
}

export async function loginAdmin(email, password) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Authentication requires a browser session." };
  }

  const trimmedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");
  if (!trimmedEmail || !rawPassword) {
    return { ok: false, error: "Enter both admin email and password." };
  }

  let stored = await getOrInitCredentials();
  if (!stored) {
    return { ok: false, error: "Could not load admin credentials." };
  }

  let candidateHash = await hashSecret(rawPassword);

  // ডিফল্ট অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে চেষ্টা করলে পুরনো মিসম্যাচড হ্যাশ সিঙ্ক করা
  if (
    trimmedEmail === DEFAULT_ADMIN_EMAIL &&
    rawPassword === DEFAULT_ADMIN_PASSWORD &&
    (String(stored.email).trim().toLowerCase() !== DEFAULT_ADMIN_EMAIL ||
      candidateHash !== stored.passwordHash)
  ) {
    stored = await resetDefaultAdminCredentials();
    candidateHash = await hashSecret(rawPassword);
  }

  if (
    trimmedEmail !== String(stored.email).trim().toLowerCase() ||
    candidateHash !== stored.passwordHash
  ) {
    return { ok: false, error: "Invalid admin email or password." };
  }

  const session = {
    email: stored.email,
    role: "admin",
    loggedInAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {
    return {
      ok: false,
      error: "Unable to save admin session in localStorage.",
    };
  }

  notifyAuthChange();
  return { ok: true, session };
}

export function logoutAdmin() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {}
  notifyAuthChange();
}

export async function updateAdminCredentials({
  currentPassword,
  newEmail,
  newPassword,
}) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Unavailable outside browser." };
  }

  const stored = await getOrInitCredentials();
  if (!stored) {
    return { ok: false, error: "Could not read current credentials." };
  }

  const currentHash = await hashSecret(String(currentPassword || ""));
  if (currentHash !== stored.passwordHash) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const trimmedEmail = String(newEmail || "")
    .trim()
    .toLowerCase();
  if (!trimmedEmail || !trimmedEmail.includes("@")) {
    return { ok: false, error: "Enter a valid admin email address." };
  }

  const nextPassword = String(newPassword || "");
  if (nextPassword && nextPassword.length < 6) {
    return {
      ok: false,
      error: "New password must be at least 6 characters long.",
    };
  }

  const updated = {
    email: trimmedEmail,
    passwordHash: nextPassword
      ? await hashSecret(nextPassword)
      : stored.passwordHash,
  };

  try {
    window.localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(updated));
    window.localStorage.setItem(
      ADMIN_SESSION_KEY,
      JSON.stringify({
        email: updated.email,
        role: "admin",
        loggedInAt: new Date().toISOString(),
      }),
    );
  } catch {
    return { ok: false, error: "Failed to save updated credentials." };
  }

  notifyAuthChange();
  return { ok: true, email: updated.email };
}

export function getAdminSessionSnapshot() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ADMIN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function subscribeToAdminSession(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (
      event.key === ADMIN_SESSION_KEY ||
      event.key === USER_SESSION_KEY ||
      event.key === null
    ) {
      callback();
    }
  };
  const handleCustom = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(ADMIN_AUTH_EVENT, handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(ADMIN_AUTH_EVENT, handleCustom);
  };
}

function loadUsers() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function registerUser({ name, email, password }) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Registration requires a browser session." };
  }

  const trimmedName = String(name || "").trim();
  const trimmedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (!trimmedName) {
    return { ok: false, error: "Enter your full name." };
  }
  if (!trimmedEmail || !trimmedEmail.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (rawPassword.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }

  const adminCreds = await getOrInitCredentials();
  if (
    adminCreds &&
    trimmedEmail === String(adminCreds.email).trim().toLowerCase()
  ) {
    return {
      ok: false,
      error: "This email is reserved. Use a different email.",
    };
  }

  const users = loadUsers();
  if (
    users.some(
      (user) =>
        String(user.email || "")
          .trim()
          .toLowerCase() === trimmedEmail,
    )
  ) {
    return {
      ok: false,
      error: "An account with this email already exists. Please sign in.",
    };
  }

  const nowIso = new Date().toISOString();
  const newUser = {
    id: `usr-${Date.now()}`,
    name: trimmedName,
    email: trimmedEmail,
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    favoriteCoffee: "",
    passwordHash: await hashSecret(rawPassword),
    role: "customer",
    createdAt: nowIso,
  };

  const session = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    phone: newUser.phone,
    address: newUser.address,
    city: newUser.city,
    postalCode: newUser.postalCode,
    favoriteCoffee: newUser.favoriteCoffee,
    createdAt: newUser.createdAt,
    role: "customer",
    loggedInAt: nowIso,
  };

  try {
    window.localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([newUser, ...users]),
    );
    window.localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session));
  } catch {
    return { ok: false, error: "Could not save account in localStorage." };
  }

  notifyAuthChange();
  return { ok: true, role: "customer", session };
}

export async function loginAccount(email, password) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Sign in requires a browser session." };
  }

  const trimmedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");
  if (!trimmedEmail || !rawPassword) {
    return { ok: false, error: "Enter both email and password." };
  }

  const adminResult = await loginAdmin(trimmedEmail, rawPassword);
  if (adminResult.ok) {
    try {
      window.localStorage.removeItem(USER_SESSION_KEY);
    } catch {}
    notifyAuthChange();
    return { ok: true, role: "admin", session: adminResult.session };
  }

  const users = loadUsers();
  const candidateHash = await hashSecret(rawPassword);
  const matchedUser = users.find(
    (user) =>
      String(user.email || "")
        .trim()
        .toLowerCase() === trimmedEmail && user.passwordHash === candidateHash,
  );

  if (!matchedUser) {
    return { ok: false, error: "Invalid email or password." };
  }

  const session = {
    id: matchedUser.id,
    name: matchedUser.name,
    email: matchedUser.email,
    phone: matchedUser.phone || "",
    address: matchedUser.address || "",
    city: matchedUser.city || "",
    postalCode: matchedUser.postalCode || "",
    favoriteCoffee: matchedUser.favoriteCoffee || "",
    createdAt: matchedUser.createdAt || "",
    role: "customer",
    loggedInAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session));
  } catch {
    return { ok: false, error: "Unable to save session in localStorage." };
  }

  notifyAuthChange();
  return { ok: true, role: "customer", session };
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_SESSION_KEY);
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {}
  notifyAuthChange();
}

export function getUserSessionSnapshot() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(USER_SESSION_KEY);
  } catch {
    return null;
  }
}

export function updateUserProfile({
  userId,
  name,
  phone,
  address,
  city,
  postalCode,
  favoriteCoffee,
}) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Unavailable outside browser." };
  }

  const trimmedName = String(name || "").trim();
  if (!trimmedName) {
    return { ok: false, error: "Full name is required." };
  }

  const users = loadUsers();
  const targetIndex = users.findIndex((user) => user.id === userId);
  if (targetIndex === -1) {
    return { ok: false, error: "User account not found." };
  }

  const updatedUser = {
    ...users[targetIndex],
    name: trimmedName,
    phone: String(phone || "").trim(),
    address: String(address || "").trim(),
    city: String(city || "").trim(),
    postalCode: String(postalCode || "").trim(),
    favoriteCoffee: String(favoriteCoffee || "").trim(),
    updatedAt: new Date().toISOString(),
  };

  const nextUsers = [...users];
  nextUsers[targetIndex] = updatedUser;

  const nextSession = {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    phone: updatedUser.phone,
    address: updatedUser.address,
    city: updatedUser.city,
    postalCode: updatedUser.postalCode,
    favoriteCoffee: updatedUser.favoriteCoffee,
    createdAt: updatedUser.createdAt || "",
    role: "customer",
    loggedInAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
    window.localStorage.setItem(USER_SESSION_KEY, JSON.stringify(nextSession));
  } catch {
    return { ok: false, error: "Could not save profile in localStorage." };
  }

  notifyAuthChange();
  return { ok: true, session: nextSession };
}

export async function updateUserPassword({
  userId,
  currentPassword,
  newPassword,
}) {
  if (typeof window === "undefined") {
    return { ok: false, error: "Unavailable outside browser." };
  }

  const users = loadUsers();
  const targetIndex = users.findIndex((user) => user.id === userId);
  if (targetIndex === -1) {
    return { ok: false, error: "User account not found." };
  }

  const currentHash = await hashSecret(String(currentPassword || ""));
  if (currentHash !== users[targetIndex].passwordHash) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const nextPassword = String(newPassword || "");
  if (nextPassword.length < 8) {
    return {
      ok: false,
      error: "New password must be at least 8 characters long.",
    };
  }

  const nextUsers = [...users];
  nextUsers[targetIndex] = {
    ...users[targetIndex],
    passwordHash: await hashSecret(nextPassword),
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
  } catch {
    return { ok: false, error: "Could not update password in localStorage." };
  }

  return { ok: true };
}

export function getUsersSnapshot() {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(USERS_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

export function subscribeToUsers(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (event.key === USERS_STORAGE_KEY || event.key === null) {
      callback();
    }
  };
  const handleCustom = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(ADMIN_AUTH_EVENT, handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(ADMIN_AUTH_EVENT, handleCustom);
  };
}

export function deleteRegisteredUser(userId) {
  if (typeof window === "undefined") return;
  const users = loadUsers();
  const nextUsers = users.filter((user) => user.id !== userId);

  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
    const rawSession = window.localStorage.getItem(USER_SESSION_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (parsed?.id === userId) {
        window.localStorage.removeItem(USER_SESSION_KEY);
      }
    }
  } catch {}

  notifyAuthChange();
}
