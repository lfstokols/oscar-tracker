from datetime import datetime
from enum import Enum
from typing import Annotated, Literal, Optional, Union

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    RootModel,
    StringConstraints,
    model_validator,
)

import backend.types.my_types as my_types

type Primitive = str | bool | int | None

# * Special Primitives
MovieID = Annotated[str, StringConstraints(pattern=r"^mov_[0-9a-f]{6}$")]
UserID = Annotated[str, StringConstraints(pattern=r"^usr_[0-9a-f]{6}$")]
CategoryID = Annotated[str, StringConstraints(pattern=r"^cat_[a-z]{4}$")]
PosterPath = Annotated[str, StringConstraints(pattern=r"^/[0-9a-zA-Z]*\.jpg$")]


# * Enums


class Grouping_pyd(str, Enum):
    BIG_THREE = "big_three"
    ACTING = "acting"
    FILMKRAFT = "filmkraft"
    ART = "art"
    AUDIO = "audio"
    BEST_IN_CLASS = "best_in_class"
    SHORT = "short"


class Flavor(str, Enum):
    MOVIES = "movies"
    USERS = "users"
    NOMINATIONS = "nominations"
    WATCHLIST = "watchlist"
    CATEGORIES = "categories"


# * API Response Models
class api_User(BaseModel):
    id: UserID
    username: str
    propic: Optional[HttpUrl] = None


class api_Movie(BaseModel):
    id: MovieID = Field(validation_alias="movie_id")
    title: str
    mainTitle: str = Field(validation_alias="main_title")
    subtitle: str
    ImdbId: Optional[str] = Field(default=None, validation_alias="imdb_id")
    movieDbId: Optional[int] = Field(default=None, validation_alias="movie_db_id")
    runtime_hours: Optional[str] = None
    runtime_minutes: Optional[int] = None
    numNoms: int = Field(ge=1, validation_alias="num_noms")
    isShort: bool = Field(validation_alias="is_short")
    posterPath: Optional[str] = Field(default=None, validation_alias="poster_path")

    model_config = ConfigDict(from_attributes=True)


class api_Nom(BaseModel):
    movieId: MovieID
    categoryId: CategoryID
    note: Optional[str] = ""
    isWinner: bool = False


class api_Category(BaseModel):
    id: CategoryID
    shortName: str
    fullName: str
    hasNote: bool
    isShort: bool
    grouping: Grouping_pyd
    maxNoms: Literal[5, 10]


class api_WatchNotice(BaseModel):
    userId: UserID
    movieId: MovieID
    status: my_types.WatchStatus

    model_config = ConfigDict(use_enum_values=True)


# * Extended API Models
class api_MyUserData(api_User):
    letterboxd: Optional[str] = None
    email: Optional[EmailStr] = None
    propic: Optional[HttpUrl] = None


class api_HiddenColumns(BaseModel):
    legacy: list[str] = Field(default_factory=list)


class api_Preferences(BaseModel):
    """A user's settings, stored as JSON in users.preferences.

    Missing keys take these defaults (keep them in step with DEFAULT_PREFERENCES in
    src/config/GlobalConstants.ts) and unknown keys are dropped, so adding a
    preference needs no migration. Only shortsAreOneFilm affects anyone else: it
    sets how this user's shorts are counted. The rest are display settings."""

    model_config = ConfigDict(extra="ignore")

    shortsAreOneFilm: bool = False
    highlightAnimated: bool = False
    lockSeenToggle: bool = False
    hiddenColumns: api_HiddenColumns = Field(default_factory=api_HiddenColumns)
    hiddenUsers: list[str] = Field(default_factory=list)


class api_UpdateUserRequest(BaseModel):
    """Partial update of the active user's own data. Omitted fields are untouched;
    `letterboxd` may be sent as null to clear it. Email isn't here: it's what you
    log in with, so changing it would need its own verification step."""

    model_config = ConfigDict(extra="forbid")

    username: Optional[
        Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    ] = None
    letterboxd: Optional[str] = None

    @model_validator(mode="after")
    def _username_not_null(self) -> "api_UpdateUserRequest":
        if "username" in self.model_fields_set and self.username is None:
            raise ValueError("username cannot be cleared")
        return self


class api_UserStats(BaseModel):
    id: UserID
    numSeenShort: Optional[int] = Field(default=0)
    numSeenFeature: Optional[int] = Field(default=0)
    numTodoShort: Optional[int] = Field(default=0)
    numTodoFeature: Optional[int] = Field(default=0)
    numSeenMultinom: Optional[int] = Field(default=0)
    numTodoMultinom: Optional[int] = Field(default=0)
    numCatsSeen: Optional[int] = Field(default=0)
    numCatsTodo: Optional[int] = Field(default=0)
    seenWatchtime: Optional[int] = Field(default=0)
    todoWatchtime: Optional[int] = Field(default=0)


class api_UserStatsList(BaseModel):
    data: list[api_UserStats]
    total_count: int


