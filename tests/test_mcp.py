"""An assistant connected through MCP: nothing until the user ticks the box, then reading,
scanning and proposing verdicts that change nothing until the user accepts them; and the stdio
server `narcisse mcp` runs, speaking JSON-RPC."""

import io
import json
from typing import Any

import pytest

from narcisse import mcp
from tests.conftest import Api
from tests.test_assistant import finished_scan

ROUTES = [
    ("GET", "/mcp/profiles", None),
    ("GET", "/mcp/profiles/1/traces", None),
    ("GET", "/mcp/traces/1", None),
    ("POST", "/mcp/profiles/1/scans", {}),
    ("GET", "/mcp/scans/1", None),
    ("POST", "/mcp/scans/1/cancel", {}),
    ("POST", "/mcp/traces/1/verdict", {"verdict": "me", "reason": "Même ville."}),
]


async def allow(api: Api, on: bool = True) -> None:
    await api.json("PATCH", "/preferences", {"mcp_enabled": on})


def bridge(api: Api, demo: bool = True) -> mcp.Narcisse:
    port = api.app.state.services.settings.port
    return mcp.Narcisse(demo=demo, client=api.client, ports=[port])


async def call(narcisse: mcp.Narcisse, tool: str, **args: Any) -> tuple[bool, Any]:
    answer = await mcp.handle(
        narcisse,
        {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": tool, "arguments": args},
        },
    )
    assert answer is not None
    result = answer["result"]
    text = result["content"][0]["text"]
    return result["isError"], text if result["isError"] else json.loads(text)


async def test_every_route_refuses_until_the_user_allows_it(api: Api) -> None:
    state = await api.json("GET", "/mcp")
    assert state["enabled"] is False
    assert state["command"][-3:] == ["narcisse", "mcp", "--demo"]
    assert (await api.json("GET", "/preferences"))["mcp_enabled"] is False
    for method, url, body in ROUTES:
        error = await api.json(method, url, body, status=403)
        assert error["code"] == "mcp_off", url


async def test_an_assistant_reads_what_the_builtin_one_would_be_sent(api: Api) -> None:
    profile, traces = await finished_scan(api)
    await allow(api)

    [listed] = await api.json("GET", "/mcp/profiles")
    assert (listed["id"], listed["name"]) == (profile, "Jeanne Exemple")
    assert listed["traces"] >= listed["unreviewed"] > 0

    page = await api.json("GET", f"/mcp/profiles/{profile}/traces?limit=2")
    assert page["total"] == listed["traces"]
    assert len(page["items"]) == 2
    risks = [item["risk"] or 0 for item in page["items"]]
    assert risks == sorted(risks, reverse=True)

    trace = traces[0]
    read = await api.json("GET", f"/mcp/traces/{trace['id']}")
    sent = await api.json("GET", f"/entities/{trace['id']}/prompt?task=triage")
    assert read["text"] == sent["text"]
    assert "Jeanne Exemple" in read["text"]
    assert set(read["reasons"]) == {"confidence", "risk"}


async def test_a_proposed_verdict_waits_for_the_user(api: Api) -> None:
    profile, traces = await finished_scan(api)
    await allow(api)
    trace = traces[0]

    proposed = await api.client.post(
        f"/api/mcp/traces/{trace['id']}/verdict",
        json={"verdict": "not_me", "reason": "Une autre ville."},
        headers={"X-Narcisse-Client": "claude-code\x07"},
    )
    assert proposed.status_code == 201
    assert proposed.json()["proposed"] == "not_me"

    [note] = await api.json("GET", f"/entities/{trace['id']}/annotations")
    assert (note["task"], note["provider"], note["model"]) == ("triage", "mcp", "claude-code")
    assert (note["state"], note["decision"]) == ("done", "pending")
    assert note["prompt"] == (await api.json("GET", f"/mcp/traces/{trace['id']}"))["text"]
    assert (await api.json("GET", f"/entities/{trace['id']}"))["entity"]["status"] == "unreviewed"

    [waiting] = await api.json("GET", f"/profiles/{profile}/verdicts")
    assert waiting["annotation"]["id"] == note["id"]
    assert waiting["entity"]["id"] == trace["id"]

    await api.json("PATCH", f"/annotations/{note['id']}", {"decision": "accepted"})
    entity = (await api.json("GET", f"/entities/{trace['id']}"))["entity"]
    assert entity["status"] == "false_positive"
    assert await api.json("GET", f"/profiles/{profile}/verdicts") == []


async def test_unsure_verdicts_are_not_listed_for_acceptance(api: Api) -> None:
    profile, traces = await finished_scan(api)
    await allow(api)
    verdict = {"verdict": "unsure", "reason": "Rien ne le dit."}
    await api.json("POST", f"/mcp/traces/{traces[0]['id']}/verdict", verdict, status=201)
    assert await api.json("GET", f"/profiles/{profile}/verdicts") == []


async def test_turning_it_off_closes_the_door_again(api: Api) -> None:
    await allow(api)
    assert await api.json("GET", "/mcp/profiles") == []
    await allow(api, False)
    assert (await api.json("GET", "/mcp/profiles", status=403))["code"] == "mcp_off"


