"""What an assistant the user connected through MCP (`narcisse mcp`) may do: read the profiles,
their traces and proofs, start and follow scans, and propose verdicts. Every route refuses while
the user hasn't ticked the box (`mcp_enabled`): the lock is here, not in the client.

A proposed verdict is an annotation like the built-in assistant's, kept with the exact text the
assistant read; it changes nothing until the user accepts it. Nothing here deletes, restores,
changes a setting or prepares a letter.
"""

from typing import Annotated

from fastapi import APIRouter, Header, Query, Response
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from narcisse.api.deps import LangDep, ServicesDep
from narcisse.desktop import system
from narcisse.domain import FINISHED_RUN_STATUSES, EntityKind, EntityStatus
from narcisse.errors import AppError, not_found
from narcisse.i18n import Lang
from narcisse.llm.assistant import emit
from narcisse.llm.tasks import TRIAGE, prompt
from narcisse.preferences import Preferences
from narcisse.schemas import (
    McpOut,
    McpProfileOut,
    McpScanOut,
    McpTraceDetail,
    McpTraceOut,
    McpTracesOut,
    McpVerdictIn,
)
from narcisse.storage.models import Annotation, Entity, Profile, Scan

router = APIRouter(prefix="/mcp", tags=["mcp"])

PROVIDER = "mcp"
MAX_TRACES = 200
# The name a client gives itself is shown as such, not trusted: kept short and printable.
MAX_CLIENT = 100

ClientHeader = Annotated[str | None, Header(alias="x-narcisse-client")]


def client_name(name: str | None) -> str | None:
    cleaned = "".join(c for c in (name or "") if c.isprintable()).strip()[:MAX_CLIENT]
    return cleaned or None


def _allowed(s: ServicesDep) -> None:
    if not Preferences.load(s.settings.preferences_path).mcp_enabled:
        raise AppError("mcp_off", status=403)


@router.get("")
async def mcp_state(s: ServicesDep) -> McpOut:
    """Whether a client may connect, and what it runs to (shown in the settings). Answers even
    while it is off: it is how the user learns how to turn it on."""
    side = "--demo" if s.settings.demo else "--real"
    return McpOut(
        enabled=Preferences.load(s.settings.preferences_path).mcp_enabled,
        command=[str(system.console_python()), "-m", "narcisse", "mcp", side],
    )


def _scan_out(scan: Scan) -> McpScanOut:
    return McpScanOut.model_validate(
        {
            "id": scan.id,
            "profile_id": scan.profile_id,
            "status": scan.status,
            "results_count": scan.results_count,
            "runs": len(scan.runs),
            "runs_finished": sum(run.status in FINISHED_RUN_STATUSES for run in scan.runs),
            "created_at": scan.created_at,
            "finished_at": scan.finished_at,
        }
    )


async def _proposals(session: AsyncSession, entity_ids: list[int]) -> dict[int, str]:
    """The latest verdict proposed for each trace that the user hasn't decided on."""
    rows = await session.execute(
        select(Annotation.entity_id, Annotation.output)
        .where(
            Annotation.entity_id.in_(entity_ids),
            Annotation.task == TRIAGE.name,
            Annotation.state == "done",
            Annotation.decision == "pending",
        )
        .order_by(Annotation.id)
    )
    found: dict[int, str] = {}
    for entity_id, output in rows:
        verdict = (output or {}).get("verdict")
        if verdict in ("me", "not_me", "unsure"):
            found[entity_id] = verdict
    return found


@router.get("/profiles")
async def profiles(s: ServicesDep) -> list[McpProfileOut]:
    _allowed(s)
    async with s.db.snapshot() as session:
        counts: dict[int, dict[str, int]] = {}
        for profile_id, status, count in await session.execute(
            select(Entity.profile_id, Entity.status, func.count())
            .where(Entity.kind != EntityKind.IDENTITY, Entity.gone_at.is_(None))
            .group_by(Entity.profile_id, Entity.status)
        ):
            counts.setdefault(profile_id, {})[status] = count
        return [
            McpProfileOut.model_validate(
                {
                    "id": profile.id,
                    "name": profile.name,
                    "kind": profile.kind,
                    "traces": sum(counts.get(profile.id, {}).values()),
                    "unreviewed": counts.get(profile.id, {}).get(EntityStatus.UNREVIEWED, 0),
                }
            )
            for profile in await session.scalars(select(Profile).order_by(Profile.id))
        ]


