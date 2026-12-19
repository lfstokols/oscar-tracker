import {z} from 'zod';
import {CategoryType, Grouping, WatchStatus} from './Enums';

// * Primitive Schemas
export const RawWatchStatusSchema = z.enum(['seen', 'todo']);
export const GroupingSchema = z.nativeEnum(Grouping);
export const MovieIdSchema = z
  .string()
  .regex(/^mov_[a-zA-Z0-9]{6}$/)
  .brand<'MovieId'>();
export const UserIdSchema = z
  .string()
  .regex(/usr_[a-zA-Z0-9]{6}/)
  .brand<'UserId'>();
export const CategoryIdSchema = z.nativeEnum(CategoryType);

// * Primitive Types
export type MovieId = z.infer<typeof MovieIdSchema>;
export type UserId = z.infer<typeof UserIdSchema>;
export type CategoryId = z.infer<typeof CategoryIdSchema>;
export type RawWatchStatus = z.infer<typeof RawWatchStatusSchema>;

// * Object Schemas
export const UserSchema = z.object({
  id: UserIdSchema,
  username: z.string(),
});

export const UserProfileSchema = UserSchema.extend({
  propic: z.string().url().nullable(),
});

export const MovieSchema = z
  .object({
    id: MovieIdSchema,
    title: z.string(),
    mainTitle: z.string(),
    subtitle: z.string(),
    ImdbId: z.string().nullable(),
    movieDbId: z.number().nullable(),
    runtime_hours: z.string().nullable(),
    runtime_minutes: z.number().nullable(),
    numNoms: z.number().gte(1),
    isShort: z.boolean(),
    posterPath: z
      .string()
      .regex(/^\/[0-9a-zA-Z]*\.jpg$/)
      .nullable(),
  })
  .passthrough();

export const NomSchema = z.object({
  movieId: MovieIdSchema,
  categoryId: CategoryIdSchema,
  note: z.string().nullable().default(''),
  isWinner: z.boolean().default(false),
});

export const CategorySchema = z.object({
  id: CategoryIdSchema,
  shortName: z.string(),
  fullName: z.string(),
  hasNote: z.boolean(),
  isShort: z.boolean(),
  grouping: GroupingSchema,
  maxNoms: z.number().refine(n => n === 5 || n === 10, {
    message: 'Number must be 5 or 10',
  }),
});

export const WatchNoticeSchema = z.object({
  userId: UserIdSchema,
  movieId: MovieIdSchema,
  status: RawWatchStatusSchema.transform(status => {
    return status === RawWatchStatusSchema.enum['seen']
      ? WatchStatus.seen
      : // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        status === RawWatchStatusSchema.enum['todo']
        ? WatchStatus.todo
        : WatchStatus.blank;
  }),
});

// * Object Types
export type WatchNotice = z.infer<typeof WatchNoticeSchema>;
export type User = z.infer<typeof UserSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type Movie = z.infer<typeof MovieSchema>;
export type Nom = z.infer<typeof NomSchema>;
export type Category = z.infer<typeof CategorySchema>;

// * Collection Schemas
export const NomListSchema = z
  .array(NomSchema)
  .describe('A list of nominations');
export const UserListSchema = z.array(UserSchema).describe('A list of users');
export const MovieListSchema = z
  .array(MovieSchema)
  .describe('A list of movies');
export const CategoryListSchema = z
  .array(CategorySchema)
  .describe('A list of categories')
  .nonempty();
export const WatchListSchema = z
  .array(WatchNoticeSchema)
  .describe('A watchlist');

// * Collection Types
export type WatchList = z.infer<typeof WatchListSchema>;
export type UserList = z.infer<typeof UserListSchema>;
export type MovieList = z.infer<typeof MovieListSchema>;
export type NomList = z.infer<typeof NomListSchema>;
export type CategoryList = z.infer<typeof CategoryListSchema>;

// * Extended Schemas
export const MyUserDataSchema = UserSchema.extend({
  letterboxd: z.string().nullable(),
  email: z.string().email().nullable(),
  propic: z.string().url().nullable(),
});

// * Preferences (/api/users/preferences)
//* Missing keys get the defaults, matching the server's api_Preferences.
export const PreferencesSchema = z.object({
  shortsAreOneFilm: z.boolean().default(false),
  highlightAnimated: z.boolean().default(false),
  lockSeenToggle: z.boolean().default(false),
  hiddenColumns: z
    .object({legacy: z.array(z.string()).default([])})
    .default({legacy: []}),
  hiddenUsers: z.array(z.string()).default([]),
}) satisfies z.ZodType<Preferences, unknown>;
//* null = this account has never saved preferences on the server.
export const StoredPreferencesSchema = PreferencesSchema.nullable();

// * Login (/api/auth)
export const AuthMeSchema = z.object({
  user: UserSchema.nullable(),
  isAdmin: z.boolean(),
});
export type AuthUser = z.infer<typeof UserSchema>;

