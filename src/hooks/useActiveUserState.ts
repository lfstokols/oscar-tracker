import {useQuery, useQueryClient} from '@tanstack/react-query';
import Cookies from 'js-cookie';
import {useCallback, useEffect, useState} from 'react';
import {COOKIE_NULL_VALUE, EXPIRATION_DAYS} from '../config/GlobalConstants';
import {logoutRequest} from '../features/login/authApi';
import {AuthUser, UserIdSchema} from '../types/APIDataSchema';
import {authMeOptions} from './dataOptions';

export type ActiveUserState = {
  activeUserId: UserId | null;
  activeUsername: string | null;
  isAdmin: boolean;
  //* Call after the server has logged someone in (or out).
  setActiveUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
};

//* Who's logged in really lives in the server's session cookie, which JS can't
//* read; /api/auth/me reports it. The activeUserId/activeUsername cookies are only
//* a hint, so the page can show the logged-in view before that request returns.
//* The server ignores them.
export default function useActiveUserState(): ActiveUserState {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(readHintCookies);
  const {data} = useQuery(authMeOptions());

  useEffect(() => {
    if (data === undefined) {
      return;
    }
    setUser(prev => (sameUser(prev, data.user) ? prev : data.user));
    writeHintCookies(data.user);
  }, [data]);

  const setActiveUser = useCallback(
    (newUser: AuthUser | null) => {
      setUser(newUser);
      writeHintCookies(newUser);
      void queryClient.invalidateQueries({queryKey: authMeOptions().queryKey});
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    setActiveUser(null);
  }, [setActiveUser]);

  return {
    activeUserId: user?.id ?? null,
    activeUsername: user?.username ?? null,
    isAdmin: data?.isAdmin ?? false,
    setActiveUser,
    logout,
  };
}

function sameUser(a: AuthUser | null, b: AuthUser | null): boolean {
  return a?.id === b?.id && a?.username === b?.username;
}

function readHintCookies(): AuthUser | null {
  const id = UserIdSchema.safeParse(Cookies.get('activeUserId'));
  if (!id.success) {
    return null;
  }
  const username = Cookies.get('activeUsername');
  return {
    id: id.data,
    username: username && username !== COOKIE_NULL_VALUE ? username : '',
  };
}

function writeHintCookies(user: AuthUser | null): void {
  Cookies.set('activeUserId', user?.id ?? COOKIE_NULL_VALUE, {
    expires: EXPIRATION_DAYS,
  });
  Cookies.set('activeUsername', user?.username ?? COOKIE_NULL_VALUE, {
    expires: EXPIRATION_DAYS,
  });
}
