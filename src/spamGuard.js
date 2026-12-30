/*
  Basic protection for the two forms that send email. It stops simple bots and
  repeated clicks. It cannot stop someone calling EmailJS directly, so also
  restrict the allowed domain in the EmailJS dashboard.
*/
const KEY = "lastSentAt";
const WAIT_MS = 60_000;
let lastSent = 0;

export const sentRecently = () => {
  let saved = 0;
  try {
    saved = Number(localStorage.getItem(KEY)) || 0;
  } catch {
    // Storage can be blocked; the in-memory time still applies
  }
  return Date.now() - Math.max(saved, lastSent) < WAIT_MS;
};

export const markSent = () => {
  lastSent = Date.now();
  try {
    localStorage.setItem(KEY, String(lastSent));
  } catch {
    // Storage can be blocked
  }
};
