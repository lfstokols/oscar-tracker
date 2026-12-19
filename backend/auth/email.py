"""Sending login emails through Resend (https://resend.com/docs/api-reference)."""

import html
import logging
from urllib.parse import urlencode

import httpx

import backend.utils.env_reader as env

RESEND_URL = "https://api.resend.com/emails"


class EmailSendError(Exception):
    pass


def build_login_link(base_url: str, email: str, code: str) -> str:
    # The frontend reads these params on load and submits them (see
    # src/features/login/magicLink.ts). Opening the link doesn't log in by
    # itself, so mail scanners that prefetch links can't use up the code.
    query = urlencode({"loginEmail": email, "loginCode": code})
    return f"{base_url.rstrip('/')}/?{query}"


async def send_login_code(email: str, code: str, base_url: str) -> None:
    link = build_login_link(env.APP_BASE_URL or base_url, email, code)
    if not env.RESEND_API_KEY:
        logging.warning(
            f"RESEND_API_KEY is not set, so not emailing. Login code for {email}: "
            f"{code}  (link: {link})"
        )
        return

    text = (
        f"Your Oscar Tracker login code is {code}\n\n"
        f"Or log in with this link:\n{link}\n\n"
        "The code expires in 10 minutes. If you didn't ask for it, ignore this email."
    )
    body_html = (
        "<p>Your Oscar Tracker login code is</p>"
        f'<p style="font-size:28px;font-weight:bold;letter-spacing:4px">{code}</p>'
        f'<p>Or <a href="{html.escape(link)}">click here to log in</a>.</p>'
        "<p>The code expires in 10 minutes. "
        "If you didn't ask for it, ignore this email.</p>"
    )
    payload = {
        "from": env.EMAIL_FROM,
        "to": [email],
        "subject": f"Your Oscar Tracker login code: {code}",
        "text": text,
        "html": body_html,
    }
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(
                RESEND_URL,
                json=payload,
                headers={"Authorization": f"Bearer {env.RESEND_API_KEY}"},
            )
    except httpx.HTTPError as e:
        logging.error(f"Couldn't reach Resend to send a login email: {e}")
        raise EmailSendError("Couldn't reach the email service") from e
    if response.status_code >= 400:
        logging.error(
            f"Resend refused a login email ({response.status_code}): {response.text}"
        )
        raise EmailSendError("The email service refused the message")
