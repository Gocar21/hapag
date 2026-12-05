// Who is using Hapag on this browser. Sign-in happens on the login page with
// Google Identity Services; this file only stores and reads the result.
// Plans are kept in this browser's storage, separately for each account.

const SESSION_KEY = 'hapag:session';
const GUEST_DATA_KEY = 'hapag:v1';

export function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (s && s.type === 'guest') return s;
    if (s && s.type === 'google' && typeof s.sub === 'string' && s.sub) return s;
  } catch { /* unreadable storage counts as signed out */ }
  return null;
}

export function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, at: Date.now() }));
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* nothing to clear */ }
}

// Where this account's plans are saved.
export function dataKey(session) {
  return session && session.type === 'google' ? `${GUEST_DATA_KEY}:${session.sub}` : GUEST_DATA_KEY;
}

// First Google sign-in on this browser: carry over what was planned as a guest.
export function adoptGuestData(session) {
  try {
    const key = dataKey(session);
    if (key === GUEST_DATA_KEY || localStorage.getItem(key)) return;
    const guest = localStorage.getItem(GUEST_DATA_KEY);
    if (guest) localStorage.setItem(key, guest);
  } catch { /* storage blocked: start fresh */ }
}

// Reads the payload of a Google ID token (a JWT). The token comes straight
// from Google's sign-in library; it is only used to show who is signed in.
export function decodeJwt(token) {
  try {
    const part = String(token).split('.')[1];
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
