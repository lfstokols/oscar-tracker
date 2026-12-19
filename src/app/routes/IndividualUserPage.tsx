import {Box, Button, Typography} from '@mui/material';
import {useSuspenseQuery} from '@tanstack/react-query';
import {Suspense} from 'react';
import {ErrorBoundary} from 'react-error-boundary';
import {Link as RouterLink, useParams} from 'react-router-dom';
import AppErrorScreen from '../../components/AppErrorScreen';
import DefaultTabContainer from '../../components/DefaultTabContainer';
import {LoadScreen} from '../../components/LoadScreen';
import {BY_USER_URL} from '../../config/GlobalConstants';
import UserPage from '../../features/user_page/UserPage';
import {userOptions, yearsOptions} from '../../hooks/dataOptions';
import {useOscarAppContext} from '../../providers/AppContext';

//* Full-page view of a single user, at /user/:year/:userId
export default function IndividualUserPage(): React.ReactElement {
  return (
    <ErrorBoundary fallback={<AppErrorScreen isFullScreen={false} />}>
      <Suspense fallback={<LoadScreen />}>
        <DefaultTabContainer>
          <UserPageLoader />
        </DefaultTabContainer>
      </Suspense>
    </ErrorBoundary>
  );
}

function UserPageLoader(): React.ReactElement {
  const params = useParams();
  const urlYear = parseInt(params.year ?? '');
  const {year: contextYear} = useOscarAppContext();
  const {data: years} = useSuspenseQuery(yearsOptions());
  const {data: users} = useSuspenseQuery(userOptions());

  //* Check the user list first: /users/profile errors on an unknown id
  const user = users.find(u => u.id === params.userId);
  if (!user) {
    return <UserNotFound message="We couldn't find that user." />;
  }
  if (!years.includes(urlYear)) {
    return <UserNotFound message="We don't have nominations for that year." />;
  }
  //* The app context picks the year up from the URL in an effect,
  //* so it can lag a render behind. Child components read the context year.
  if (contextYear !== urlYear) {
    return <LoadScreen />;
  }
  return <UserPage user={user} />;
}

function UserNotFound({message}: {message: string}): React.ReactElement {
  return (
    <Box sx={{p: 4, textAlign: 'center'}}>
      <Typography sx={{mb: 2}} variant="h5">
        User not found
      </Typography>
      <Typography color="text.secondary" sx={{mb: 3}}>
        {message}
      </Typography>
      <Button component={RouterLink} to={`/${BY_USER_URL}`} variant="contained">
        Back to leaderboard
      </Button>
    </Box>
  );
}
