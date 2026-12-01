"""The settings of the sources and of the assistant. Tokens are written, never read back."""

from dataclasses import replace
from urllib.parse import urlsplit

from fastapi import APIRouter

from narcisse.api.deps import ServicesDep
from narcisse.domain import EntityKind
from narcisse.errors import AppError
from narcisse.normalize import normalize
from narcisse.preferences import Preferences
from narcisse.schemas import PreferencesOut, PreferencesPatch

router = APIRouter(tags=["preferences"])

TOKENS = ("github_token", "gitlab_token", "llm_key")


def _out(preferences: Preferences) -> PreferencesOut:
    return PreferencesOut(
        ui_lang=preferences.ui_lang if preferences.ui_lang in ("fr", "en") else "auto",
        welcomed=preferences.welcomed,
        github_token_set=bool(preferences.github_token),
        gitlab_token_set=bool(preferences.gitlab_token),
        exclude_adult=preferences.exclude_adult,
        check_updates=preferences.check_updates,
        fediverse_instances=list(preferences.fediverse_instances),
        searxng_url=preferences.searxng_url,
        searxng_autostart=preferences.searxng_autostart,
        llm_provider=preferences.llm_provider,
        llm_model=preferences.llm_model,
        llm_url=preferences.llm_url,
        llm_key_set=bool(preferences.llm_key),
        llm_remote_ok=preferences.llm_remote_ok,
        mcp_enabled=preferences.mcp_enabled,
    )


def _instances(values: list[str]) -> tuple[str, ...]:
    """Host names, once each, in the order given (`invalid_value` for one that isn't)."""
    hosts = (normalize(EntityKind.DOMAIN, value)[1] for value in values if value.strip())
    return tuple(dict.fromkeys(hosts))


def _address(value: str | None, error: str) -> str | None:
    """A server's address (`http://127.0.0.1:8888`), without a trailing slash; None to remove."""
    value = (value or "").strip()
    if not value:
        return None
    parts = urlsplit(value)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise AppError(error, status=422)
    return f"{parts.scheme}://{parts.netloc}{parts.path.rstrip('/')}"


def _searxng(value: str | None) -> str | None:
    return _address(value, "invalid_searxng_url")


@router.get("/preferences")
async def get_preferences(s: ServicesDep) -> PreferencesOut:
    return _out(Preferences.load(s.settings.preferences_path))


@router.patch("/preferences")
async def update_preferences(body: PreferencesPatch, s: ServicesDep) -> PreferencesOut:
    path = s.settings.preferences_path
    preferences = Preferences.load(path)
    changes = body.model_dump(exclude_unset=True)
    for key in (
        "ui_lang",
        "welcomed",
        "exclude_adult",
        "check_updates",
        "fediverse_instances",
        "searxng_autostart",
        "llm_provider",
        "llm_remote_ok",
        "mcp_enabled",
    ):
        if key in changes and changes[key] is None:
            del changes[key]
    for key in TOKENS:
        if key in changes:
            changes[key] = (changes[key] or "").strip() or None
    if "searxng_url" in changes:
        changes["searxng_url"] = _searxng(changes["searxng_url"])
    if "llm_url" in changes:
        changes["llm_url"] = _address(changes["llm_url"], "invalid_llm_url")
    if "fediverse_instances" in changes:
        changes["fediverse_instances"] = _instances(changes["fediverse_instances"])
    if changes.get("llm_provider") not in (None, *s.assistant.providers()):
        raise AppError("llm_provider_unavailable", status=422)
    if "llm_model" in changes:
        changes["llm_model"] = (changes["llm_model"] or "").strip() or None
    preferences = replace(preferences, **changes)
    preferences.save(path)
    s.assistant.forget()
    return _out(preferences)