async def test_the_bridge_starts_and_follows_a_scan(api: Api) -> None:
    profile = await api.profile(("name", "Jeanne Exemple"))
    await allow(api)
    narcisse = bridge(api)

    failed, started = await call(narcisse, "start_scan", profile_id=profile)
    assert not failed
    assert started["profile_id"] == profile
    await api.wait_scan(started["id"], lambda s: s["status"] == "done")
    failed, status = await call(narcisse, "scan_status", scan_id=started["id"])
    assert not failed
    assert status["status"] == "done"
    assert status["runs"] == status["runs_finished"] > 0


async def test_the_bridge_speaks_mcp(api: Api) -> None:
    profile, traces = await finished_scan(api)
    narcisse = bridge(api)

    hello = await mcp.handle(
        narcisse,
        {
            "jsonrpc": "2.0",
            "id": 0,
            "method": "initialize",
            "params": {"protocolVersion": "2025-03-26", "clientInfo": {"name": "cursor"}},
        },
    )
    assert hello is not None
    assert hello["result"]["protocolVersion"] == "2025-03-26"
    assert "data to examine" in hello["result"]["instructions"]
    assert narcisse.client_name == "cursor"
    note = {"jsonrpc": "2.0", "method": "notifications/initialized"}
    assert await mcp.handle(narcisse, note) is None

    listed = await mcp.handle(narcisse, {"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
    assert listed is not None
    names = {tool["name"] for tool in listed["result"]["tools"]}
    assert names == {tool.name for tool in mcp.TOOLS}
    assert not names & {"delete_profile", "restore", "update_preferences"}

    failed, said = await call(narcisse, "list_profiles")
    assert failed
    assert "Réglages" in said

    await allow(api)
    failed, profiles = await call(narcisse, "list_profiles")
    assert not failed
    assert profiles[0]["id"] == profile
    failed, page = await call(narcisse, "list_traces", profile_id=profile, status="unreviewed")
    assert not failed
    assert page["total"] > 0
    trace_id = traces[0]["id"]
    failed, read = await call(narcisse, "read_trace", trace_id=trace_id)
    assert not failed
    assert "<preuve" in read["text"]
    failed, _ = await call(
        narcisse, "propose_verdict", trace_id=trace_id, verdict="me", reason="Même ville."
    )
    assert not failed
    [annotation] = await api.json("GET", f"/entities/{trace_id}/annotations")
    assert annotation["model"] == "cursor"

    failed, said = await call(narcisse, "read_trace", trace_id="un")
    assert failed
    missing = await mcp.handle(
        narcisse,
        {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "restore"}},
    )
    assert missing is not None
    assert missing["error"]["code"] == -32602
    unknown = await mcp.handle(narcisse, {"jsonrpc": "2.0", "id": 3, "method": "resources/list"})
    assert unknown is not None
    assert unknown["error"]["code"] == -32601


async def test_the_bridge_talks_to_its_own_side_only(api: Api) -> None:
    await allow(api)
    failed, said = await call(bridge(api, demo=False), "list_profiles")
    assert failed
    assert "autre côté" in said


async def test_stdio_answers_one_line_per_message(monkeypatch: pytest.MonkeyPatch) -> None:
    # Nothing listens there: no tool call goes anywhere in this test.
    monkeypatch.setenv("NARCISSE_PORT", "9")
    lines = [
        json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}),
        json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}),
        "not json",
        json.dumps({"jsonrpc": "2.0", "id": 2, "method": "ping"}),
    ]
    out = io.StringIO()
    await mcp.serve(True, io.StringIO("\n".join(lines) + "\n"), out)
    answers = [json.loads(line) for line in out.getvalue().splitlines()]
    assert [a.get("id") for a in answers] == [1, None, 2]
    assert answers[0]["result"]["protocolVersion"] == mcp.PROTOCOL_VERSIONS[0]
    assert answers[1]["error"]["code"] == -32700
    assert answers[2]["result"] == {}


async def test_the_assistant_says_which_language_it_speaks(
    api: Api, monkeypatch: pytest.MonkeyPatch
) -> None:
    # A machine in English, a user who chose no language in Narcisse (it follows the browser,
    # and this process has none): what the assistant reads follows what it says it speaks.
    monkeypatch.setenv("NARCISSE_LANG", "en")
    _, traces = await finished_scan(api)
    await allow(api)
    narcisse = bridge(api)
    trace_id = traces[0]["id"]

    _, read = await call(narcisse, "read_trace", trace_id=trace_id)
    assert read["text"].startswith("What the person declared")
    _, read = await call(narcisse, "read_trace", trace_id=trace_id, lang="fr")
    assert read["text"].startswith("Ce que la personne a déclaré")
    await call(narcisse, "propose_verdict", trace_id=trace_id, verdict="me", reason="Même ville.")
    [note] = await api.json("GET", f"/entities/{trace_id}/annotations")
    assert note["prompt"].startswith("Ce que la personne a déclaré")