CategoryCompletionKey = Annotated[
    Union[CategoryID, Grouping_pyd],
    "Valid keys for category completions",
]
countTypes = Literal["seen", "todo", "total"]


class api_CategoryCompletions(RootModel):
    root: dict[CategoryCompletionKey, dict[countTypes, int]]


class api_CategoryCompletionsDict(RootModel):
    root: dict[UserID, api_CategoryCompletions]


class api_NewUserResponse(BaseModel):
    userId: UserID
    users: list[api_User]


class api_NewWatchlistRequest(BaseModel):
    year: int
    movieIds: list[MovieID]
    status: my_types.WatchStatus


class api_NextKeyDate(BaseModel):
    timestamp: datetime
    description: str | None = None


class api_MovieDbRequest(BaseModel):
    """This will result in a request to api.themoviedb.org/3/{endpoint}?{params}"""

    endpoint: str
    """Everything after the 3/"""
    params: dict[str, str]


# * Goals (/api/goals)
# A goal is a selector (which movies count) plus a target (how much of them).
# Completion is never stored: it's recomputed from the watchlist on every read.
GoalID = Annotated[str, StringConstraints(pattern=r"^gol_[0-9a-f]{6}$")]
GoalLabel = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)
]


class SelectAll(BaseModel):
    """Every nominee of the year."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["all"] = "all"


class SelectCategories(BaseModel):
    """The nominees of these categories."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["categories"] = "categories"
    categories: list[CategoryID] = Field(min_length=1)


class SelectGrouping(BaseModel):
    """The nominees of every category in one grouping."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["grouping"] = "grouping"
    grouping: Grouping_pyd


class SelectMinNoms(BaseModel):
    """Movies with at least n nominations. n = 2 is the "multinom" score."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["min_noms"] = "min_noms"
    n: int = Field(ge=1)


class SelectPicks(BaseModel):
    """Movies the user hand-picked: marked todo now, or marked todo and then
    seen (known from watch_events, so only picks seen after that table's
    migration count)."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["picks"] = "picks"


GoalSelector = Annotated[
    Union[SelectAll, SelectCategories, SelectGrouping, SelectMinNoms, SelectPicks],
    Field(discriminator="type"),
]


class GoalTargetKind(str, Enum):
    ALL = "all"  # every selected movie
    MOVIES = "movies"  # N movies, in the user's units (shorts may be fractions)
    HOURS = "hours"  # N hours of runtime
    CATEGORIES = "categories"  # N categories fully seen


class GoalTarget(BaseModel):
    model_config = ConfigDict(extra="forbid", use_enum_values=True)

    kind: GoalTargetKind
    # Required for every kind but "all", which must leave it out.
    value: int | None = Field(default=None, gt=0)

    @model_validator(mode="after")
    def _value_matches_kind(self) -> "GoalTarget":
        if self.kind == GoalTargetKind.ALL and self.value is not None:
            raise ValueError("a target of 'all' takes no value")
        if self.kind != GoalTargetKind.ALL and self.value is None:
            raise ValueError(f"a target of '{self.kind}' needs a value")
        return self


class api_GoalCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    year: int
    label: GoalLabel
    selector: GoalSelector
    target: GoalTarget
    tier: my_types.GoalTier = my_types.GoalTier.MAIN
    # Which preset the goal was made from, for display only. The selector above
    # is what counts, so redefining a preset never changes existing goals.
    presetKey: str | None = None

    @model_validator(mode="after")
    def _categories_target_needs_categories(self) -> "api_GoalCreate":
        # A categories target counts whole categories, so the selector has to
        # name a set of categories, not an arbitrary set of movies.
        if self.target.kind == GoalTargetKind.CATEGORIES and isinstance(
            self.selector, (SelectMinNoms, SelectPicks)
        ):
            raise ValueError(
                "a 'categories' target needs an all, categories or grouping selector"
            )
        return self


class api_GoalUpdate(BaseModel):
    """Partial update. The selector and target can't change: a different goal
    is a new goal."""

    model_config = ConfigDict(extra="forbid")

    label: GoalLabel | None = None
    tier: my_types.GoalTier | None = None
    dropped: bool | None = None


class api_GoalProgress(BaseModel):
    unit: Literal["movies", "hours", "categories"]
    seen: float  # how much is done, in `unit`
    available: float  # how much the selector covers in total, in `unit`
    goal: float  # the target: target.value, or `available` for "all"
    remaining: float  # max(goal - seen, 0)
    complete: bool
    # True when some counted movie has no runtime, so hours are a lower bound.
    approximate: bool = False
    # Selected movies not yet seen. Only for "all" goals: those are the only
    # goals that put movies on the to-do list.
    todoMovieIds: list[MovieID] = Field(default_factory=list)


class api_Goal(BaseModel):
    id: GoalID
    userId: UserID
    year: int
    label: str
    presetKey: str | None = None
    selector: GoalSelector
    target: GoalTarget
    tier: my_types.GoalTier
    dropped: bool
    createdAt: datetime
    progress: api_GoalProgress

    model_config = ConfigDict(use_enum_values=True)
