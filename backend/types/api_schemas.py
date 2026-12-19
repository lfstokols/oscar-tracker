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
