# Narcisse — contributor notes

Self-OSINT tool: you describe your own identity, Narcisse finds the public traces of it, links them in
an interactive graph, scores each one, and helps you remove what you can. It runs entirely on your
machine: a Python backend (FastAPI, SQLite) listening on loopback, and a React UI (strict TypeScript,
Vite). This file is the contributor guide for humans and AI assistants alike; `README.md` covers what
the tool does and the ethical frame (`README.en.md`: the same in English).

## Commands

```bash
npm ci && uv sync                # install (npm ci also points git at .githooks/)
npm run dev                      # API with reload + Vite on http://localhost:5173 (demo, own data dir)
npm run build                    # builds the UI into the Python package
uv run narcisse serve            # built UI + API on 127.0.0.1, opens the browser (--demo for the fake module)
uv run narcisse tray             # the same in the background, with a notification-area icon
uv run narcisse shortcut --demo  # Start menu entry running `narcisse open` (Windows), on the demo side
uv run narcisse searxng          # the user's own SearXNG with Docker, on 127.0.0.1:8888, then set
uv run narcisse mcp --demo       # the MCP server an MCP client runs (stdio), relaying to the open one
npm run check                    # everything CI runs, but gitleaks on the history and the e2e tests
npm run e2e                      # Playwright against `narcisse serve --demo`, on a temporary data dir
npm run bench                    # the graph's benchmark (fictitious graphs of 500 to 20,000 traces)
./scripts/build-installer.ps1    # Windows installer, from dist/ (needs Inno Setup; CI builds and tries it)
```

`npm ci` points git at `.githooks/`:

- `pre-commit` runs gitleaks on the staged changes (install: `scoop install gitleaks`,
  `brew install gitleaks`…);
- `commit-msg` rejects messages that don't follow the commit rules below;
- `post-commit` re-dates each commit at noon UTC (see Privacy);
- `pre-push` runs `check:private`, the date check and the commit check.

## Commits

Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) strictly:

```
type(scope)!: imperative description, lowercase, no trailing period

Body explaining *why* (the diff already shows what).
```

- **Types:** `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`.
- **Scope** is optional; `scripts/check-commits.mjs` holds the authoritative list of types and scopes.
- Header of 72 characters or fewer. One logical change and one type per commit.
- Code, comments and commit messages are in English. The UI speaks French and English (see
  Invariants); `README.md` and `CHANGELOG.md` are in French, `README.en.md` follows `README.md`.
- Work happens on `main`; every push runs the CI.

## Privacy of the public repository

The repository is public, and the tool handles identity data. Nothing personal goes into code, tests,
fixtures, docs, commit messages or commit metadata.

- **No personal data:** fixtures, tests and demo data use fictitious identities only: names like
  « Jeanne Exemple », the domains `example.org`/`.com`/`.net` and the `.test`/`.invalid` TLDs, phone
  numbers from the ranges reserved for fiction.
- **Identity:** commit with a GitHub `noreply` address. `check:private` rejects any other.
- **Times:** commit times show when someone works. The `post-commit` hook keeps only the day (noon UTC);
  `npm run fix:dates` re-dates unpushed commits made without the hook (rebases, other machines).
  Release tags are lightweight, as an annotated one would record the time.
- **Docs only when they belong in public:** no personal to-do lists, plans or notes. Local working notes
  stay in `.claude/` (ignored).
- **Secrets:** none needed. Optional tokens live in the user's settings, or in `.env` (ignored) during
  development, documented in `.env.example`. gitleaks scans the staged changes and, in CI, the history.
- `.private-patterns` (ignored, one regex per line) lists your own private strings: `check:private`
  scans tracked files and commit messages for them.
- **Never scan a real identity during development**, yours included: use demo mode.

## Invariants (discuss before changing)

- **Free only.** No paid API, no mandatory key to a paid service. A free token (a GitHub personal
  token…) may lift limits, as an option; everything works without it.
- **Public sources only.** No bypassing authentication, paywalls or captchas, no exploiting flaws, no
  fake accounts.
