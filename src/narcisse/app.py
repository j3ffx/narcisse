"""The FastAPI application: API under /api, the built UI everywhere else."""

import asyncio
import logging
import mimetypes
from collections.abc import AsyncIterator, Callable
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from pathlib import Path

import httpx
from fastapi import APIRouter, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response
from fastapi.telemetry import TelemetryConfig

from narcisse import __version__
from narcisse.api import (
    assistant,
    backups,
    browser,
    entities,
    graph,
    history,
    mcp,
    passwords,
    preferences,
    profiles,
    remediation,
    requests,
    scans,
    searxng,
    updates,
)
from narcisse.api.deps import Services, ServicesDep
from narcisse.clock import Clock
from narcisse.config import Settings
from narcisse.engine.engine import Engine
from narcisse.engine.events import EventBus
from narcisse.engine.http import new_transport_client
from narcisse.engine.plugin import SourceModule
from narcisse.errors import AppError
from narcisse.llm.assistant import Assistant, Factory
from narcisse.llm.local import Puller
from narcisse.modules import discover
from narcisse.preferences import Preferences
from narcisse.schemas import AppInfo, ClientError
from narcisse.searxng import Launcher
from narcisse.security import LocalOnlyMiddleware
from narcisse.storage import backup
from narcisse.storage.database import Database, migrate

log = logging.getLogger(__name__)
ui_log = logging.getLogger("narcisse.ui")

# Not every system knows this one (Windows doesn't), and browsers expect it for the app manifest.
mimetypes.add_type("application/manifest+json", ".webmanifest")

STATIC = Path(__file__).parent / "web" / "static"
# FastAPI can export traces to an OpenTelemetry collector named by OTEL_* variables: never here.
NO_TELEMETRY: TelemetryConfig = {
    "tracing": False,
    "metrics": False,
    "logs": False,
    "operation_spans": False,
    "auto_configure": False,
}
UI_MISSING = """<!doctype html><html lang="fr"><meta charset="utf-8"><title>Narcisse</title>
<body style="font-family:system-ui;max-width:40rem;margin:4rem auto;padding:0 1rem">
<h1>Narcisse</h1><p>L’API tourne, mais l’interface n’a pas été construite.</p>
<p>Depuis le dossier du projet : <code>npm ci &amp;&amp; npm run build</code>, puis relance
<code>narcisse serve</code>. Pour développer : <code>npm run dev</code>.</p>
<p lang="en">The API runs, but the interface wasn’t built. From the project’s folder:
<code>npm ci &amp;&amp; npm run build</code>, then run <code>narcisse serve</code> again. To work on
it: <code>npm run dev</code>.</p></body></html>"""


def app_from_env() -> FastAPI:
    """For `uvicorn --factory` (development with reload): settings from the environment."""
    from narcisse.logs import setup_logging

    settings = Settings.from_env()
    setup_logging(settings)
    return create_app(settings)


