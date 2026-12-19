import {Button, Chip, IconButton} from '@mui/material';
import * as React from 'react';
import {useState} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import UserAvatar from '../../components/userAvatar';
import {USER_PAGE_URL} from '../../config/GlobalConstants';
import {useIsMobile} from '../../hooks/useIsMobile';
import {useOscarAppContext} from '../../providers/AppContext';
import LoginDialog from '../login/LoginDialog';
import {getMagicLink} from '../login/magicLink';

//* Logged out: a Login button that opens the login dialog.
//* Logged in: your name and avatar, linking to your user page (where you can
//* edit your profile).
export default function UserButton(): React.ReactElement {
  const {activeUserId, activeUsername, year} = useOscarAppContext();
  const isLoggedIn = activeUserId !== null;
  //* Arriving from a login email's link opens the login dialog with the code filled in.
  const [magicLink] = useState(() => (isLoggedIn ? null : getMagicLink()));
  const [isLoginOpen, setIsLoginOpen] = useState(magicLink !== null);
  const isMobile = useIsMobile();

  if (!isLoggedIn) {
    return (
      <>
        <Button
          onClick={() => setIsLoginOpen(true)}
          sx={{mr: 1}}
          variant="contained">
          Login
        </Button>
        <LoginDialog
          closeModal={() => setIsLoginOpen(false)}
          magicLink={magicLink}
          open={isLoginOpen}
        />
      </>
    );
  }
  const profileUrl = `/${USER_PAGE_URL}/${year}/${activeUserId}`;
  const avatar = (
    <UserAvatar userId={activeUserId} username={activeUsername ?? ' '} />
  );
  return isMobile ? (
    <IconButton
      aria-label="Your profile"
      color="secondary"
      component={RouterLink}
      to={profileUrl}>
      {avatar}
    </IconButton>
  ) : (
    <Chip
      aria-label="Your profile"
      avatar={avatar}
      clickable
      color="secondary"
      component={RouterLink}
      label={activeUsername}
      to={profileUrl}
    />
  );
}
