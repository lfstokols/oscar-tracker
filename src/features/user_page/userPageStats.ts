import {
  Category,
  CategoryList,
  Movie,
  MovieList,
  NomList,
  UserId,
  WatchList,
} from '../../types/APIDataSchema';
import {Grouping, WatchStatus} from '../../types/Enums';

//* Seen / planned ("todo") / total counts. Seen and planned never overlap.
export type Tally = {seen: number; todo: number; total: number};

export type CategoryProgress = {category: Category} & Tally;

export type GroupProgress = {
  grouping: Grouping;
  categories: CategoryProgress[];
};

export type UserYearSummary = {
  films: Tally;
  features: Tally;
  shorts: Tally;
  multinoms: Tally;
  //* Categories where the user has seen every nominee
  categoriesComplete: Tally;
  //* Minutes. Films without a runtime count as 0.
  watchtime: Tally;
  groups: GroupProgress[];
  seen: Movie[];
  todo: Movie[];
  unmarked: Movie[];
};

export function runtimeInMinutes(movie: Movie): number {
  const hours = parseInt(movie.runtime_hours ?? '0') || 0;
  return hours * 60 + (movie.runtime_minutes ?? 0);
}

//* "14h 20m", "45m", "0m"
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function tally(
  movies: Movie[],
  statusOf: (m: Movie) => WatchStatus,
  weight: (m: Movie) => number = () => 1,
): Tally {
  const result = {seen: 0, todo: 0, total: 0};
  for (const movie of movies) {
    const w = weight(movie);
    result.total += w;
    const status = statusOf(movie);
    if (status === WatchStatus.seen) result.seen += w;
    if (status === WatchStatus.todo) result.todo += w;
  }
  return result;
}

//* Most nominations first, then alphabetical
function byNomsThenTitle(a: Movie, b: Movie): number {
  return b.numNoms - a.numNoms || a.title.localeCompare(b.title);
}

export function summarizeUserYear(
  userId: UserId,
  movies: MovieList,
  nominations: NomList,
  categories: CategoryList,
  watchlist: WatchList,
): UserYearSummary {
  const statusById = new Map<string, WatchStatus>();
  for (const notice of watchlist) {
    if (notice.userId === userId) {
      statusById.set(notice.movieId, notice.status);
    }
  }
  const statusOf = (m: Movie) => statusById.get(m.id) ?? WatchStatus.blank;
  const movieById = new Map(movies.map(m => [m.id, m]));

  const categoryProgress: CategoryProgress[] = categories.map(category => {
    const nominees = new Set(
      nominations
        .filter(nom => nom.categoryId === category.id)
        .map(nom => nom.movieId),
    );
    const nomineeMovies = [...nominees]
      .map(id => movieById.get(id))
      .filter((m): m is Movie => m !== undefined);
    return {category, ...tally(nomineeMovies, statusOf)};
  });

  //* Grouping enum order is the app's display order
  const groups = Object.values(Grouping)
    .map(grouping => ({
      grouping,
      categories: categoryProgress.filter(
        c => c.category.grouping === grouping,
      ),
    }))
    .filter(g => g.categories.length > 0);

  const sorted = [...movies].sort(byNomsThenTitle);
  return {
    films: tally(movies, statusOf),
    features: tally(
      movies.filter(m => !m.isShort),
      statusOf,
    ),
    shorts: tally(
      movies.filter(m => m.isShort),
      statusOf,
    ),
    multinoms: tally(
      movies.filter(m => m.numNoms > 1),
      statusOf,
    ),
    categoriesComplete: {
      seen: categoryProgress.filter(c => c.total > 0 && c.seen === c.total)
        .length,
      todo: categoryProgress.filter(
        c => c.total > 0 && c.seen < c.total && c.seen + c.todo === c.total,
      ).length,
      total: categoryProgress.length,
    },
    watchtime: tally(movies, statusOf, runtimeInMinutes),
    groups,
    seen: sorted
      .filter(m => statusOf(m) === WatchStatus.seen)
      .sort((a, b) => a.title.localeCompare(b.title)),
    todo: sorted.filter(m => statusOf(m) === WatchStatus.todo),
    unmarked: sorted.filter(m => statusOf(m) === WatchStatus.blank),
  };
}
