import {DeleteForever} from '@mui/icons-material';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import * as React from 'react';
import {Link as RouterLink} from 'react-router-dom';
import DefaultCatcher from '../../components/LoadScreen';
import UserAvatar from '../../components/userAvatar';
import {USER_PAGE_URL} from '../../config/GlobalConstants';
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
import TitleLine, {Divider, boxStyle, boxStyleMobile} from './Common';
import EditableTextField from './EditableTextField';
import UserDataField from './UserDataField';
import LetterboxdField from './letterboxd/LetterboxdField';
import useUpdateUserMutation from './useUpdateUserMutation';

type Props = {
  closer: () => void;
};

export default function UserProfile({closer}: Props) {
  const isMobile = useIsMobile();
  const {setActiveUser, logout, activeUserId, activeUsername, year} =
    useOscarAppContext();
  if (!activeUserId || !activeUsername) {
    throw new Error(
      `Opened full user profile, even though activeUserId or activeUsername is null.
      activeUserId: ${activeUserId}, activeUsername: ${activeUsername}`,
    );
  }
  const notifications = useNotifications();
  const queryClient = useQueryClient();
  const deletionMutation = useMutation({
    mutationFn: deleteUserMutationFn(activeUserId, 'forRealsies'),
    onSuccess: () => {
      updateCacheOnSuccess(
        userOptions().queryKey,
        UserListSchema.parse,
        queryClient,
      );
      //* The server logs you out when it deletes the account.
      setActiveUser(null);
    },
    onError: onMutateError('Failed to delete account', notifications),
  });
  const handleLogout = () => {
    logout()
      .then(() => {
        notifications.show({type: 'success', message: 'Logged out'});
        closer();
      })
      .catch((error: unknown) => {
        errorToConsole(error);
        notifications.show({type: 'error', message: "Couldn't log out"});
      });
  };
  const [deleteDialogIsOpen, setDeleteDialogIsOpen] = React.useState(false);
  const handleCloseDeleteDialog = () => {
    setDeleteDialogIsOpen(false);
  };
  const handleDelete = () => {
    setDeleteDialogIsOpen(true);
  };
  const handleDeleteConfirmed = () => {
    deletionMutation.mutate(activeUserId);
    if (deletionMutation.isSuccess) {
      notifications.show({
        type: 'success',
        message: 'Account deleted',
      });
      setDeleteDialogIsOpen(false);
      closer();
    }
  };

  return (
    <Stack direction="column" justifyContent="space-around">
      <Stack direction="row" gap={1} justifyContent="center">
        <div style={{marginTop: '2px'}}>
          <UserAvatar userId={activeUserId} username={activeUsername} />
        </div>
        <TitleLine title={activeUsername} />
      </Stack>
      <Box component="menu" sx={isMobile ? boxStyleMobile : boxStyle}>
        <DefaultCatcher>
          <UsernameField />
          <EmailField />
          <LetterboxdField />
        </DefaultCatcher>
      </Box>
      <Button
        component={RouterLink}
        onClick={closer}
        size="small"
        sx={{alignSelf: 'center', mt: 1}}
        to={`/${USER_PAGE_URL}/${year}/${activeUserId}`}
        variant="outlined">
        View my page
      </Button>
      <Divider />
      <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        <Typography sx={{textAlign: 'center'}}>Preferences:</Typography>
        <List sx={{width: '100%', maxWidth: 360, bgcolor: 'background.paper'}}>
          <Preference
            text="Treat each 'shorts' category as a single film when calculating cumulative stats"
            whichPref="shortsAreOneFilm"
          />
          <Preference
            text="Highlight 'Best Animated Film' nominees in the main table"
            whichPref="highlightAnimated"
          />
          <Preference
            text="Disallow manual marking movies as 'seen' (giving letterboxd full control)"
            whichPref="lockSeenToggle"
          />
        </List>
      </Box>
      <Divider />
      <Stack spacing={4}>
        <Button
          color="warning"
          onClick={handleLogout}
          size="small"
          sx={{width: '100%'}}
          variant="outlined">
          Logout
        </Button>
        <Button
          color="error"
          onClick={handleDelete}
          size="small"
          sx={{width: '100%'}}
          variant="outlined">
          <DeleteForever sx={{marginRight: 1}} />
          Delete Account
          <DeleteForever sx={{marginLeft: 1}} />
        </Button>
      </Stack>
      <Dialog onClose={handleCloseDeleteDialog} open={deleteDialogIsOpen}>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete your account? This action is
            irreversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
          <Button onClick={handleDeleteConfirmed}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

function Preference({
  text,
  whichPref,
}: {
  text: string;
  whichPref: keyof Preferences;
}): React.ReactElement {
  const {preferences, setPreferences} = useOscarAppContext();
  const [prefState, setPrefState] = [
    preferences[whichPref],
    (newValue: boolean) => {
      setPreferences({...preferences, [whichPref]: newValue});
    },
  ];
  if (typeof prefState !== 'boolean') {
    errorToConsole(
      `Preference ${whichPref} is not a boolean, it can't be set with a checkbox`,
    );
    throw new Error(
      `Preference ${whichPref} is not a boolean: ${JSON.stringify(prefState)}`,
    );
  }
  const handleToggle = () => {
    setPrefState(!prefState);
  };

  return (
    <ListItem key={whichPref} disablePadding>
      <ListItemButton dense onClick={handleToggle} role={undefined}>
        <ListItemIcon>
          <Checkbox
            checked={prefState}
            disableRipple
            edge="end"
            inputProps={{'aria-labelledby': whichPref}}
            tabIndex={-1}
          />
        </ListItemIcon>
        <ListItemText id={whichPref} primary={text} />
      </ListItemButton>
    </ListItem>
  );
}

function UsernameField() {
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Loading username field with no active user. How?');
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));
  const mutation = useUpdateUserMutation('Failed to update username.');
  return (
    <UserDataField
      editableComponent={EditableTextField}
      editableComponentProps={{
        label: 'Username',
        initialValue: data.username,
        validate: (value: string) =>
          value === '' ? 'Username cannot be empty' : null,
        onSubmit: (value: string) => mutation.mutate({username: value}),
      }}
      label="Username"
      localValue={
        mutation.isPending ? mutation.variables.username : data.username
      }
      remoteValue={data.username}
    />
  );
}

// * Email is what you log in with, so it isn't editable here: changing it would
// * need its own verification step.
function EmailField() {
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Loading email field with no active user. How?');
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));
  return (
    <Stack alignItems="fill" direction="row">
      <Typography
        sx={{width: '250px', position: 'relative', bottom: '6px'}}
        variant="h6">
        Email:
      </Typography>
      <Typography sx={{width: '200px'}} variant="body1">
        {data.email ?? 'Not Set'}
      </Typography>
    </Stack>
  );
}
