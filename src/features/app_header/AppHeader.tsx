import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import {Dispatch, SetStateAction, Suspense, useEffect, useRef} from 'react';
import OurWordmark from '../../components/OurWordmark';
import {SITE_HEADER_COLOR} from '../../config/StyleChoices';
import {useIsMobile} from '../../hooks/useIsMobile';
import {getUserIdFromCookie} from '../../utils/CookieManager';
import UserButton from './UserButton';
import YearSelector from './YearSelector';

type Props = {
  isDrawerPersistent: boolean;
  isDrawerOpen: boolean;
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
};

export default function AppHeader({
  isDrawerOpen,
  setIsDrawerOpen,
  isDrawerPersistent,
}: Props): React.ReactElement {
  const isMobile = useIsMobile();
  const appBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const appBar = appBarRef.current;
    if (!appBar) {
      return;
    }
    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty(
        '--app-header-height',
        `${appBar.offsetHeight}px`,
      );
    };

    //* Track the header's own size, not the window's: the toolbar changes
    //* height at the mobile breakpoint, after the resize event has fired
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(appBar);
    return () => observer.disconnect();
  }, []);

  return (
    <AppBar
      ref={appBarRef}
      position="sticky"
      sx={{
        backgroundColor: SITE_HEADER_COLOR,
        zIndex: theme => theme.zIndex.drawer + 1,
      }}>
      <Toolbar
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <Stack alignItems="center" direction="row">
          <IconButton
            aria-label="menu"
            color="inherit"
            edge="start"
            onClick={() =>
              setIsDrawerOpen(prevIsDrawerOpen => !prevIsDrawerOpen)
            }>
            {isDrawerPersistent && isDrawerOpen ? (
              <MenuOpenIcon />
            ) : (
              <MenuIcon />
            )}
          </IconButton>
          <OurWordmark mini={isMobile} />
        </Stack>
        <Stack alignItems="center" direction="row" gap="12px">
          {!isMobile && <YearSelector />}
          <Suspense
            fallback={
              <Avatar>{getUserIdFromCookie()?.charAt(0).toUpperCase()}</Avatar>
            }>
            <UserButton />
          </Suspense>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
