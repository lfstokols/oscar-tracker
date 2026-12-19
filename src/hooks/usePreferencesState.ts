import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useCallback, useEffect, useRef, useState} from 'react';
import {DEFAULT_PREFERENCES} from '../config/GlobalConstants';
import {PreferencesSchema} from '../types/APIDataSchema';
import {errorToConsole, warnToConsole} from '../utils/Logger';
import {preferencesOptions} from './dataOptions';
import {putPreferences} from './mutationOptions';

//* Preferences live on the server for a logged-in user, with localStorage as a
//* copy that is shown instantly at startup and used while logged out.
//* The first time an account loads preferences and the server has none, this
//* browser's localStorage copy is uploaded, carrying over settings from before
//* preferences moved to the server. From then on the server's copy wins.
export default function usePreferencesState(
  activeUserId: UserId | null,
): [Preferences, (pref: Preferences) => void] {
  const queryClient = useQueryClient();
  const [preferences, setPreferencesState] = useState<Preferences>(() =>
    getPreferenceStateAtStartup(DEFAULT_PREFERENCES),
  );
  const {data: stored} = useQuery(preferencesOptions(activeUserId));

  //* The upload below must send what's on screen at that moment, without
  //* re-running the effect every time preferences change.
  const latest = useRef(preferences);
  latest.current = preferences;

  useEffect(() => {
    if (activeUserId === null || stored === undefined) {
      return;
    }
    const queryKey = preferencesOptions(activeUserId).queryKey;
    if (stored === null) {
      putPreferences(latest.current)
        .then(saved => queryClient.setQueryData(queryKey, saved))
        .catch(errorToConsole);
      return;
    }
    setPreferencesState(stored);
    saveLocally(stored);
  }, [activeUserId, stored, queryClient]);

  const setPreferences = useCallback(
    (pref: Preferences) => {
      setPreferencesState(pref);
      saveLocally(pref);
      if (activeUserId === null) {
        return;
      }
      const queryKey = preferencesOptions(activeUserId).queryKey;
      //* Cancel an in-flight fetch and cache the new value now, so an older
      //* server response can't land afterwards and undo this change.
      void queryClient.cancelQueries({queryKey});
      queryClient.setQueryData(queryKey, pref);
      putPreferences(pref)
        .then(saved => queryClient.setQueryData(queryKey, saved))
        .catch((error: unknown) => {
          //* Refetching puts the server's copy back on screen, so the page
          //* doesn't show a setting that wasn't saved.
          errorToConsole(error);
          void queryClient.invalidateQueries({queryKey});
        });
    },
    [activeUserId, queryClient],
  );

  return [preferences, setPreferences];
}

function saveLocally(pref: Preferences): void {
  localStorage.setItem('preferences', JSON.stringify(pref));
}

function getPreferenceStateAtStartup(
  defaultPreferences: Preferences,
): Preferences {
  const saved = localStorage.getItem('preferences');
  if (!saved) {
    return defaultPreferences;
  }
  try {
    //* Missing keys take their defaults; unknown keys are dropped.
    return PreferencesSchema.parse(JSON.parse(saved));
  } catch (error) {
    warnToConsole(
      `The preferences in localStorage are invalid, using defaults: ${String(error)}`,
    );
    return defaultPreferences;
  }
}
