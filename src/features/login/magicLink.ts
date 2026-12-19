//* Login emails link to /?loginEmail=...&loginCode=... (see backend/auth/email.py).
//* Read those once when the app loads, before the router redirects and drops the
//* query string, and take them out of the address bar so the code isn't left in
//* history or in a URL someone copies.
//* The link only fills in the login form, which then submits the code. Mail
//* scanners that open links without running scripts can't use up the code.

export type MagicLink = {email: string; code: string};

function takeFromUrl(): MagicLink | null {
  const params = new URLSearchParams(window.location.search);
  const email = params.get('loginEmail');
  const code = params.get('loginCode');
  if (email === null && code === null) {
    return null;
  }
  params.delete('loginEmail');
  params.delete('loginCode');
  const query = params.toString();
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname +
      (query ? `?${query}` : '') +
      window.location.hash,
  );
  return email && code ? {email, code} : null;
}

let pending: MagicLink | null = takeFromUrl();

export function getMagicLink(): MagicLink | null {
  return pending;
}

export function clearMagicLink(): void {
  pending = null;
}
