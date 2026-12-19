import {QueryClient, QueryKey} from '@tanstack/react-query';
import {z} from 'zod';
import {API_BASE_URL} from '../config/GlobalConstants';
import {NotificationsDispatch} from '../providers/NotificationContext';
import {MyUserDataSchema, PreferencesSchema} from '../types/APIDataSchema';
import {errorToConsole} from '../utils/Logger';

// *
// * Genera Stuff // *
// *

export function updateCacheOnSuccess<T>(
  queryKey: QueryKey,
  parser: (data: unknown) => T,
  queryClient: QueryClient,
) {
  return async (response: Response) => {
    return queryClient.setQueryData(queryKey, parser(await response.json()));
  };
}

export function onMutateError(
  message: string,
  notifications: NotificationsDispatch,
) {
  return (error: unknown) => {
    errorToConsole(error);
    notifications.show({
      type: 'error',
      message: message,
    });
  };
}

// *
// * Mutation Functions // *
// *

export function updateWatchlistMutationFn(movieIds: MovieId[], year: number) {
  return async (newState: WatchStatus) => {
    const body = JSON.stringify({movieIds, status: newState, year});
    return await fetch(`${API_BASE_URL}/watchlist`, {
      method: 'PUT',
      body,
      headers: {'Content-Type': 'application/json'},
    });
  };
}

export function updateUserMutationFn() {
  return async (
    data: Partial<z.input<typeof MyUserDataSchema>>,
  ): Promise<Response> => {
    const body = JSON.stringify(data);
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'PUT',
      body,
      headers: {'Content-Type': 'application/json'},
    });
    if (!response.ok) {
      throw new Error(
        `PUT /users failed (${response.status}): ${await response.text()}`,
      );
    }
    return response;
  };
}

//* Replaces the logged-in user's preferences with the whole object sent.
export async function putPreferences(
  preferences: Preferences,
): Promise<Preferences> {
  const response = await fetch(`${API_BASE_URL}/users/preferences`, {
    method: 'PUT',
    body: JSON.stringify(preferences),
    headers: {'Content-Type': 'application/json'},
  });
  if (!response.ok) {
    throw new Error(
      `PUT /users/preferences failed (${response.status}): ${await response.text()}`,
    );
  }
  return PreferencesSchema.parse(await response.json());
}

export function deleteUserMutationFn(_userId: UserId, password: string) {
  return async (userId: UserId) => {
    const params = new URLSearchParams({userId});
    const body = JSON.stringify({userId, delete: true, [password]: true});
    return await fetch(`${API_BASE_URL}/users?${params.toString()}`, {
      method: 'DELETE',
      body,
      headers: {'Content-Type': 'application/json'},
    });
  };
}
