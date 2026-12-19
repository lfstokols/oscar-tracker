import {Box, Button, Typography} from '@mui/material';
import {useSuspenseQuery} from '@tanstack/react-query';
import {Suspense} from 'react';
import {ErrorBoundary} from 'react-error-boundary';
import {Link as RouterLink, useParams} from 'react-router-dom';
import AppErrorScreen from '../../components/AppErrorScreen';
import DefaultTabContainer from '../../components/DefaultTabContainer';
import {LoadScreen} from '../../components/LoadScreen';
import {MOVIES_URL} from '../../config/GlobalConstants';
import MoviePage from '../../features/movie_info/MoviePage';
import {movieOptions, yearsOptions} from '../../hooks/dataOptions';
import {useOscarAppContext} from '../../providers/AppContext';

//* Full-page view of a single movie, at /movie/:year/:movieId
export default function IndividualMoviePage(): React.ReactElement {
  return (
    <ErrorBoundary fallback={<AppErrorScreen isFullScreen={false} />}>
      <Suspense fallback={<LoadScreen />}>
        <DefaultTabContainer>
          <MoviePageLoader />
        </DefaultTabContainer>
      </Suspense>
    </ErrorBoundary>
  );
}

function MoviePageLoader(): React.ReactElement {
  const params = useParams();
  const urlYear = parseInt(params.year ?? '');
  const {year: contextYear} = useOscarAppContext();
  const {data: years} = useSuspenseQuery(yearsOptions());

  if (!years.includes(urlYear)) {
    return <MovieNotFound />;
  }
  //* The app context picks the year up from the URL in an effect,
  //* so it can lag a render behind. Child components read the context year.
  if (contextYear !== urlYear) {
    return <LoadScreen />;
  }
  return <MovieLookup movieId={params.movieId ?? ''} year={urlYear} />;
}

function MovieLookup({
  movieId,
  year,
}: {
  movieId: string;
  year: number;
}): React.ReactElement {
  const {data: movies} = useSuspenseQuery(movieOptions(year));
  const movie = movies.find(m => m.id === movieId);
  if (!movie) {
    return <MovieNotFound year={year} />;
  }
  return <MoviePage movie={movie} />;
}

function MovieNotFound({year}: {year?: number}): React.ReactElement {
  const homeUrl = year ? `/${MOVIES_URL}/${year}` : `/${MOVIES_URL}`;
  return (
    <Box sx={{p: 4, textAlign: 'center'}}>
      <Typography sx={{mb: 2}} variant="h5">
        Movie not found
      </Typography>
      <Typography color="text.secondary" sx={{mb: 3}}>
        {year
          ? `This movie isn't among the ${year} nominees.`
          : "We don't have nominations for that year."}
      </Typography>
      <Button component={RouterLink} to={homeUrl} variant="contained">
        Back to movies
      </Button>
    </Box>
  );
}
