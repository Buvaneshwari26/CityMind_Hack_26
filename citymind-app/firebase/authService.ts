// Local Authentication Service
// Works immediately without Firebase setup. Uses localStorage for demo/hackathon.
// Replace with real Firebase when you have credentials.

export interface LocalUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

const USERS_KEY = "citymind_users";
const SESSION_KEY = "citymind_session";

function getUsers(): Record<string, { name: string; email: string; password: string }> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  } catch { return {}; }
}

function saveUsers(users: Record<string, any>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateUID(): string {
  return "user_" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export async function signUp(name: string, email: string, password: string): Promise<LocalUser> {
  const users = getUsers();
  // Check if email already exists
  const existing = Object.values(users).find(u => u.email === email);
  if (existing) {
    const err: any = new Error("Email already in use");
    err.code = "auth/email-already-in-use";
    throw err;
  }
  const uid = generateUID();
  users[uid] = { name, email, password };
  saveUsers(users);

  const user: LocalUser = { uid, displayName: name, email, photoURL: null };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));

  // Save profile data
  const savedData = JSON.parse(localStorage.getItem("citymind_profiles") || "{}");
  savedData[uid] = {
    uid, name, email,
    createdAt: new Date().toISOString(),
    savedLocations: [],
    preferences: { defaultCity: "Chennai", theme: "light" },
  };
  localStorage.setItem("citymind_profiles", JSON.stringify(savedData));

  return user;
}

export async function signIn(email: string, password: string): Promise<LocalUser> {
  const users = getUsers();
  const entry = Object.entries(users).find(([, u]) => u.email === email);
  if (!entry) {
    const err: any = new Error("User not found");
    err.code = "auth/user-not-found";
    throw err;
  }
  const [uid, userData] = entry;
  if (userData.password !== password) {
    const err: any = new Error("Wrong password");
    err.code = "auth/wrong-password";
    throw err;
  }
  const user: LocalUser = { uid, displayName: userData.name, email: userData.email, photoURL: null };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function signInGoogle(): Promise<LocalUser> {
  // Simulate Google sign-in for demo
  const name = "Demo User";
  const email = "demo@citymind.ai";
  const uid = "google_demo_" + Date.now().toString(36);
  const users = getUsers();

  // Check if demo user exists
  const existing = Object.entries(users).find(([, u]) => u.email === email);
  let user: LocalUser;
  if (existing) {
    user = { uid: existing[0], displayName: existing[1].name, email: existing[1].email, photoURL: null };
  } else {
    users[uid] = { name, email, password: "google-auth" };
    saveUsers(users);
    user = { uid, displayName: name, email, photoURL: null };

    const savedData = JSON.parse(localStorage.getItem("citymind_profiles") || "{}");
    savedData[uid] = {
      uid, name, email,
      createdAt: new Date().toISOString(),
      savedLocations: [],
      preferences: { defaultCity: "Chennai", theme: "light" },
    };
    localStorage.setItem("citymind_profiles", JSON.stringify(savedData));
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function logOut(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}

export async function resetPassword(email: string): Promise<void> {
  const users = getUsers();
  const exists = Object.values(users).find(u => u.email === email);
  if (!exists) throw new Error("Email not found");
  // In local mode, just acknowledge (no actual email sent)
}

export function getCurrentUser(): LocalUser | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch { return null; }
}

export function subscribeToAuth(callback: (user: LocalUser | null) => void): () => void {
  const user = getCurrentUser();
  callback(user);
  // Listen for storage changes
  const handler = () => callback(getCurrentUser());
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

export async function getUserProfile(uid: string) {
  const profiles = JSON.parse(localStorage.getItem("citymind_profiles") || "{}");
  return profiles[uid] || null;
}

export async function saveUserLocation(uid: string, location: { name: string; country: string; lat: number; lon: number }) {
  const profiles = JSON.parse(localStorage.getItem("citymind_profiles") || "{}");
  if (profiles[uid]) {
    const saved = profiles[uid].savedLocations || [];
    const filtered = saved.filter((s: any) => s.name !== location.name);
    profiles[uid].savedLocations = [location, ...filtered].slice(0, 20);
    localStorage.setItem("citymind_profiles", JSON.stringify(profiles));
  }
}
