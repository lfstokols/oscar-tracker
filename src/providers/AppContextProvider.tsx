import * as React from 'react';
import {useMemo} from 'react';
import useActiveUserState from '../hooks/useActiveUserState';
import usePreferencesState from '../hooks/usePreferencesState';
import useYearState from '../hooks/useYearState';
import AppContext from './AppContext';

type Props = {
  children: React.ReactElement;
};

export default function AppContextProvider({
  children,
}: Props): React.ReactElement {
  const {activeUserId, activeUsername, isAdmin, setActiveUser, logout} =
    useActiveUserState();
  const [preferences, setPreferences] = usePreferencesState(activeUserId);
  const [year, setYear] = useYearState();

  const contextValue = useMemo(() => {
    return {
      activeUserId,
      activeUsername,
      isAdmin,
      setActiveUser,
      logout,
      preferences,
      setPreferences, //* This one saves to the server and localStorage too
      year,
      setYear, //* This one updates the URL too
    };
  }, [
    activeUserId,
    activeUsername,
    isAdmin,
    setActiveUser,
    logout,
    setPreferences,
    setYear,
    preferences,
    year,
  ]);

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}
