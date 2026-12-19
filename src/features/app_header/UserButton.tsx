import {Button, Chip, IconButton} from '@mui/material';
import * as React from 'react';
import {useCallback, useState} from 'react';
import UserAvatar from '../../components/userAvatar';
import {useIsMobile} from '../../hooks/useIsMobile';
import {useOscarAppContext} from '../../providers/AppContext';
import {getMagicLink} from '../login/magicLink';
import ProfileScreen from '../userModal/ProfileScreen';

export default function UserButton(): React.ReactElement {
  // hooks
  const {activeUserId, activeUsername} = useOscarAppContext();
  const isLoggedIn = activeUserId !== null;
  //* Arriving from a login email's link opens the login dialog with the code filled in.
  const [magicLink] = useState(() => (isLoggedIn ? null : getMagicLink()));
  const [isProfileOpen, setIsProfileOpen] = useState(magicLink !== null);
  const isMobile = useIsMobile();

  const closeProfile = useCallback(() => {
    setIsProfileOpen(false);
  }, []);
  const openProfile = useCallback(() => {
    setIsProfileOpen(true);
  }, []);
  if (!isLoggedIn) {
    return (
      <>
        <Button onClick={openProfile} sx={{mr: 1}} variant="contained">
          Login
        </Button>
        <ProfileScreen
          closeModal={closeProfile}
          magicLink={magicLink}
          open={isProfileOpen}
        />
      </>
    );
  } else {
    const avatar = (
      <UserAvatar userId={activeUserId} username={activeUsername ?? ' '} />
    );
    // if (isMobile) {
    //   return <IconButton onClick={openProfile} />;
    // }
    return (
      <div style={{display: 'flex', alignItems: 'center'}}>
        {isMobile ? (
          <IconButton color="secondary" onClick={openProfile}>
            {avatar}
          </IconButton>
        ) : (
          <Chip
            avatar={avatar}
            color="secondary"
            label={activeUsername}
            onClick={openProfile}
          />
        )}
        <ProfileScreen closeModal={closeProfile} open={isProfileOpen} />
      </div>
    );
  }
}
