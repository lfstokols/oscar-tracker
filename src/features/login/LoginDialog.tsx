import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import Stack from '@mui/material/Stack';
import OurWordmark from '../../components/OurWordmark';
import XButton from '../../components/XButton';
import {useIsMobile} from '../../hooks/useIsMobile';
import LoginFlow from './LoginFlow';
import {MagicLink} from './magicLink';

type Props = {
  open: boolean;
  closeModal: () => void;
  magicLink?: MagicLink | null;
};

//* The logged-out header button's dialog. Logged-in users edit their profile
//* from their user page instead (EditProfileDialog).
export default function LoginDialog({open, closeModal, magicLink}: Props) {
  const isMobile = useIsMobile();
  return (
    <Dialog
      fullScreen={isMobile}
      onClose={closeModal}
      open={open}
      sx={{
        '& .MuiDialog-paper': {
          backgroundColor: 'background',
          borderRadius: isMobile ? '0' : '2ch',
        },
      }}>
      <Card
        color="primary"
        sx={{
          borderRadius: isMobile ? '0' : '2ch',
          padding: '12px',
          height: '100%',
        }}
        variant="outlined">
        <Stack alignItems="center" gap={4}>
          <XButton onClick={closeModal} />
          <OurWordmark />
          <LoginFlow magicLink={magicLink} onDone={closeModal} />
        </Stack>
      </Card>
    </Dialog>
  );
}
