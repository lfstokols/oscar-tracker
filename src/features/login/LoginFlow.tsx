import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import * as React from 'react';
import {useEffect, useRef, useState} from 'react';
import {useIsMobile} from '../../hooks/useIsMobile';
import {useOscarAppContext} from '../../providers/AppContext';
import {useNotifications} from '../../providers/NotificationContext';
import {AuthResult} from '../../types/APIDataSchema';
import TitleLine, {boxStyle, boxStyleMobile} from '../userModal/Common';
import {
  AuthError,
  completeSignup,
  requestLoginCode,
  verifyLoginCode,
} from './authApi';
import {MagicLink, clearMagicLink} from './magicLink';

type Step = 'email' | 'code' | 'username';

type Props = {
  onDone: () => void;
  //* From a login link: fill in the code and submit it right away.
  magicLink?: MagicLink | null;
};

//* Log in or sign up: email -> emailed 6-digit code -> (new accounts) username.
export default function LoginFlow({onDone, magicLink}: Props) {
  const {setActiveUser} = useOscarAppContext();
  const notifications = useNotifications();
  const isMobile = useIsMobile();
  const [step, setStep] = useState<Step>(magicLink ? 'code' : 'email');
  const [email, setEmail] = useState(magicLink?.email ?? '');
  const [code, setCode] = useState(magicLink?.code ?? '');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  function finish(result: AuthResult) {
    if (result.status === 'needs_username' || !result.user) {
      setStep('username');
      return;
    }
    setActiveUser(result.user);
    notifications.show({
      type: 'success',
      message: `Logged in as ${result.user.username}`,
    });
    onDone();
  }

  const sendCode = () =>
    run(async () => {
      await requestLoginCode(email.trim());
      setCode('');
      setStep('code');
    });

  const checkCode = (codeToCheck: string) =>
    run(async () => {
      clearMagicLink();
      finish(await verifyLoginCode(email.trim(), codeToCheck));
    });

  const createAccount = () =>
    run(async () => {
      finish(await completeSignup(username.trim()));
    });

  //* Submit a login link's code once (refs survive React's dev double-mount).
  const submittedMagicLink = useRef(false);
  useEffect(() => {
    if (magicLink && !submittedMagicLink.current) {
      submittedMagicLink.current = true;
      void checkCode(magicLink.code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (step === 'email') void sendCode();
    else if (step === 'code') void checkCode(code);
    else void createAccount();
  };

  return (
    <>
      <TitleLine
        title={step === 'username' ? 'Pick a Username' : 'Log In or Sign Up'}
      />
      <Box
        component="form"
        noValidate
        onSubmit={onSubmit}
        sx={isMobile ? boxStyleMobile : boxStyle}>
        {step === 'email' && (
          <>
            <Typography>
              Enter your email and we&apos;ll send you a code. New here? Same
              thing: you&apos;ll pick a username next.
            </Typography>
            <Field
              autoComplete="email"
              error={error}
              label="Email"
              name="email"
              onChange={setEmail}
              placeholder="your@email.com"
              type="email"
              value={email}
            />
            <Button
              disabled={busy || !email.trim()}
              fullWidth
              type="submit"
              variant="contained">
              Email me a code
            </Button>
          </>
        )}
        {step === 'code' && (
          <>
            <Typography>
              We sent a 6-digit code to <b>{email}</b>. It expires in 10
              minutes.
            </Typography>
            <Field
              autoComplete="one-time-code"
              error={error}
              inputMode="numeric"
              label="Code"
              name="code"
              onChange={value => setCode(value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              value={code}
            />
            <Button
              disabled={busy || code.length !== 6}
              fullWidth
              type="submit"
              variant="contained">
              Log in
            </Button>
            <Stack direction="row" justifyContent="space-between">
              <Button
                disabled={busy}
                onClick={() => {
                  setError(null);
                  setStep('email');
                }}
                size="small">
                Use a different email
              </Button>
              <Button
                disabled={busy}
                onClick={() => void sendCode()}
                size="small">
                Send a new code
              </Button>
            </Stack>
          </>
        )}
        {step === 'username' && (
          <>
            <Typography>
              Welcome! There&apos;s no account for <b>{email}</b> yet. Pick a
              username to create one.
            </Typography>
            <Field
              autoComplete="username"
              error={error}
              helperText="Letters, numbers and underscores, up to 15 characters."
              label="Username"
              name="username"
              onChange={setUsername}
              placeholder="username"
              value={username}
            />
            <Button
              disabled={busy || !/^[A-Za-z0-9_]{1,15}$/.test(username.trim())}
              fullWidth
              type="submit"
              variant="contained">
              Create account
            </Button>
          </>
        )}
      </Box>
    </>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  helperText,
  placeholder,
  type = 'text',
  autoComplete,
  inputMode,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  helperText?: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  inputMode?: 'numeric' | 'text';
}): React.ReactElement {
  return (
    <FormControl>
      <FormLabel htmlFor={name}>{label}</FormLabel>
      <TextField
        autoComplete={autoComplete}
        autoFocus
        error={error !== null}
        fullWidth
        helperText={error ?? helperText}
        id={name}
        name={name}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        slotProps={{htmlInput: {inputMode}}}
        type={type}
        value={value}
        variant="outlined"
      />
    </FormControl>
  );
}