- **Passive.** Public APIs and pages, DNS/RDAP, archives, open registries. No source solicits a
  service to guess whether the user has an account there, logs in anywhere, or fills a form; a
  light-active layer (holehe-style "is this e-mail registered on X?") was tried and dropped
  (2026-10-26): few sites answered an honest User-Agent, and it cluttered the UI for little. If it
  comes back, it is opt-in and off by default. Crawling (following links) honours `robots.txt`;
  checking whether one profile page exists is not crawling. Every request is rate-limited per domain
  and sends Narcisse's honest User-Agent, never a browser's.
- **No circumvention, no borrowed credentials.** Sites behind a captcha or a proof-of-work challenge
  are not asked; an anti-bot page counts as "couldn't tell". No cookie that accepts a site's terms,
  no spoofed header, never a third party's API key (sites needing one are removed from the
  WhatsMyName copy by `scripts/update-wmn.py`). Search engines are never queried by Narcisse: the
  assisted search hands the queries to the user's browser, and the web search source asks the
  user's own SearXNG instance (optional; its secret lives in their configuration directory).
- **Nothing is sent on the user's behalf.** Narcisse prepares removal requests (letters, links,
  pre-filled forms); the user always sends them.
- **100 % local, no telemetry.** The server binds to `127.0.0.1` only, refuses requests whose `Host`
  isn't loopback (DNS rebinding), and accepts state-changing requests only from its own origin with a
  JSON body (another website open in the browser can't drive it). Nothing leaves the machine except
  requests to the hosts a source module declares (or that the user added in the settings, such as
  their Fediverse instances, or the site of the domain a run searches, declared for that run),
  DNS lookups through the machine's own resolver (never DNS over HTTPS to a third party), if the
  user configured one, to their LLM, and, if they ticked the box (off by default, never in demo
  mode), one request a day to GitHub for the latest version (`api/updates.py`). WHOIS (port 43) goes through the same gate as HTTP.
- **The assistant is optional, asked, and never acts.** No LLM until the user picks one in the
  settings (`llm_provider`, "none" by default); demo mode offers only the fake `demo` one. It reads
  a trace only when the user asks about it (`llm/assistant.py` queues the question, stored with
  the exact text sent), and only what `llm/tasks.py` puts in: the trace, its proofs (framed as
  data), the declared names and user names, never tokens or other traces. Answers are JSON of a
  fixed shape, stored as annotations labelled as such; a verdict changes a trace's status only
  when the user accepts it. A provider whose data leaves the machine (Claude Code) needs the
  user's agreement first (`llm_remote_ok`; only loopback addresses count as local, the home
  network doesn't), and the UI shows the text before it is sent. Claude Code runs headless with
  no tools, no session, `--safe-mode`, no MCP, in an empty folder. An OpenAI-compatible provider
  contacts the one address in the settings (its key is a secret, like the tokens). A letter
  leaves with the profile's names, e-mails, addresses and phones behind markers (`[NOM 1]`), put
  back on return, and is refused if it lost the original's articles of law. Leads the assistant
  reads are kept only if written as such in the trace's proofs, and are never traces: the pivot
  never follows them. Narcisse installs no model server; it probes loopback ports for them and
  has Ollama download a model only on the user's confirmed click.
- **An assistant connected through MCP is opt-in and only proposes.** `narcisse mcp` (stdio, run
  by the user's MCP client) relays to the running Narcisse's `/api/mcp/*` routes, which refuse
  (`mcp_off`) until the user ticks `mcp_enabled`, per side. Its tools read profiles, traces and
  proofs (the same text `llm/tasks.py` gives the built-in assistant), start, follow and cancel
  scans, and propose verdicts; none deletes, restores, changes a setting or prepares a letter. A
  verdict is a `triage` annotation (provider `mcp`, the client's self-declared name, the text it
  read), applied only when the user accepts it. The settings say that what it reads goes wherever
  its model runs. `narcisse mcp` never starts Narcisse and talks only to the side it was given.
- **User data lives outside the repository**, in the OS data directory (`platformdirs`), overridable
  with `NARCISSE_DATA_DIR`. Demo mode and `npm run dev` use their own directories (`narcisse-demo`,
  `narcisse-dev`), so fictitious profiles never mix with real ones.
- **The address is `http://narcisse.localhost`**: browsers resolve `*.localhost` to the machine
  themselves (RFC 6761), so it needs no setup and no DNS can point it elsewhere. `narcisse serve`
  takes port 80 when it can (no port in the address), else 8765. `http://narcisse/` is served
  only when the system's hosts file maps `narcisse` to loopback (checked on start-up): otherwise
  DNS could hand that name to someone else, then rebind it to this machine.
- **The desktop side asks before touching the system.** Starting with Windows is off until the
  user ticks it in the tray menu (a value in the user's own Run key, nothing machine-wide); the
  Start menu entry exists only once `narcisse shortcut` is run (the installer runs it). `open` and `tray` open the side
  (demo or the user's data) chosen last in the tray menu, kept in the user's config directory
  (`NARCISSE_CONFIG_DIR` in tests). Tests never write the real registry.
- **Licences are checked** before reusing a tool or dataset. The project is GPL-3.0-only, compatible
  with what it draws on so far: Maigret, Sherlock, JustDeleteMe (MIT), PhoneInfoga (GPL-3.0),
  WhatsMyName's data (CC BY-SA 4.0, credited), libphonenumber (Apache-2.0), dnspython (ISC),
  XposedOrNot (credited, personal use, never redistributed), Pwned Passwords (CC BY 4.0),
  cryptography (Apache-2.0 or BSD-3-Clause, for encrypted backups).
- **A password never leaves the page.** Pwned Passwords is asked by k-anonymity: the browser hashes
  it, only five characters of the hash go out, the comparison happens in the page; nothing keeps it
  (no query cache, no storage, no log).
- **Results stream.** A module yields findings one by one; each is stored and pushed to the UI as it
  arrives. No module returns its findings in one block.
- **Scores explain themselves.** A trace's confidence and risk come from the rules in
  `engine/scoring.py`, each leaving a reason the UI shows; the user's word (confirmed, rejected)
  overrides them, and a rejected trace weighs on what was only found through it. Scans follow
  leads only when the profile allows it (up to two hops, a cap per scan), never from a rejected
  trace.
- **Every source says what it is.** A source that stops working says so, and a run reports what it
  could and couldn't check (`ModuleRun.notes`). Demo mode offers the demo module only, normal mode
  the real sources only: fictitious identities never reach real sites.
- **Live checks use public test accounts only** (GitHub's octocat, the `known` accounts WhatsMyName
  lists per site), never a real person; CI is fully mocked.
- **Errors:** the UI shows a human message (an error code translated by the UI); stack traces go to
  the log file only.
- **French and English.** Narcisse speaks the user's choice (`ui_lang`, "auto" by default), else
  the browser's (`Accept-Language`), else the system's (`NARCISSE_LANG` in tests); `i18n.resolve`
  decides. No text is written in one language in the code: the UI's are in `web/src/i18n/fr.ts`
  (the reference; `en.ts` has the same shape, checked by `catalog.test.ts`, which also fails on
  French left in the code; a line kept on purpose follows an `i18n: kept` comment). A module's
  proofs are notes (`notes.note(code, **params)`, a code of `notes.NOTES` with both texts),
  rendered when read; a source's title and description are `{fr, en}`. Proofs stored before
  0.4.0 keep their French sentence. The assistant is asked and answers in the user's language,
  stored with its annotation. The demo's fictitious identities stay French.
- **An update never loses data.** Before migrating a database, `storage/backup.py` keeps a backup
  that restores like any other (the last three). The Windows installer stops only its own Narcisse,
  and uninstalling leaves the user's data.
- **What a source answers is not trusted.** A proof's link is kept only if it is a web address
  (`Finding`), and every response carries a content security policy (`security.py`).
- **Accessibility:** contrast ≥ 4.5:1 (tokens), visible focus, keyboard reachable, `alt` text,
  `prefers-reduced-motion` respected (scripted motion included), light and dark themes.

## Layout

- `src/narcisse/`: the Python package.
  - `engine/`: scheduling, events, HTTP for modules, the scores (`scoring.py`, kept up to date by
    `rescore.py`), the leads scans may follow (`pivot.py`), the scans profiles ask for on their own
    (`schedule.py`).
  - `modules/`: one file per source; `_text.py` reads profiles' bios and relates findings to the
    profile they were read on.
  - `api/`: the HTTP routes.
  - `storage/`: models, Alembic migrations (`scripts/new-migration.py`), backups plain or sealed with
    a passphrase and restoring them in place (`backup.py`).
  - `llm/`: the optional assistant: providers, the tasks and the text they send, the queue, this
    machine's resources and the model that suits them, local servers and model downloads.
  - `remediation/`: what to do about each trace: the knowledge base in `data/` (a copy of
    JustDeleteMe and Narcisse's own sheets), the rules in `actions.py`, the GDPR letters in
    `data/letters/`, and in `follow.py` the requests the user follows: reminders, the check a later
    scan makes, the exposure snapshot taken when a scan ends.
  - `desktop/`: tray, Windows integration, the icon drawn in `art.py` and exported by
    `scripts/make-icons.py`.
  - `mcp.py`: `narcisse mcp`, the MCP server (JSON-RPC on stdio, written by hand) an assistant
    the user runs elsewhere starts; `api/mcp.py`: the routes it relays to.
  - `i18n.py`: which language to speak. `notes.py`: the proofs' sentences in both languages.
  - `history.py`: what changed between two scans. `export.py`: a profile's complete export, which the
    UI turns into CSV and HTML in `web/src/lib/report.ts`. `demo_graph.py`: fictitious graphs of
    thousands of traces, demo mode only.
- `tests/`: pytest (`tests/fakes.py` holds modules whose timing tests control).
- `web/`: the UI (Vite, React, Tailwind, shadcn/ui in `src/components/ui/`, TanStack Query, wouter).
  `npm run build` writes it into `src/narcisse/web/static/` (ignored), which the Python package serves
  and ships.
  - `src/i18n/`: the texts, in French (`fr.ts`) and English (`en.ts`), read with `t()`.
  - `src/lib/live.ts` and `src/lib/graph.ts`: apply the live events to the query cache.
  - `src/features/graph/`: the graph (Sigma 4 + graphology, ForceAtlas2 in a Web Worker, loaded on
    demand) and the list that mirrors it.
  - `e2e/`: Playwright against `narcisse serve --demo`, on a data dir emptied at each run.
- `packaging/`: the Windows installer (Inno Setup), a standalone Python with the packages in it,
  built by `scripts/build-installer.ps1`, tried by `scripts/test-installer.ps1` on a clean CI machine.
- `scripts/`: repository checks, git hook helpers, and the refresh of the data modules reuse
  (`update-wmn.py`, `update-registries.py`: dated copies in `src/narcisse/modules/data/`;
  `update-jdm.py`: in `src/narcisse/remediation/data/`).

## Performance

The graph must stay fluid (about 60 frames a second up to 5,000 traces) and no task may block the
page for 200 ms while a scan streams (`e2e/demo.spec.ts` and `e2e/graph-fluidity.spec.ts` check it,
the latter on the GPU, in software on CI). `npm run bench` measures it; headless Chrome draws WebGL
in software unless told to use the GPU, so the benchmark asks for it and names the renderer. Last run (2026-11-17, Sigma 4.0.6, nodes sized by risk, integrated Intel Iris Xe,
Chrome headless):

| Traces | First drawing | Layout | Panning and zooming | Worst frame |
| -----: | ------------: | -----: | ------------------: | ----------: |
|    500 |         1.7 s |  3.0 s |              60 fps |       17 ms |
|  5,000 |         1.6 s | 11.8 s |              56 fps |       67 ms |
| 20,000 |         3.6 s | 15.2 s |              20 fps |      400 ms |

Runs vary by a few frames a second (54 to 58 fps at 5,000 traces over three runs on 2026-11-17),
and much more when other work loads the machine (36 to 49 fps the same morning, CPU busy).

Re-run it after any change to the canvas, and update this table.

## Dependencies

Keep them few, and say why in the commit that adds one. Lock files (`uv.lock`, `package-lock.json`)
are written by their tool, never edited by hand. Dependabot proposes grouped updates every Monday.

## Releases

Semantic versioning. `0.1.0` comes out once the tool is usable for real. After it: `0.x.0` for a big
batch of features, `0.x.y` for fixes that matter between them; the smallest touches get no version of
their own and wait for the next one. `1.0.0` once no improvement is left in sight. `CHANGELOG.md` (in
French, for users) says what each version brings; a lightweight tag `vX.Y.Z` makes
`.github/workflows/release.yml` publish the GitHub release with that version's notes, the package and
the Windows installer.
