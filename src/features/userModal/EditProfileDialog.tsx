import CloseIcon from '@mui/icons-material/Close';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import * as React from 'react';
import {useNavigate} from 'react-router-dom';
import DefaultCatcher from '../../components/LoadScreen';
import {HOME_URL} from '../../config/GlobalConstants';
import {myUserDataOptions, userOptions} from '../../hooks/dataOptions';
import {
  deleteUserMutationFn,
  onMutateError,
  updateCacheOnSuccess,
} from '../../hooks/mutationOptions';
import {useIsMobile} from '../../hooks/useIsMobile';
import {useOscarAppContext} from '../../providers/AppContext';
import {useNotifications} from '../../providers/NotificationContext';
import {UserListSchema} from '../../types/APIDataSchema';
import {errorToConsole} from '../../utils/Logger';
import {
  ActionRow,
  EmptyValue,
  FieldRow,
  InlineEditForm,
  Section,
} from './ProfileRows';
import LetterboxdField from './letterboxd/LetterboxdField';
import useUpdateUserMutation from './useUpdateUserMutation';

type Props = {
  open: boolean;
  onClose: () => void;
};

//* The logged-in user's settings, opened from "Edit profile" on their user page.
export default function EditProfileDialog({
  open,
  onClose,
}: Props): React.ReactElement {
  const isMobile = useIsMobile();
  //* PaperProps: a flat background, so the section cards stand out from it
  return (
    <Dialog
      PaperProps={{sx: {backgroundImage: 'none'}}}
      aria-labelledby="edit-profile-title"
      fullScreen={isMobile}
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      open={open}
      scroll="paper">
      <DialogTitle
        id="edit-profile-title"
        sx={{display: 'flex', alignItems: 'center', gap: 1, pr: 1.5}}>
        <span style={{flex: 1}}>Edit profile</span>
        <IconButton aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{px: {xs: 2, sm: 3}, py: 3}}>
        <DefaultCatcher>
          <Stack gap={3}>
            <Section title="Profile">
              <UsernameField />
              <EmailField />
              <LetterboxdField />
            </Section>
            <Section title="Preferences">
              <Preference
                description="In cumulative stats, a shorts category counts as one film rather than one per short."
                title="Count each shorts category as one film"
                whichPref="shortsAreOneFilm"
              />
              <Preference
                description="Mark Best Animated Feature nominees in the main table."
                title="Highlight animated features"
                whichPref="highlightAnimated"
              />
              <Preference
                description="Turn off marking films as seen by hand, so only your Letterboxd sync sets them."
                title="Let Letterboxd decide what you've seen"
                whichPref="lockSeenToggle"
              />
            </Section>
            <AccountSection onClose={onClose} />
          </Stack>
        </DefaultCatcher>
      </DialogContent>
    </Dialog>
  );
}

function useActiveUserId(): UserId {
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null) {
    throw new Error('The edit-profile dialog needs a logged-in user.');
  }
  return activeUserId;
}

function UsernameField(): React.ReactElement {
  const activeUserId = useActiveUserId();
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));
  const mutation = useUpdateUserMutation('Failed to update username.');
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const shown = mutation.isPending
    ? (mutation.variables.username ?? data.username)
    : data.username;

  if (!isEditing) {
    return (
      <FieldRow
        action={
          <Button
            onClick={() => {
              setDraft(data.username);
              setError(null);
              setIsEditing(true);
            }}>
            Edit
          </Button>
        }
        label="Username"
        note="Shown to other users on the leaderboard."
        value={shown}
      />
    );
  }
  const save = () => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      setError("Username can't be empty.");
      return;
    }
    if (trimmed !== data.username) {
      mutation.mutate({username: trimmed});
    }
    setIsEditing(false);
  };
  return (
    <InlineEditForm onCancel={() => setIsEditing(false)} onSubmit={save}>
      <TextField
        autoFocus
        error={error !== null}
        fullWidth
        helperText={error}
        label="Username"
        onChange={e => {
          setDraft(e.target.value);
          setError(null);
        }}
        size="small"
        value={draft}
      />
    </InlineEditForm>
  );
}

