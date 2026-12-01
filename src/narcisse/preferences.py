"""The user's settings for the sources, kept in the data directory (never in the repository)."""

import json
import logging
from dataclasses import asdict, dataclass, fields
from pathlib import Path
from typing import Any

log = logging.getLogger(__name__)


@dataclass(frozen=True, kw_only=True)
class Preferences:
    # The user went through the welcome page (shown once, before their first profile).
    welcomed: bool = False
    # Ask GitHub, at most once a day, whether a newer version exists. Off until the user ticks it.
    check_updates: bool = False
    # A free GitHub personal token: 5,000 requests an hour instead of 60. Optional.
    github_token: str | None = None
    # A free GitLab personal token: gitlab.com then shows a profile's bio, place and site. Optional.
    gitlab_token: str | None = None
    # Leave out adult sites when looking for accounts.
    exclude_adult: bool = False
    # Fediverse instances to look on, besides the ones the module knows (host names).
    fediverse_instances: tuple[str, ...] = ()
    # The user's own SearXNG instance (its address), for the web search source. Optional.
    searxng_url: str | None = None
    # Start the SearXNG instance Narcisse installed when Narcisse starts, if it isn't running
    # (after the machine restarted, say). Off until the user ticks it: it may open Docker Desktop.
    searxng_autostart: bool = False
    # The assistant (an LLM) the user chose: "none" (nothing is ever sent), "claude_code" (their
    # Claude Code, run headless), "local" (a server on this machine: Ollama, LM Studio,
    # llama.cpp), "openai" (any OpenAI-compatible service), "demo" (demo mode's fake one).
    # `llm_model` is the provider's model name (Claude Code's default when None).
    # The language Narcisse speaks: "fr", "en", or "auto" (the browser's, else the system's).
    ui_lang: str = "auto"
    llm_provider: str = "none"
    llm_model: str | None = None
    # The address of the local server or of the service (OpenAI-compatible API), and its key if
    # it needs one (a secret, like the tokens).
    llm_url: str | None = None
    llm_key: str | None = None
    # The user agreed that traces they ask about are sent to a provider outside the machine.
    llm_remote_ok: bool = False
    # An assistant the user runs elsewhere (any MCP client: Claude Code, Cursor, LM Studio…) may
    # read this side's traces, start scans and propose verdicts, through `narcisse mcp`. Off until
    # the user ticks it.
    mcp_enabled: bool = False

    @classmethod
    def load(cls, path: Path) -> "Preferences":
        try:
            data: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return cls()
        except (OSError, ValueError):
            log.warning("unreadable preferences in %s; using the defaults", path)
            return cls()
        return cls.load_dict(data)

    @classmethod
    def load_dict(cls, data: dict[str, Any]) -> "Preferences":
        """The settings a dict holds (a file's, a backup's), unknown keys ignored."""
        known = {f.name for f in fields(cls)}
        values = {k: v for k, v in data.items() if k in known}
        values["fediverse_instances"] = tuple(
            host for host in values.get("fediverse_instances") or () if isinstance(host, str)
        )
        return cls(**values)

    def save(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(asdict(self), indent=2), encoding="utf-8")
