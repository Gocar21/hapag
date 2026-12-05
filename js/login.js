import { RECIPES } from './data.js';
import { GOOGLE_CLIENT_ID } from './config.js';
import { getSession, setSession, adoptGuestData, decodeJwt } from './auth.js';

const params = new URLSearchParams(location.search);
const switching = params.has('switch');

// Already signed in: go straight to the dashboard (unless switching accounts).
if (getSession() && !switching) location.replace('/');

const $ = (sel) => document.querySelector(sel);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* the site still works without it */ });
  });
}
const errorBox = $('#login-error');

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

// Text size: the same setting as "Text size and theme" inside the planner.
const SIZES = [['normal', 'Normal'], ['large', 'Large'], ['xl', 'Extra large']];
function readDisplay() {
  try { return JSON.parse(localStorage.getItem('hapag:display')) || {}; } catch { return {}; }
}
function showTextSize() {
  const size = readDisplay().size;
  const label = (SIZES.find(([k]) => k === size) || SIZES[0])[1];
  $('#text-size-label').textContent = `Text size: ${label}`;
}
$('#text-size-btn').addEventListener('click', () => {
  const d = readDisplay();
  const i = SIZES.findIndex(([k]) => k === (d.size || 'normal'));
  const next = SIZES[(i + 1) % SIZES.length][0];
  d.size = next;
  try { localStorage.setItem('hapag:display', JSON.stringify(d)); } catch { /* applies for this visit */ }
  if (next === 'normal') document.documentElement.removeAttribute('data-text');
  else document.documentElement.setAttribute('data-text', next);
  showTextSize();
});
showTextSize();

const filipino = RECIPES.filter((r) => r.cuisine === 'filipino').length;
$('#recipe-count').textContent = RECIPES.length;
$('#recipe-count-sub').textContent = `${filipino} of them Filipino`;

$('#guest-btn').addEventListener('click', () => {
  setSession({ type: 'guest' });
  location.replace('/');
});

const VALID_ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

function onCredential(response) {
  const p = decodeJwt(response && response.credential);
  if (!p || p.aud !== GOOGLE_CLIENT_ID || !VALID_ISSUERS.includes(p.iss) || !p.sub || (p.exp && p.exp * 1000 < Date.now())) {
    showError('Google sign-in didn’t finish. Try again, or continue as a guest.');
    return;
  }
  const session = {
    type: 'google',
    sub: String(p.sub),
    name: p.name || p.email || 'Google user',
    givenName: p.given_name || (p.name ? String(p.name).split(' ')[0] : ''),
    email: p.email || '',
    picture: p.picture || '',
  };
  try {
    setSession(session);
    adoptGuestData(session);
  } catch {
    showError('This browser is blocking storage, so Hapag can’t keep you signed in. Allow site data and try again.');
    return;
  }
  location.replace('/');
}

function loadGoogleLibrary() {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

const fallback = $('#google-fallback');

if (!GOOGLE_CLIENT_ID) {
  fallback.addEventListener('click', () => {
    showError('Google sign-in isn’t switched on for this site yet. You can continue as a guest for now.');
  });
} else {
  fallback.disabled = true;
  loadGoogleLibrary()
    .then(() => {
      const slot = $('#google-slot');
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: onCredential,
        ux_mode: 'popup',
        auto_select: false,
        context: 'signin',
      });
      slot.innerHTML = '';
      window.google.accounts.id.renderButton(slot, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        logo_alignment: 'left',
        width: Math.max(220, Math.min(400, Math.round(slot.getBoundingClientRect().width) || 320)),
      });
    })
    .catch(() => {
      fallback.disabled = false;
      fallback.addEventListener('click', () => showError('Google sign-in couldn’t load. Check your connection, or continue as a guest.'));
    });
}