def create_app(
    settings: Settings,
    *,
    modules: dict[str, SourceModule] | None = None,
    http_transport: httpx.AsyncBaseTransport | None = None,
    llm: Factory | None = None,
    switch_side: Callable[[], None] | None = None,
) -> FastAPI:
    """`modules`, `http_transport` and `llm` let tests swap the sources, the network and the
    assistant's providers. `switch_side` starts Narcisse again on the other side (the demo or
    the user's own data), for whoever runs it and can do that: the tray."""

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        available = discover() if modules is None else modules
        # Demo mode offers the demo module only: fictitious identities never reach real sites.
        offered = {n: m for n, m in available.items() if m.meta.demo == settings.demo}
        async with new_transport_client(transport=http_transport) as client:
            launcher = Launcher(client, settings.preferences_path)
            puller = Puller(client, settings.preferences_path)

            async def open_runtime() -> Services:
                """The database (migrated), its events and the engine, started."""
                await asyncio.to_thread(backup.before_update, settings, datetime.now(UTC))
                await asyncio.to_thread(migrate, settings.database_path)
                db = Database(settings.database_path)
                bus = EventBus(db, Clock(settings.speed))
                await bus.start()
                engine = Engine(
                    bus,
                    offered,
                    client,
                    preferences=lambda: Preferences.load(settings.preferences_path),
                )
                await engine.start()
                helper = Assistant(
                    bus,
                    lambda: Preferences.load(settings.preferences_path),
                    client,
                    demo=settings.demo,
                    factory=llm,
                )
                await helper.start()
                return Services(settings, db, bus, engine, launcher, helper, puller, reopen)

            async def close_runtime(services: Services) -> None:
                services.bus.close()
                await services.assistant.stop()
                await services.engine.stop()
                await services.db.close()

            async def reopen(swap: Callable[[], None]) -> None:
                """Stops the engine and closes the database, lets `swap` replace its files (a
                restore), then opens everything again, whatever `swap` did."""
                await close_runtime(app.state.services)
                try:
                    await asyncio.to_thread(swap)
                finally:
                    app.state.services = await open_runtime()

            app.state.services = await open_runtime()
            if not settings.demo:
                launcher.autostart()
            log.info("Narcisse %s ready, data in %s", __version__, settings.data_dir)
            try:
                yield
            finally:
                launcher.cancel()
                await puller.stop()
                await close_runtime(app.state.services)

    app = FastAPI(
        title="Narcisse",
        version=__version__,
        lifespan=lifespan,
        telemetry=NO_TELEMETRY,
        openapi_url="/api/openapi.json",
        docs_url="/api/docs",
        redoc_url=None,
    )
    app.add_middleware(
        LocalOnlyMiddleware,
        allowed_origins=settings.own_origins,
        allowed_hosts=settings.hostnames,
    )

    @app.exception_handler(AppError)
    async def app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse({"code": exc.code, "params": exc.params}, status_code=exc.status)

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_: Request, exc: RequestValidationError) -> JSONResponse:
        fields = sorted({".".join(str(p) for p in e["loc"][1:]) for e in exc.errors()})
        return JSONResponse(
            {"code": "invalid_request", "params": {"fields": fields}}, status_code=422
        )

    @app.exception_handler(Exception)
    async def unexpected(request: Request, exc: Exception) -> JSONResponse:
        log.exception("unexpected error on %s %s", request.method, request.url.path)
        return JSONResponse({"code": "internal_error", "params": {}}, status_code=500)

    api = APIRouter(prefix="/api")

    @api.get("/info", tags=["meta"])
    async def info(s: ServicesDep) -> AppInfo:
        return AppInfo(
            version=__version__,
            demo=s.settings.demo,
            data_dir=str(s.settings.data_dir),
            can_switch=switch_side is not None,
        )

    @api.post("/side", status_code=202, tags=["meta"])
    async def side() -> None:
        if switch_side is None:
            raise AppError("side_unavailable", status=409)
        switch_side()

    api.include_router(profiles.router)
    api.include_router(scans.router)
    api.include_router(entities.router)
    api.include_router(graph.router)
    api.include_router(preferences.router)
    api.include_router(updates.router)
    api.include_router(passwords.router)
    api.include_router(searxng.router)
    api.include_router(remediation.router)
    api.include_router(browser.router)
    api.include_router(requests.router)
    api.include_router(history.router)
    api.include_router(backups.router)
    api.include_router(assistant.router)
    api.include_router(mcp.router)

    @api.post("/client-errors", status_code=204, tags=["meta"])
    async def client_error(body: ClientError) -> Response:
        """A crash in the UI, written to the log (where stack traces go), not shown."""
        ui_log.error("the UI failed at %s: %s\n%s", body.where, body.message, body.stack or "")
        return Response(status_code=204)

    @api.api_route(
        "/{path:path}", methods=["GET", "POST", "PATCH", "DELETE"], include_in_schema=False
    )
    async def unknown_api(path: str) -> Response:
        raise AppError("not_found", status=404, params={"what": "route"})

    app.include_router(api)

    @app.get("/{path:path}", include_in_schema=False)
    async def ui(path: str) -> Response:
        if not (STATIC / "index.html").is_file():
            return HTMLResponse(UI_MISSING)
        file = (STATIC / path).resolve()
        if path and file.is_file() and file.is_relative_to(STATIC.resolve()):
            immutable = path.startswith("assets/")
            cache = "public, max-age=31536000, immutable" if immutable else "no-cache"
            return FileResponse(file, headers={"Cache-Control": cache})
        # Client-side routes all get the app shell.
        return FileResponse(STATIC / "index.html", headers={"Cache-Control": "no-cache"})

    return app
