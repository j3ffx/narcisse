# Narcisse

**What the Internet knows about you, and how to shrink it.**

[![Latest version](https://img.shields.io/github/v/release/j3ffx/narcisse?label=version)](https://github.com/j3ffx/narcisse/releases/latest)
[![GPL-3.0 licence](https://img.shields.io/github/license/j3ffx/narcisse?label=licence)](LICENSE)
· [Français](README.md)

You give your name, your usernames, your emails. Narcisse looks for what can be found about you
online, shows you how it all ties together, tells you what really exposes you, and helps you make it
go away. It is free, and everything stays on your computer.

**[Download for Windows](https://github.com/j3ffx/narcisse/releases/latest/download/Narcisse-Setup.exe)**
· [macOS and Linux](#macos-linux-or-from-a-terminal) · [What's new](CHANGELOG.md) (in French)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-graphe-en-dark.png">
  <img alt="The graph of a fictitious profile in demo mode: a selected trace and the path linking it to the identity, the rest dimmed, the minimap and the trace's details" src="docs/capture-graphe-en.png">
</picture>

## In short

- **It looks** for your accounts on over 600 sites, your public profiles (GitHub, Mastodon,
  Bluesky…), what your domains say, the data breaches your email appears in, company registries and
  web archives.
- **It links** everything in a graph: a username leads to an account, the account to your site,
  your site to your address.
- **It sorts**: each trace gets two scores out of 100, "is it really you?" and "how much does it
  expose you?", with their reasons.
- **It helps you clean up**: the page to delete an account, the GDPR request ready to send, the
  delisting form. Then it checks at the next scan that the trace is gone.
- **It does nothing behind your back**: no account, no server, no telemetry. It signs in nowhere and
  never sends anything on your behalf.

It speaks French and English, and works without AI; an assistant is there if you want one.

## Install

### Windows

1. Download
   **[Narcisse-Setup.exe](https://github.com/j3ffx/narcisse/releases/latest/download/Narcisse-Setup.exe)**
   (about 35 MB).
2. Open it. No administrator rights needed, nothing else to install.
3. Narcisse opens, and stays in the Start menu.

> [!NOTE]
> Windows may say "Windows protected your PC": the installer isn't signed, and Windows is wary of
> software it hardly knows. Click "More info", then "Run anyway". It is built and tested in public by
> the project's [CI](https://github.com/j3ffx/narcisse/actions), from this repository.

- **Update**: open the new version over the old one. Your data is kept, and backed up before any
  change to its format. To be told of a new version, tick the box in Settings (unticked by default).
- **Uninstall**: Windows Settings → Apps → Narcisse. Your data stays; Settings say where it is,
  delete that folder to erase everything.

### macOS, Linux, or from a terminal

No installer for them yet: the tests run on these systems, but Narcisse is less proven there than
on Windows. You need [uv](https://docs.astral.sh/uv/getting-started/installation/), which also
installs Python. Then:

```bash
uv tool install https://github.com/j3ffx/narcisse/releases/download/v0.6.0/narcisse-0.6.0-py3-none-any.whl
```

```bash
narcisse serve
```

To update, the same command with the new version's link and `--force`; to uninstall,
`uv tool uninstall narcisse` (your data stays, `narcisse paths` says where). The command line speaks
your system's language; `NARCISSE_LANG=en` makes it speak English.

## First steps

1. **Try the demo first**, if you like: on the welcome page, "Try with an example". A made-up
   identity, no site contacted, data kept apart. A button then brings you back to your own data.
2. **Make your profile**: "New profile", then, in the Elements tab, add your name, usernames,
   emails, domains, phone.
3. **Start a scan.** Traces come in as they are found, within a few minutes. You can pause, close the
   window or shut down: everything picks up where it was.
4. **Review the traces**: "It's me" or "Not me", then "What to do?" for each one. What you follow
   shows in the **To do** tab, with a reminder offered after a month.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-que-faire-en-dark.png">
  <img alt="A fictitious trace's details in demo mode: "What to do?" offers to ask the site to erase the page, with the request followed, then to get it delisted" src="docs/capture-que-faire-en.png">
</picture>

## What stays with you

- **Everything runs on your machine.** Narcisse only listens on `127.0.0.1`: no account, no server,
  no telemetry. Nothing there is encrypted: your profiles can be read by whoever has access to your
  session (only backups can be encrypted).
- **What leaves**: the searches to the sources you tick. And only if you turn them on: the AI
  assistant you choose, one request a day to GitHub for new versions.
- **Passive and polite.** It reads public pages and APIs, one page per site to know whether an
  account exists, follows `robots.txt` and announces itself with an honest User-Agent. Never signing
  in for you, solving a captcha, crossing a paywall or making a fake account.
- **Nothing is sent on your behalf.** Narcisse prepares the requests; you send them.
- **Free.** No paid API. A free GitHub token lifts a limit, nothing requires one.

## Who it is for, and what the law says

Narcisse is made for **looking yourself up**, or someone who **explicitly asked you to** (a
relative you help, the client of an exposure audit, with their written consent). It is not made for
investigating others: searching for someone without their knowledge, watching, harassing or finding
them is often illegal, and always against the spirit of the project.

Public information is still **personal data**: in Europe, the GDPR applies as soon as data about an
identifiable person is collected, even found online. On yourself, it is your personal sphere; for
someone else, you need their consent. Elsewhere, check your country's laws. The sites' terms of use
apply too: Narcisse keeps to their public access.

## All the details

<details>
<summary><strong>The sources</strong>: what each one finds</summary>

| Source                                  | From                                            | What it finds                                                                                                                                                                                             |
| --------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts by username (WhatsMyName list) | a username                                      | accounts with that name on over 600 sites (social networks, games, code, forums, adult sites flagged as such)                                                                                             |
| GitHub                                  | a username, an email                            | the public profile and the emails visible in commits; for an email, the accounts using it                                                                                                                 |
| Gravatar                                | an email                                        | the public profile and the accounts it lists (only the email's hash is sent)                                                                                                                              |
| Public PGP keys (keys.openpgp.org)      | an email                                        | a published key, and the names and addresses on it                                                                                                                                                        |
| GitLab                                  | a username, an account                          | the profile on gitlab.com, framagit.org, salsa.debian.org, GNOME and freedesktop.org, and the emails of recent commits                                                                                    |
| Bluesky                                 | a username, a domain, an account                | the profile, its description and links; a domain used as a handle is checked by Bluesky                                                                                                                   |
| Mastodon and the Fediverse              | a username, a user@instance, an account         | the account on some fifteen large instances and those you add; the links Mastodon verified                                                                                                                |
| Hacker News                             | a username, an account                          | the account, its age, and the links and addresses in its about                                                                                                                                            |
| Stack Exchange                          | a username, a name                              | Stack Overflow users with exactly that name (namesakes are possible) and their accounts on the network                                                                                                    |
| Keybase                                 | a username, a domain, an account                | the account and its identity proofs, which surely link other accounts and domains                                                                                                                         |
| Domain registration (RDAP, WHOIS)       | a domain                                        | the registrar and dates, and the holder's name, email, phone and address when the registry publishes them (or the fact it hides them)                                                                     |
| Domain DNS                              | a domain                                        | who receives its emails, who hosts it, the services it was verified with, the addresses its records name (through your machine's resolver)                                                                |
| Certificates (crt.sh, Cert Spotter)     | a domain                                        | its subdomains (`nas.`, `vpn.`, `cloud.`…) published in certificate logs                                                                                                                                  |
| Domain's website                        | a domain                                        | what its legal notice, contact and "about" pages say: name, address, phone, email, SIREN, links to profiles (following `robots.txt`)                                                                      |
| Web archives (Wayback Machine)          | a domain, an account                            | the site's archived pages (a CV, a contact or "about" page, documents, even deleted since) and since when a profile is archived                                                                           |
| Web search (your SearXNG instance)      | a name, a username, an email, a phone, a domain | the pages quoting them exactly, found by your SearXNG instance (optional, see below)                                                                                                                      |
| Data breaches (XposedOrNot)             | an email                                        | the known breaches it appears in: when, which data (passwords, addresses, birth dates…), whether passwords were readable; the address is sent to XposedOrNot                                              |
| Company registries (France)             | a name, an organisation, a SIREN                | the companies you run or ran, or in your name: the registry publishes the directors' month and year of birth and the head office, often the home; for a company, its directors, office and BODACC notices |
| Phone number                            | a phone                                         | what it says about itself, asking nobody: mobile or landline, country, region, original carrier                                                                                                           |

Each search says what it could check: for instance "640 checked · 12 found · 109 blocked by an
anti-bot". Narcisse's "Sources" page details each one (sites contacted, pace, licence). In Settings,
a free GitHub token lifts GitHub's limit from 60 to 5,000 requests an hour, a free GitLab token adds
the bio, location and site of gitlab.com profiles, and you can add your Mastodon instances; nothing
requires them.

</details>

<details>
<summary><strong>The graph and the list</strong></summary>

Each trace shows up in the graph during the scan, linked to the one that led to it (a username → an
account → the site given on that account), bigger the more it exposes you. Click a trace to see its
scores and their reasons, its proofs and its neighbours; search for one (`/` key), filter by kind,
source, status, confidence, risk or date, ask how two traces are linked (the shortest path), fold the
lone traces, group by kind, source or site, and save the view. The **List** view shows the same
traces, with the same filters and the same selection, in a form everyone can read. Above both, a
slider goes back in time: the traces as each scan left them.

In demo mode, "Fictitious graph" creates a profile of 500 to 20,000 made-up traces, to see the graph
at scale.

</details>

<details>
<summary><strong>Confidence, risk and leads</strong></summary>

Each trace has two scores out of 100, with their reasons in its details ("Why these scores?"):

- **confidence** ("is it you?") starts from what the source says, rises when several independent
  sources find it or it links several of your elements, drops a lot when it was only found through
  traces you rejected. "It's me" sets it to 100, "not me" to 0, and the neighbouring traces follow;
- **risk** ("how much does it expose you?") depends on the kind of trace (a postal address exposes
  more than a username) and on what it reveals: readable passwords in a breach, birth date in a
  registry, data broker, adult site, Strava, a subdomain like `nas.` or `vpn.`, contact details
  published by a domain's registry, a copy in an archive… For a professional profile (or personal
  and professional), what is normal to show (your company, your domain, the registry) counts half as
  much. It is weighted by confidence, and rated low, medium, high or critical.

**Leads**, in the Elements tab, are traces sure enough for a scan to start from them too (an email
read in a profile, a domain named in a bio…): "Add as an element" or "Dismiss". If you choose so for
a profile, scans follow the surest ones themselves, one or two hops away, at most 25 per scan, never
a trace you rejected. A username is often written several ways: "Variants" offers them, to add in
one click.

</details>

<details>
<summary><strong>What to do about each trace</strong></summary>

A trace's details say what you can do, the most useful first: delete an account (the site's deletion
page and how hard it is, from JustDeleteMe), ask a site to erase a page, get it delisted from search
engines (Google, Bing and Qwant forms), get removed from a data broker or a company directory, remove
copies from the Wayback Machine, hide your contact details in the domain directory, make your INSEE
record partly private, make a breach harmless… A breach can't be erased: "I changed this password"
takes the passwords it holds out of its risk, and the rest (address, birth date…) still counts.

To write, Narcisse prepares the request (erasure or objection under the GDPR, account deletion,
delisting), in French or in English, signed with your profile and "[to fill in]" for the rest. You
read it, change it, then copy it or open it in your mail app. With no answer within a month, the page
points to a complaint to the CNIL (France's data protection authority).

"I sent it" follows the action in the **To do** tab: its status, the reminder ready a month after
sending (Narcisse's icon reminds you), and "Check now", which runs again only the searches that had
found the trace. A scan that no longer finds it marks it gone and closes the request. At the top of
the tab, your exposure by risk level, scan after scan: a click on a level shows its traces.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-a-faire-en-dark.png">
  <img alt="A fictitious profile's "To do" tab: exposure by risk level, and a request under way" src="docs/capture-a-faire-en.png">
</picture>

</details>

<details>
<summary><strong>Search engines and passwords</strong></summary>

Narcisse never asks Google, Bing or another engine itself. A profile's "Search" tab prepares the
searches worth running for each of your elements and opens them in your browser; a page that talks
about you, you paste it back and it joins your traces.

For scans to search the web too, run your own [SearXNG](https://docs.searxng.org/) instance (a
metasearch engine running at home): "Install and start with Docker" in Settings, or
`narcisse searxng` in a terminal. It is the one asking the engines, as your browser would.

The "Password" page checks whether a password appears in the breaches Pwned Passwords lists, without
it leaving the page: it sends only the first 5 characters of its hash and compares the answer itself.
Nothing is kept.

</details>

<details>
<summary><strong>What changed, your exports, your backups</strong></summary>

A trace no scan finds any more is marked **gone**: greyed in the graph and the list, out of your
exposure, back if a scan finds it again. The **Scans** tab compares two scans: new, gone and
modified traces.

A profile can **run again on its own** every week or month (Elements tab), as long as Narcisse runs;
a computer that was off catches up at startup. For cron or the Task Scheduler, `narcisse scan` starts
the scheduled scans that are due.

**Export** saves an HTML report to read or print, the traces as CSV, or everything as JSON. In
Settings, "Download a backup" puts your profiles, requests and settings in a `.narcisse` file,
encrypted if you give a passphrase; "Restore" puts it back, after keeping your current data. In a
terminal: `narcisse backup [--encrypt]` and `narcisse restore FILE`.

</details>

<details>
<summary><strong>An AI assistant, if you want one</strong></summary>

Narcisse works without AI, and uses none until you choose one in Settings:

- **Claude Code**, with your subscription: Narcisse starts it with no tools, none of your settings or
  MCP servers, in an empty folder; it can only read the text it is given and answer;
- **a model on your machine** (Ollama, LM Studio, llama.cpp): nothing leaves your computer. Narcisse
  suggests a model that fits your machine and, with Ollama, downloads it on your click;
- **another OpenAI-compatible service**: its address, its model, its key.

It says whether a trace is probably you (one at a time, or **Sort with the AI** for 50 at once),
explains what a stranger could make of it, picks out leads in its proofs, and adapts a letter to your
situation (your name, email, address and phone are replaced by placeholders before sending). Each
answer is marked "AI opinion" and changes nothing on its own: "See what is sent" shows the exact text
before sending, and an assistant outside your machine receives nothing until you accepted it once.

</details>

<details>
<summary><strong>Your own assistant, connected through MCP</strong></summary>

You can connect an assistant you already use to Narcisse: Claude Code, Claude Desktop, Cursor, LM
Studio, or any [MCP](https://modelcontextprotocol.io) client. It can list your profiles and traces,
read their proofs, start and follow scans, and propose verdicts. It can delete nothing, change none
of your settings, and prepare or send nothing.

It is off until you tick **Assistant connected through MCP** in Settings, which then give the
command for Claude Code and the block to paste for other clients. What it reads goes wherever its
model runs. Its verdicts wait for your approval, one at a time or all at once with **Proposed
verdicts** on the profile's page.

</details>

<details>
<summary><strong>The icon by the clock, and a shorter address</strong></summary>

On Windows, Narcisse sits by the clock. The icon tells what is going on (a blue dot during a scan,
yellow when paused, red if a search fails), and its menu opens Narcisse, pauses the scans, mutes
notifications, switches between the demo and your data, makes it start with Windows (unticked by
default), restarts or quits it. A notification tells you when a scan ends.

Narcisse opens on <http://narcisse.localhost>, an address browsers send to your machine on their
own. For <http://narcisse/>, add `127.0.0.1 narcisse` to your system's `hosts` file (on Windows, in
an administrator PowerShell:
`Add-Content -Path "$env:SystemRoot\System32\drivers\etc\hosts" -Value "127.0.0.1 narcisse"`), then
restart Narcisse. Without that line, it refuses the name, which a malicious network could hijack.

</details>

## Contribute

The repository's rules (commands, commits, privacy, invariants) are in [CLAUDE.md](CLAUDE.md). From
the sources, you also need [Node.js](https://nodejs.org/) 22 or later:
`git clone https://github.com/j3ffx/narcisse.git`, then `npm ci`, `npm run build` and
`uv run narcisse serve --demo`.

A source is a file in `src/narcisse/modules/`: a class saying what it does (title and description in
French and English, elements accepted and produced, sites contacted, pace, licence) and a method
yielding its results one by one. The engine does the rest; [`demo.py`](src/narcisse/modules/demo.py)
serves as an example.

A security flaw? [Report it privately](https://github.com/j3ffx/narcisse/security/advisories/new).
And in a public issue, leave out your name, emails and the content of your traces.

## Credits

- Site list: [WhatsMyName](https://github.com/WebBreacher/WhatsMyName), Micah Hoffman and
  contributors, licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Adapted
  copy (sites asked with a third party's key removed), provenance in
  `src/narcisse/modules/data/wmn-source.json`.
- Account deletion pages: [JustDeleteMe](https://github.com/jdm-contrib/jdm), Robb Lewis, the JDM
  Contrib Team and contributors, MIT licence. Trimmed copy (English and French), provenance and
  notice in `src/narcisse/remediation/data/jdm-source.json`.
- Data breaches: [XposedOrNot](https://xposedornot.com/), for personal use.
- Passwords: [Pwned Passwords](https://haveibeenpwned.com/Passwords), from Have I Been Pwned (Troy
  Hunt), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Companies: [API Recherche d'entreprises](https://recherche-entreprises.api.gouv.fr/) and
  [BODACC](https://www.bodacc.fr/) (DILA), French public data, Licence Ouverte.
- Phones: [libphonenumber](https://github.com/google/libphonenumber) (Google), Apache 2.0 licence.
- RDAP and WHOIS servers, registrars: public data from the
  [IANA](https://www.iana.org/domains/root/db), dated copy in
  `src/narcisse/modules/data/registries-source.json`.

## Licence

[GPL-3.0](LICENSE).
