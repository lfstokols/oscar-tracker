import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import {useSuspenseQueries} from '@tanstack/react-query';
import {Suspense, useState} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import UserAvatarWrapper from '../../components/userAvatar';
import {MOVIE_PAGE_URL} from '../../config/GlobalConstants';
import {SEEN_COLOR, TODO_COLOR} from '../../config/StyleChoices';
import {
  categoryOptions,
  movieOptions,
  nomOptions,
  watchlistOptions,
} from '../../hooks/dataOptions';
import {useOscarAppContext} from '../../providers/AppContext';
import {Movie, User} from '../../types/APIDataSchema';
import {grouping_display_names} from '../../types/Enums';
import {getCategoryIcon, getGroupingColor} from '../../utils/CategoryMetadata';
import PosterImage from '../movie_info/common/PosterImage';
import EditProfileDialog from '../userModal/EditProfileDialog';
import {
  GroupProgress,
  Tally,
  UserYearSummary,
  formatMinutes,
  summarizeUserYear,
} from './userPageStats';

type Props = {user: User};

export default function UserPage({user}: Props): React.ReactElement {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 1100,
        display: 'flex',
        flexDirection: 'column',
        p: {xs: 1, sm: 2, md: 3},
      }}>
      <Stack spacing={3}>
        <UserHeaderCard user={user} />
        <Suspense fallback={<UserPageSkeleton />}>
          <UserPageContent user={user} />
        </Suspense>
      </Stack>
    </Box>
  );
}

function UserPageContent({user}: Props): React.ReactElement {
  const {year} = useOscarAppContext();
  const [moviesQ, nomsQ, categoriesQ, watchlistQ] = useSuspenseQueries({
    queries: [
      movieOptions(year),
      nomOptions(year),
      categoryOptions(year),
      watchlistOptions(year),
    ],
  });
  const summary = summarizeUserYear(
    user.id,
    moviesQ.data,
    nomsQ.data,
    categoriesQ.data,
    watchlistQ.data,
  );

  return (
    <>
      <ProgressCard summary={summary} />
      <CategoryProgressCard groups={summary.groups} />
      <FilmListsCard summary={summary} />
    </>
  );
}

// * Header // *

