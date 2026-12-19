from typing import Annotated, Type, TypeVar, cast

from fastapi import Depends, Request

from backend.auth.session import require_user
from backend.routing_lib.error_handling import APIArgumentError, YearError
from backend.types.api_schemas import UserID


def has_flag(request: Request, arg: str) -> bool:
    """
    returns true if the argument is present and its value
    is "true" (case insensitive)
    """
    value = request.query_params.get(arg, "false").lower()
    output = value == "true"
    return output


def get_active_user_id(request: Request) -> UserID:
    """The logged-in user, from the signed session. 401 if nobody is logged in."""
    return require_user(request).user_id


ActiveUserID = Annotated[UserID, Depends(get_active_user_id)]


def get_year(request: Request) -> int:
    """
    Get year from query params. Throws on missing / invalid year.
    """
    year_str = request.query_params.get("year")
    if not year_str:
        raise YearError()
    try:
        return int(year_str)
    except ValueError:
        raise APIArgumentError(
            "Year must be an integer",
            malformed_data=[("year", "query params")],
        )


async def get_year_from_body(request: Request) -> int:
    """
    Get year from request body. Throws on missing / invalid year.
    """
    body = await request.json()
    if not body or "year" not in body:
        raise YearError(location="body")
    year = body.get("year")
    try:
        return int(year)
    except (ValueError, TypeError):
        raise APIArgumentError(
            "Year must be an integer",
            malformed_data=[("year", "body")],
        )


ActiveYear = Annotated[int, Depends(get_year)]

BodyYear = Annotated[int, Depends(get_year_from_body)]

T = TypeVar("T")


def get_param(request: Request, param: str, type_: Type[T] = str) -> T:
    """
    Returns the value of the given parameter from the request.
    Use instead of request.args.get() for type-safety and error-handling.
    """
    value = request.query_params.get(param)
    if value is None:
        raise APIArgumentError(
            f"Missing parameter {param}",
            missing_data=[(param, "query params")],
        )
    try:
        return cast(T, value)
    except ValueError:
        raise APIArgumentError(
            f"Invalid parameter {param}, expected {type_} but got {value}",
            malformed_data=[(param, "query params")],
        )
