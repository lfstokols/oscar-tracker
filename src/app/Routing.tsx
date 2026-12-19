import {Navigate, Route, Routes} from 'react-router-dom';
import AppErrorScreen from '../components/AppErrorScreen';
import {
  ABOUT_URL,
  BY_CATEGORY_URL,
  BY_USER_URL,
  HOME_URL,
  LEGACY_URL,
  MOVIES_URL,
  MOVIE_PAGE_URL,
  USER_PAGE_URL,
} from '../config/GlobalConstants';
import App from './App';
import AboutPage from './routes/AboutPage';
import CategoryTab from './routes/CategoryTab';
import HomeTab from './routes/HomeTab';
import IndividualMoviePage from './routes/IndividualMoviePage';
import IndividualUserPage from './routes/IndividualUserPage';
import LegacyTab from './routes/LegacyTab';
import UserTab from './routes/UserTab';

const TAB_MAPS = {
  [MOVIES_URL]: HomeTab,
  [LEGACY_URL]: LegacyTab,
  [BY_USER_URL]: UserTab,
  [BY_CATEGORY_URL]: CategoryTab,
};

function routeFills(
  url: string,
  Tab: () => React.ReactElement,
): React.ReactElement[] {
  return [
    <Route key={url + '_year'} element={<Tab />} path={`/${url}/:year`} />,
    <Route key={url + '_no_year'} element={<Tab />} path={`/${url}`} />,
  ];
}

export default function Routing() {
  return (
    <Routes>
      <Route element={<Navigate to={`/${HOME_URL}`} />} path="/" />
      <Route element={<App />}>
        {Object.entries(TAB_MAPS).map(([url, tab]) => routeFills(url, tab))}
        {/* Year comes before the movie id: useYearState swaps the first 4-digit
            run in the path when the year changes, and movie ids can contain one. */}
        <Route
          element={<IndividualMoviePage />}
          path={`/${MOVIE_PAGE_URL}/:year/:movieId`}
        />
        {/* Same rule as the movie page: user ids can contain a 4-digit run. */}
        <Route
          element={<IndividualUserPage />}
          path={`/${USER_PAGE_URL}/:year/:userId`}
        />
        <Route element={<AboutPage />} path={`/${ABOUT_URL}`} />
        <Route element={<AppErrorScreen isFullScreen />} path="*" />
      </Route>
    </Routes>
  );
}
