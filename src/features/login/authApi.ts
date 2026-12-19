import {API_BASE_URL} from '../../config/GlobalConstants';
import {AuthResult, AuthResultSchema} from '../../types/APIDataSchema';

//* An error whose message is fit to show the user.
export class AuthError extends Error {}

async function postAuth(path: string, body: object): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/${path}`, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: {'Content-Type': 'application/json'},
    });
  } catch {
    throw new AuthError("Couldn't reach the server. Check your connection.");
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AuthError(errorMessage(response.status, data));
  }
  return data;
}

function errorMessage(status: number, data: unknown): string {
  const detail =
    data !== null && typeof data === 'object' && 'detail' in data
      ? data.detail
      : null;
  //* Our own errors have a string detail; FastAPI's validation errors have a list.
  if (typeof detail === 'string') {
    return detail;
  }
  if (status === 422) {
    return "That doesn't look right. Check what you typed.";
  }
  return `Something went wrong (error ${status}). Try again.`;
}

export async function requestLoginCode(email: string): Promise<void> {
  await postAuth('request', {email});
}

export async function verifyLoginCode(
  email: string,
  code: string,
): Promise<AuthResult> {
  return AuthResultSchema.parse(await postAuth('verify', {email, code}));
}

export async function completeSignup(username: string): Promise<AuthResult> {
  return AuthResultSchema.parse(await postAuth('signup', {username}));
}

export async function logoutRequest(): Promise<void> {
  await postAuth('logout', {});
}