@router.get("/profiles/{profile_id}/traces")
async def traces(
    profile_id: int,
    s: ServicesDep,
    status: EntityStatus | None = None,
    limit: Annotated[int, Query(ge=1, le=MAX_TRACES)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> McpTracesOut:
    """The profile's traces still found, the most exposing first."""
    _allowed(s)
    async with s.db.snapshot() as session:
        if await session.get(Profile, profile_id) is None:
            raise not_found("profile")
        where = [
            Entity.profile_id == profile_id,
            Entity.kind != EntityKind.IDENTITY,
            Entity.gone_at.is_(None),
        ]
        if status is not None:
            where.append(Entity.status == status)
        total = await session.scalar(select(func.count()).select_from(Entity).where(*where))
        rows = list(
            await session.scalars(
                select(Entity)
                .where(*where)
                .order_by(Entity.risk.desc().nulls_last(), Entity.id)
                .limit(limit)
                .offset(offset)
            )
        )
        proposed = await _proposals(session, [e.id for e in rows])
        items = [
            McpTraceOut.model_validate(e).model_copy(update={"proposed": proposed.get(e.id)})
            for e in rows
        ]
        return McpTracesOut(total=total or 0, items=items)


async def _trace(s: ServicesDep, entity_id: int, lang: Lang) -> McpTraceDetail:
    async with s.db.snapshot() as session:
        entity = await session.get(Entity, entity_id)
        if entity is None or entity.kind == EntityKind.IDENTITY:
            raise not_found("entity")
        text = await prompt(session, TRIAGE, entity, lang)
        proposed = (await _proposals(session, [entity.id])).get(entity.id)
        reasons = {
            score: [str(r.get("code")) for r in (entity.score_reasons or {}).get(score, [])]
            for score in ("confidence", "risk")
        }
        return McpTraceDetail.model_validate(
            {
                **McpTraceOut.model_validate(entity).model_dump(),
                "proposed": proposed,
                "reasons": reasons,
                "text": text,
            }
        )


@router.get("/traces/{entity_id}")
async def trace(entity_id: int, s: ServicesDep, lang: LangDep) -> McpTraceDetail:
    _allowed(s)
    return await _trace(s, entity_id, lang)


@router.get("/scans/{scan_id}")
async def scan(scan_id: int, s: ServicesDep) -> McpScanOut:
    _allowed(s)
    async with s.db.read() as session:
        found = await session.get(Scan, scan_id)
        if found is None:
            raise not_found("scan")
        return _scan_out(found)


@router.post("/profiles/{profile_id}/scans", status_code=201)
async def start_scan(profile_id: int, s: ServicesDep) -> McpScanOut:
    """A scan with the profile's usual sources, as the UI's button starts it."""
    _allowed(s)
    detail = await s.engine.start_scan(profile_id, None)
    return await scan(detail.id, s)


@router.post("/scans/{scan_id}/cancel", status_code=204)
async def cancel_scan(scan_id: int, s: ServicesDep) -> Response:
    _allowed(s)
    await s.engine.cancel(scan_id)
    return Response(status_code=204)


@router.post("/traces/{entity_id}/verdict", status_code=201)
async def propose(
    entity_id: int,
    body: McpVerdictIn,
    s: ServicesDep,
    lang: LangDep,
    client: ClientHeader = None,
) -> McpTraceDetail:
    """Keeps the assistant's verdict as a proposal, with the text it read about the trace."""
    _allowed(s)
    read = await _trace(s, entity_id, lang)
    async with s.bus.transaction() as tx:
        entity = await tx.session.get(Entity, entity_id)
        if entity is None:
            raise not_found("entity")
        now = s.bus.clock.now()
        annotation = Annotation(
            profile_id=entity.profile_id,
            entity_id=entity.id,
            task=TRIAGE.name,
            provider=PROVIDER,
            model=client_name(client),
            prompt=read.text,
            lang=lang,
            output={"verdict": body.verdict, "reason": body.reason.strip()},
            edited=False,
            state="done",
            decision="pending",
            created_at=now,
            finished_at=now,
        )
        tx.session.add(annotation)
        await tx.session.flush()
        emit(tx, annotation)
    return read.model_copy(update={"proposed": body.verdict})