// * Email is what you log in with, so it isn't editable here: changing it would
// * need its own verification step.
function EmailField(): React.ReactElement {
  const activeUserId = useActiveUserId();
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));
  return (
    <FieldRow
      label="Email"
      note="Used to sign in. Only you can see it."
      value={data.email ?? <EmptyValue>Not set</EmptyValue>}
    />
  );
}

function Preference({
  title,
  description,
  whichPref,
}: {
  title: string;
  description: string;
  whichPref: keyof Preferences;
}): React.ReactElement {
  const {preferences, setPreferences} = useOscarAppContext();
  const value = preferences[whichPref];
  if (typeof value !== 'boolean') {
    throw new Error(
      `Preference ${whichPref} is not a boolean: ${JSON.stringify(value)}`,
    );
  }
  const titleId = `pref-${whichPref}`;
  return (
    <ActionRow
      action={
        <Switch
          checked={value}
          inputProps={{'aria-labelledby': titleId}}
          onChange={(_e, checked) =>
            setPreferences({...preferences, [whichPref]: checked})
          }
        />
      }
      description={description}
      title={<span id={titleId}>{title}</span>}
    />
  );
}

function AccountSection({onClose}: {onClose: () => void}): React.ReactElement {
  const activeUserId = useActiveUserId();
  const {setActiveUser, logout} = useOscarAppContext();
  const notifications = useNotifications();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const deletion = useMutation({
    mutationFn: async (userId: UserId) => {
      const response = await deleteUserMutationFn(
        userId,
        'forRealsies',
      )(userId);
      if (!response.ok) {
        throw new Error(
          `DELETE /users failed (${response.status}): ${await response.text()}`,
        );
      }
      return response;
    },
    onSuccess: async response => {
      //* The response is the remaining users
      await updateCacheOnSuccess(
        userOptions().queryKey,
        UserListSchema.parse,
        queryClient,
      )(response);
      notifications.show({type: 'success', message: 'Account deleted'});
      setConfirmOpen(false);
      onClose();
      //* The page you were on was your own profile, which no longer exists.
      void navigate(`/${HOME_URL}`);
      //* The server logs you out when it deletes the account.
      setActiveUser(null);
    },
    onError: onMutateError('Failed to delete account', notifications),
  });

  const handleLogout = () => {
    logout()
      .then(() => {
        notifications.show({type: 'success', message: 'Logged out'});
        onClose();
      })
      .catch((error: unknown) => {
        errorToConsole(error);
        notifications.show({type: 'error', message: "Couldn't log out"});
      });
  };

  return (
    <>
      <Section title="Account">
        <ActionRow
          action={
            <Button onClick={handleLogout} variant="outlined">
              Log out
            </Button>
          }
          description="Sign out of Oscar Tracker on this device."
          title="Log out"
        />
        <ActionRow
          action={
            <Button
              color="error"
              onClick={() => setConfirmOpen(true)}
              variant="outlined">
              Delete
            </Button>
          }
          description="Permanently remove your account and everything you've tracked."
          title="Delete account"
        />
      </Section>
      <Dialog
        aria-labelledby="delete-account-title"
        maxWidth="xs"
        onClose={() => {
          if (!deletion.isPending) setConfirmOpen(false);
        }}
        open={confirmOpen}>
        <DialogTitle id="delete-account-title">
          Delete your account?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            This permanently deletes your account, your watchlist and your watch
            history. It can&apos;t be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{px: 3, pb: 2}}>
          <Button
            disabled={deletion.isPending}
            onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            color="error"
            disabled={deletion.isPending}
            onClick={() => deletion.mutate(activeUserId)}
            variant="contained">
            {deletion.isPending ? 'Deleting…' : 'Delete account'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
