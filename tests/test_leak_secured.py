"""A leak can't be erased, but the user can make it harmless: once they say they changed the
password, the leak stops counting its passwords, and the exposure shows it."""

from collections.abc import AsyncIterator
from typing import Any, ClassVar

from narcisse.domain import EntityKind
from narcisse.engine.plugin import Finding, ModuleContext, ModuleMeta, SourceModule, Target
from tests.conftest import Api, ApiFactory
from tests.fakes import meta


class Breaches(SourceModule):
    """One breach with readable passwords and an address, another with an address only."""

    meta: ClassVar[ModuleMeta] = meta("test.breaches")

    async def run(self, ctx: ModuleContext, target: Target) -> AsyncIterator[Finding]:
        await ctx.progress(0, 1)
        for name, data, risk in (
            ("ExempleShop", ["mots de passe", "adresses email"], "plaintext"),
            ("ExempleForum", ["adresses email"], None),
        ):
            yield Finding(
                kind=EntityKind.LEAK,
                value=name,
                relation="exposed_in",
                confidence=0.95,
                attributes={"data": data, **({"password_risk": risk} if risk else {})},
            )


async def scanned_leak(make_api: ApiFactory) -> tuple[Api, int, int]:
    api = await make_api({"test.breaches": Breaches()})
    profile = await api.profile(("email", "jeanne@example.org"))
    scan = await api.json("POST", f"/profiles/{profile}/scans", {}, status=201)
    await api.wait_scan(scan["id"], lambda s: s["status"] == "done")
    graph = await api.json("GET", f"/profiles/{profile}/graph")
    [shop] = [n["id"] for n in graph["nodes"] if n["display"] == "ExempleShop"]
    return api, profile, int(shop)


async def reason_codes(api: Api, entity: int) -> list[str]:
    detail = await api.json("GET", f"/entities/{entity}")
    return [r["code"] for r in detail["reasons"]["risk"]]


async def risk(api: Api, entity: int) -> float:
    detail: dict[str, Any] = await api.json("GET", f"/entities/{entity}")
    return float(detail["entity"]["risk"])


async def test_a_changed_password_takes_the_passwords_out_of_the_risk(make_api: ApiFactory) -> None:
    api, _, shop = await scanned_leak(make_api)
    before = await risk(api, shop)
    assert "leaked_passwords" in await reason_codes(api, shop)

    done = await api.json(
        "POST", f"/entities/{shop}/requests", {"action": "secure_leak", "status": "done"}, 201
    )
    after = await risk(api, shop)
    codes = await reason_codes(api, shop)
    assert after < before
    assert "leaked_passwords" not in codes
    assert "leak_secured" in codes

    # Changed its mind: the passwords count again.
    await api.json("DELETE", f"/requests/{done['id']}", status=204)
    assert await risk(api, shop) == before
    assert "leaked_passwords" in await reason_codes(api, shop)


async def test_a_secure_leak_action_counts_only_once_done(make_api: ApiFactory) -> None:
    api, _, shop = await scanned_leak(make_api)
    before = await risk(api, shop)
    todo = await api.json("POST", f"/entities/{shop}/requests", {"action": "secure_leak"}, 201)
    assert await risk(api, shop) == before
    await api.json("PATCH", f"/requests/{todo['id']}", {"status": "done"})
    assert await risk(api, shop) < before
    await api.json("PATCH", f"/requests/{todo['id']}", {"status": "todo"})
    assert await risk(api, shop) == before


async def test_each_count_of_the_exposure_opens_its_traces(make_api: ApiFactory) -> None:
    api, profile, _ = await scanned_leak(make_api)
    exposure = await api.json("GET", f"/profiles/{profile}/exposure")
    for level, count in exposure["levels"].items():
        traces = await api.json("GET", f"/profiles/{profile}/exposure/{level}")
        assert len(traces) == count, level
        risks = [t["risk"] for t in traces]
        assert risks == sorted(risks, reverse=True)
    await api.json("GET", f"/profiles/{profile}/exposure/everything", status=422)