function UserHeaderCard({user}: Props): React.ReactElement {
  const {activeUserId, year} = useOscarAppContext();
  const isMe = activeUserId === user.id;
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <Card>
      <CardContent>
        <Stack alignItems="center" direction="row" gap={2}>
          <Box
            sx={{'& .MuiAvatar-root': {width: 72, height: 72, fontSize: 32}}}>
            <UserAvatarWrapper userId={user.id} username={user.username} />
          </Box>
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Typography noWrap sx={{fontWeight: 'bold'}} variant="h4">
              {user.username}
            </Typography>
            <Typography color="text.secondary">
              {year} nominees{isMe ? ' · this is you' : ''}
            </Typography>
          </Box>
          {!!isMe && (
            <>
              <Button
                onClick={() => {
                  setIsEditOpen(true);
                }}
                startIcon={<EditIcon />}
                variant="outlined">
                Edit profile
              </Button>
              <EditProfileDialog
                onClose={() => {
                  setIsEditOpen(false);
                }}
                open={isEditOpen}
              />
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

// * Overall progress // *

function ProgressCard({summary}: {summary: UserYearSummary}) {
  const {films, features, shorts, multinoms, categoriesComplete, watchtime} =
    summary;
  return (
    <Card>
      <CardContent>
        <Typography sx={{fontWeight: 'bold'}} variant="h5">
          Seen {films.seen} of {films.total} nominated films
        </Typography>
        <Typography color="text.secondary" sx={{mb: 1.5}}>
          {films.todo > 0
            ? `${films.todo} more on the watchlist`
            : 'Nothing on the watchlist'}
          {watchtime.total - watchtime.seen > 0 &&
            ` · ${formatMinutes(watchtime.total - watchtime.seen)} of nominees still unseen`}
        </Typography>
        <StackedBar height={14} tally={films} />
        <Legend />
        <Box
          sx={{
            mt: 2,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: 2,
          }}>
          <StatTile label="Feature films" tally={features} />
          <StatTile label="Short films" tally={shorts} />
          <StatTile label="Multi-nominees" tally={multinoms} />
          <StatTile
            label="Categories fully seen"
            tally={categoriesComplete}
            todoLabel="covered by watchlist"
          />
          <StatTile
            format={formatMinutes}
            label="Watch time"
            tally={watchtime}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

function StatTile({
  format = String,
  label,
  tally,
  todoLabel = 'on watchlist',
}: {
  format?: (n: number) => string;
  label: string;
  tally: Tally;
  todoLabel?: string;
}) {
  return (
    <Box>
      <Typography color="text.secondary" variant="body2">
        {label}
      </Typography>
      <Typography sx={{fontWeight: 'bold'}} variant="h6">
        {format(tally.seen)}
        <Typography color="text.secondary" component="span">
          {' / '}
          {format(tally.total)}
        </Typography>
      </Typography>
      <StackedBar height={6} tally={tally} />
      {tally.todo > 0 && (
        <Typography sx={{color: TODO_COLOR, mt: 0.5}} variant="caption">
          +{format(tally.todo)} {todoLabel}
        </Typography>
      )}
    </Box>
  );
}

//* Seen (green) then planned (orange) on a grey track
const UNMARKED_TRACK_COLOR = 'action.selected';

function StackedBar({height, tally}: {height: number; tally: Tally}) {
  const pct = (n: number) => (tally.total > 0 ? (100 * n) / tally.total : 0);
  return (
    <Box
      aria-label={`${tally.seen} seen, ${tally.todo} on watchlist, of ${tally.total}`}
      role="img"
      sx={{
        display: 'flex',
        height,
        borderRadius: height / 2,
        overflow: 'hidden',
        bgcolor: UNMARKED_TRACK_COLOR,
      }}>
      <Box sx={{width: `${pct(tally.seen)}%`, bgcolor: SEEN_COLOR}} />
      <Box
        sx={{width: `${pct(tally.todo)}%`, bgcolor: TODO_COLOR, opacity: 0.8}}
      />
    </Box>
  );
}

function Legend() {
  const items = [
    {color: SEEN_COLOR, label: 'Seen'},
    {color: TODO_COLOR, label: 'On watchlist'},
    {color: UNMARKED_TRACK_COLOR, label: 'Not marked'},
  ];
  return (
    <Stack direction="row" gap={2} sx={{mt: 1}}>
      {items.map(item => (
        <Stack key={item.label} alignItems="center" direction="row" gap={0.5}>
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              bgcolor: item.color,
            }}
          />
          <Typography color="text.secondary" variant="caption">
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// * By category // *

function CategoryProgressCard({groups}: {groups: GroupProgress[]}) {
  return (
    <Card>
      <CardContent>
        <Typography sx={{fontWeight: 'bold', mb: 2}} variant="h6">
          By category
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 3,
          }}>
          {groups.map(group => (
            <Box key={group.grouping}>
              <Typography
                sx={{
                  color: getGroupingColor(group.grouping),
                  fontWeight: 'bold',
                  mb: 1,
                }}
                variant="subtitle2">
                {grouping_display_names[group.grouping]}
              </Typography>
              <Stack spacing={1}>
                {group.categories.map(c => (
                  <Tooltip
                    key={c.category.id}
                    placement="top-start"
                    title={`${c.category.fullName}: ${c.seen} seen, ${c.todo} on watchlist, ${c.total - c.seen - c.todo} not marked`}>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '20px 1fr 90px 36px',
                        alignItems: 'center',
                        gap: 1,
                      }}>
                      {getCategoryIcon(c.category, 'small')}
                      <Typography noWrap variant="body2">
                        {c.category.shortName}
                      </Typography>
                      <StackedBar height={6} tally={c} />
                      <Typography
                        sx={{
                          textAlign: 'right',
                          fontWeight: c.seen === c.total ? 'bold' : undefined,
                          color: c.seen === c.total ? SEEN_COLOR : undefined,
                        }}
                        variant="body2">
                        {c.seen}/{c.total}
                      </Typography>
                    </Box>
                  </Tooltip>
                ))}
              </Stack>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

// * Film lists // *

type ListKey = 'todo' | 'seen' | 'unmarked';

const LIST_LABELS: Record<ListKey, string> = {
  todo: 'On watchlist',
  seen: 'Seen',
  unmarked: 'Not marked',
};

const EMPTY_MESSAGES: Record<ListKey, string> = {
  todo: 'Nothing on the watchlist.',
  seen: "Hasn't marked anything as seen yet.",
  unmarked: 'Every nominee has been marked.',
};

function FilmListsCard({summary}: {summary: UserYearSummary}) {
  const [tab, setTab] = useState<ListKey>(
    summary.todo.length > 0 ? 'todo' : 'seen',
  );
  const movies = summary[tab];
  return (
    <Card>
      <CardContent>
        <Tabs
          onChange={(_, value: ListKey) => {
            setTab(value);
          }}
          scrollButtons="auto"
          sx={{mb: 2}}
          value={tab}
          variant="scrollable">
          {(['todo', 'seen', 'unmarked'] as const).map(key => (
            <Tab
              key={key}
              label={`${LIST_LABELS[key]} (${summary[key].length})`}
              value={key}
            />
          ))}
        </Tabs>
        {movies.length === 0 ? (
          <Typography color="text.secondary">{EMPTY_MESSAGES[tab]}</Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
              gap: 2,
            }}>
            {movies.map(movie => (
              <PosterTile key={movie.id} movie={movie} />
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

function PosterTile({movie}: {movie: Movie}) {
  const {year} = useOscarAppContext();
  return (
    <Box
      component={RouterLink}
      sx={{
        color: 'inherit',
        textDecoration: 'none',
        '&:hover .poster-title': {textDecoration: 'underline'},
      }}
      to={`/${MOVIE_PAGE_URL}/${year}/${movie.id}`}>
      <PosterImage height={150} movie={movie} width={100} />
      <Typography
        className="poster-title"
        sx={{
          mt: 0.5,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
        variant="body2">
        {movie.title}
      </Typography>
      <Typography color="text.secondary" variant="caption">
        {movie.numNoms} nomination{movie.numNoms === 1 ? '' : 's'}
      </Typography>
    </Box>
  );
}

function UserPageSkeleton() {
  return (
    <Stack spacing={3}>
      <Skeleton height={220} variant="rounded" />
      <Skeleton height={320} variant="rounded" />
      <Skeleton height={400} variant="rounded" />
    </Stack>
  );
}