export const AuthResultSchema = z.object({
  status: z.enum(['logged_in', 'needs_username']),
  user: UserSchema.nullable().optional(),
});
export type AuthResult = z.infer<typeof AuthResultSchema>;

export const UserStatsSchema = z.object({
  id: UserIdSchema,
  numSeenFeature: z.number().nullable().default(0),
  numSeenShort: z.number().nullable().default(0),
  numTodoFeature: z.number().nullable().default(0),
  numTodoShort: z.number().nullable().default(0),
  seenWatchtime: z.number().nullable().default(0),
  todoWatchtime: z.number().nullable().default(0),
  numSeenMultinom: z.number().nullable().default(0),
  numTodoMultinom: z.number().nullable().default(0),
  numCatsSeen: z.number().nullable().default(0),
  numCatsTodo: z.number().nullable().default(0),
});
export const UserStatsListSchema = z
  .array(UserStatsSchema)
  .describe("A list of users' stats");

export type MyUserData = z.infer<typeof MyUserDataSchema>;
export type UserStats = z.infer<typeof UserStatsSchema>;
export type UserStatsList = z.infer<typeof UserStatsListSchema>;

export const HypotheticalityTupleSchema = z.object({
  seen: z.number(),
  todo: z.number(),
  total: z.number(),
});
export type HypotheticalityTuple = z.infer<typeof HypotheticalityTupleSchema>;

export const CategoryCompletionKeySchema = z.union([
  CategoryIdSchema,
  GroupingSchema,
]);
export type CategoryCompletionKey = z.infer<typeof CategoryCompletionKeySchema>;

//* partialRecord: zod 4's z.record with an enum key demands every key.
export const CategoryCompletionSchema = z.partialRecord(
  UserIdSchema,
  z.partialRecord(CategoryCompletionKeySchema, HypotheticalityTupleSchema),
);

export type CategoryCompletionData = z.infer<typeof CategoryCompletionSchema>;

// * Next Key Date Schema (for countdown)
export const NextKeyDateSchema = z.object({
  timestamp: z.string().transform(str => new Date(str)),
  description: z.string().nullable(),
});
export type NextKeyDate = z.infer<typeof NextKeyDateSchema>;

// * Goals (/api/goals), matching api_Goal on the server. No UI uses these yet.
//* A goal = a selector (which movies count) + a target (how much of them).
export const GoalIdSchema = z
  .string()
  .regex(/^gol_[0-9a-f]{6}$/)
  .brand<'GoalId'>();
export type GoalId = z.infer<typeof GoalIdSchema>;

export const GoalSelectorSchema = z.discriminatedUnion('type', [
  z.object({type: z.literal('all')}),
  z.object({
    type: z.literal('categories'),
    categories: z.array(CategoryIdSchema).nonempty(),
  }),
  z.object({type: z.literal('grouping'), grouping: GroupingSchema}),
  z.object({type: z.literal('min_noms'), n: z.number().int().min(1)}),
  z.object({type: z.literal('picks')}),
]);
export type GoalSelector = z.infer<typeof GoalSelectorSchema>;

export const GoalTargetSchema = z.discriminatedUnion('kind', [
  z.object({kind: z.literal('all'), value: z.null().optional()}),
  z.object({
    kind: z.enum(['movies', 'hours', 'categories']),
    value: z.number().int().positive(),
  }),
]);
export type GoalTarget = z.infer<typeof GoalTargetSchema>;

export const GoalTierSchema = z.enum(['main', 'stretch']);
export type GoalTier = z.infer<typeof GoalTierSchema>;

export const GoalProgressSchema = z.object({
  unit: z.enum(['movies', 'hours', 'categories']),
  seen: z.number(),
  available: z.number(),
  goal: z.number(),
  remaining: z.number(),
  complete: z.boolean(),
  //* Some counted movie has no runtime, so the hours are a lower bound.
  approximate: z.boolean(),
  //* Unseen movies; only filled for target 'all' (the to-do list's source).
  todoMovieIds: z.array(MovieIdSchema),
});
export type GoalProgress = z.infer<typeof GoalProgressSchema>;

export const GoalSchema = z.object({
  id: GoalIdSchema,
  userId: UserIdSchema,
  year: z.number().int(),
  label: z.string(),
  presetKey: z.string().nullable(),
  selector: GoalSelectorSchema,
  target: GoalTargetSchema,
  tier: GoalTierSchema,
  dropped: z.boolean(),
  createdAt: z.string().transform(str => new Date(str)),
  progress: GoalProgressSchema,
});
export type Goal = z.infer<typeof GoalSchema>;
export const GoalListSchema = z.array(GoalSchema);

//* Bodies for POST /api/goals and PATCH /api/goals/{id}.
export type GoalCreateRequest = {
  year: number;
  label: string;
  selector: GoalSelector;
  target: GoalTarget;
  tier?: GoalTier;
  presetKey?: string | null;
};
export type GoalUpdateRequest = {
  label?: string;
  tier?: GoalTier;
  dropped?: boolean;
};
