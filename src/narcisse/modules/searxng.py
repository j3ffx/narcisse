"""Web pages that mention a name, a username, an address or a domain, through the user's own
SearXNG instance (a metasearch engine that runs on their machine: `narcisse searxng` sets one up).

Narcisse never asks a search engine itself; the instance does, as a browser would. Only results
that do contain what was searched are kept, as traces to check: a page that names you may be
about someone else. A name always followed by the same word on several pages (« Jeanne Exemple
Martin ») is a namesake's longer name: those pages are set aside. So are the pages that say
nothing about anyone: a search's results or a directory of namesakes, a product for sale, and,
for a username that reads as a file name (« jeanne.obj »), the pages about that file.
"""

import re
import unicodedata
from collections import Counter
from collections.abc import AsyncIterator
from typing import TYPE_CHECKING, Any, ClassVar
from urllib.parse import parse_qsl, urlsplit

from narcisse.domain import EntityKind
from narcisse.engine.plugin import (
    Finding,
    InputRejected,
    ModuleContext,
    ModuleMeta,
    RateLimit,
    SourceModule,
    SourceUnavailable,
    Target,
    TransientError,
)
from narcisse.modules._text import is_profile
from narcisse.normalize import fold

if TYPE_CHECKING:
    from narcisse.preferences import Preferences

PAGES = 2  # about 20 results each
CONFIDENCE = 0.3  # a page that names you may be about a namesake


def query_for(target: Target) -> str:
    """The exact phrase; a domain is searched for outside of itself."""
    if target.kind == EntityKind.DOMAIN:
        return f'"{target.normalized}" -site:{target.normalized}'
    return f'"{target.value}"'


def mentions(target: Target, result: dict[str, Any]) -> bool:
    """Whether a result does contain what was searched (engines also return near matches)."""
    text = fold(" ".join(str(result.get(k) or "") for k in ("url", "title", "content")))
    if target.kind == EntityKind.PHONE:
        return target.normalized[-9:] in re.sub(r"[^0-9]", "", text)
    wanted = fold(target.value if target.kind == EntityKind.NAME else target.normalized)
    if target.kind == EntityKind.DOMAIN and urlsplit(str(result.get("url"))).hostname in (
        target.normalized,
        f"www.{target.normalized}",
    ):
        return False  # the domain's own pages: the site module reads them
    return wanted in text


# Pages naming « Élodie Exemple Martin » from which Martin is a namesake's name, not a word.
NAMESAKE_PAGES = 3
_WORD = re.compile(r"\w[\w'’-]*")


def _accentless(value: str) -> str:
    """Accents dropped, case kept: « Élodie Exemple » → « Elodie Exemple »."""
    decomposed = unicodedata.normalize("NFKD", " ".join(value.split()))
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def longer_names(target: Target, result: dict[str, Any]) -> frozenset[str]:
    """For a name, the capitalised words that follow it at each of its mentions in a result
    (« Elodie Exemple Martin »: a longer name, perhaps someone else's), or nothing when one mention
    at least ends there (« Élodie Exemple. », « Élodie Exemple a écrit »)."""
    if target.kind != EntityKind.NAME:
        return frozenset()
    text = _accentless(" ".join(str(result.get(k) or "") for k in ("title", "content")))
    wanted = re.escape(_accentless(target.value))
    words: set[str] = set()
    for match in re.finditer(rf"(?<!\w){wanted}(?!\w)", text, re.IGNORECASE):
        after = text[match.end() :]
        word = _WORD.match(after[1:]) if after.startswith(" ") else None
        if word is None or not word.group()[0].isupper():
            return frozenset()
        words.add(word.group().casefold())
    return frozenset(words)


# Pages that say nothing about anyone, set aside before they become traces to sort. Each kind
# is counted in the run's notes under its key.

# A search or a directory of everyone with a name: « people named Jeanne Exemple ».
# Not `s`: a shared post's address often carries one (`?s=20`).
_SEARCH_PARAMS = frozenset({"q", "query", "search", "search_query", "searchterm", "keywords"})
_SEARCH_SEGMENTS = frozenset({"search", "recherche"})
_DIRECTORIES = {"linkedin.com": ("pub", "dir"), "facebook.com": ("public",)}


def is_search_page(url: str) -> bool:
    """A search's results or a directory of namesakes, on any site (a Wayback wildcard listing
    included), rather than a page about someone."""
    parts = urlsplit(url)
    host = (parts.hostname or "").lower().removeprefix("www.").removeprefix("m.")
    segments = [s.lower() for s in parts.path.split("/") if s]
    if host == "web.archive.org" and "*" in parts.path:
        return True
    for site, prefix in _DIRECTORIES.items():
        if (host == site or host.endswith(f".{site}")) and tuple(segments[: len(prefix)]) == prefix:
            return True  # fr-fr.facebook.com, fr.linkedin.com…
    if any(s.split(".")[0] in _SEARCH_SEGMENTS for s in segments):
        return True
    return any(k.lower() in _SEARCH_PARAMS for k, _ in parse_qsl(parts.query))


# A shop's product: a name that is also a common word somewhere (« manteau », « nappe ») brings
# back « Jeanne + word » for sale. A price alone isn't enough (a freelance's rates…).
_CART = re.compile(
    r"ajouter au panier|add to (?:cart|basket|bag)|in den warenkorb|buy it now|acheter maintenant"
)
_PRICE = re.compile(
    r"(?:[€$£]\s?\d+(?:[.,]\d{1,2})?)|(?:\d+(?:[.,]\d{1,2})?\s?(?:€|\$|£|eur\b|euros?\b|usd\b))"
)
_SHOP_WORDS = re.compile(
    r"\b(?:en stock|in stock|livraison|shipping|delivery|acheter|buy|prix|price|soldes|sale)\b"
)
_PRODUCT_PATH = re.compile(r"/(?:products?|produits?|p|dp|shop|boutique|store|items?)/")


def is_shop_page(result: dict[str, Any]) -> bool:
    """A product for sale, read from the result's address, title and extract."""
    text = fold(" ".join(str(result.get(k) or "") for k in ("title", "content")))
    if _CART.search(text):
        return True
    path = urlsplit(str(result.get("url") or "")).path.lower()
    return bool(_PRICE.search(text)) and bool(
        _PRODUCT_PATH.search(f"{path}/") or _SHOP_WORDS.search(text)
    )


# A username that reads as a file name (« jeanne.obj ») brings back pages about that file.
# fmt: off
FILE_EXTENSIONS = frozenset({
    "3ds", "7z", "apk", "avi", "blend", "bmp", "csv", "dae", "doc", "docx", "exe", "fbx", "gif",
    "glb", "gltf", "gz", "ico", "iso", "jpeg", "jpg", "json", "mkv", "mov", "mp3", "mp4", "mtl",
    "obj", "pdf", "png", "ppt", "pptx", "rar", "stl", "svg", "tar", "tif", "tiff", "txt", "wav",
    "webp", "xls", "xlsx", "xml", "zip",
})
# fmt: on

_FILE_WORDS = re.compile(
    r"\b(?:download|downloads|telecharger|telechargement|file|files|fichier|fichiers|3d|"
    r"model|models|modele|texture|textures|kb|mb|ko|mo)\b"
)


def file_extension(username: str) -> str | None:
    """The extension a username ends with, when it reads as a file name."""
    stem, dot, extension = username.lower().rpartition(".")
    return extension if dot and stem and extension in FILE_EXTENSIONS else None


def is_file_page(target: Target, result: dict[str, Any]) -> bool:
    """For a username that reads as a file name, a page about the file of that name."""
    extension = file_extension(target.normalized) if target.kind == EntityKind.USERNAME else None
    if extension is None:
        return False
    if urlsplit(str(result.get("url") or "")).path.lower().endswith(f".{extension}"):
        return True
    text = fold(" ".join(str(result.get(k) or "") for k in ("title", "content")))
    return bool(_FILE_WORDS.search(text))


def set_aside(target: Target, result: dict[str, Any]) -> str | None:
    """Why a result is no trace (its key in the notes), or nothing. A profile is always kept."""
    url = str(result.get("url") or "")
    if is_search_page(url):
        return "search_pages"
    if is_profile(url):
        return None
    if is_file_page(target, result):
        return "files"
    if is_shop_page(result):
        return "shops"
    return None


class SearXNG(SourceModule):
    meta: ClassVar[ModuleMeta] = ModuleMeta(
        name="searxng",
        title={
            "fr": "Recherche web (ton instance SearXNG)",
            "en": "Web search (your SearXNG instance)",
        },
        description=(
            {
                "fr": (
                    "Les pages web qui citent exactement un nom, un pseudo, un email ou un "
                    "domaine, trouvées par ton instance SearXNG (un métamoteur qui tourne chez "
                    "toi : « narcisse searxng » en installe une avec Docker). Narcisse "
                    "n’interroge jamais un moteur de recherche lui-même."
                ),
                "en": (
                    "The web pages quoting exactly a name, a username, an email or a domain, "
                    "found by your SearXNG instance (a metasearch engine running at home: "
                    "“narcisse searxng” installs one with Docker). Narcisse never queries a "
                    "search engine itself."
                ),
            }
        ),
        category="web",
        accepts=frozenset(
            {
                EntityKind.NAME,
                EntityKind.USERNAME,
                EntityKind.EMAIL,
                EntityKind.DOMAIN,
                EntityKind.PHONE,
            }
        ),
        produces=frozenset({EntityKind.URL, EntityKind.ACCOUNT}),
        other_hosts={
            "fr": "ton instance SearXNG (son adresse, dans les réglages)",
            "en": "your SearXNG instance (its address, in the settings)",
        },
        rate_limit=RateLimit(requests=1, per_seconds=3),
        max_parallel_runs=1,
        licence="SearXNG : AGPL-3.0 (lancé à part, pas embarqué)",
        data_source="https://docs.searxng.org/dev/search_api.html",
    )

    def unavailable(self, preferences: "Preferences") -> str | None:
        return None if preferences.searxng_url else "searxng_not_set"

    def allowed_hosts(
        self, preferences: "Preferences", target: Target | None = None
    ) -> tuple[str, ...]:
        host = urlsplit(preferences.searxng_url or "").hostname
        return (host,) if host else ()

    async def run(self, ctx: ModuleContext, target: Target) -> AsyncIterator[Finding]:
        base = ctx.preferences.searxng_url
        if not base:
            raise InputRejected("searxng_not_set")
        host = urlsplit(base).hostname
        query = query_for(target)
        seen: set[str] = set()
        kept = 0
        total = 0
        # Results naming only a longer name wait for the end, to know whether that longer name
        # recurs (a namesake: « Elodie Exemple Martin » on ten pages); the others stream.
        held: list[tuple[dict[str, Any], frozenset[str]]] = []
        pages_naming: Counter[str] = Counter()
        other: Counter[str] = Counter()  # set aside: searches, shops, files
        for page in range(1, PAGES + 1):
            await ctx.progress(page - 1, PAGES)
            try:
                response = await ctx.http.get(
                    f"{base}/search", params={"q": query, "format": "json", "pageno": str(page)}
                )
            except TransientError as exc:
                if exc.code != "network_error":
                    raise
                # Stopped with the machine, most often: the UI offers to start it again (and
                # retrying in a few seconds wouldn't help).
                raise SourceUnavailable("searxng_down", host=host) from exc
            if response.status_code == 403:
                raise SourceUnavailable("searxng_json_off", host=host)
            if response.status_code >= 400:
                raise SourceUnavailable("source_refused", host=host, status=response.status_code)
            try:
                results = response.json().get("results") or []
            except (ValueError, AttributeError) as exc:
                raise SourceUnavailable("source_unavailable", host=host) from exc
            if not results:
                break
            for result in results:
                url = str(result.get("url") or "")
                total += 1
                if not url.startswith(("http://", "https://")) or url in seen:
                    continue
                seen.add(url)
                if not mentions(target, result):
                    continue
                if aside := set_aside(target, result):
                    other[aside] += 1
                    continue
                if longer := longer_names(target, result):
                    pages_naming.update(longer)
                    held.append((result, longer))
                    continue
                kept += 1
                yield finding(result)
        namesakes = {word for word, pages in pages_naming.items() if pages >= NAMESAKE_PAGES}
        dropped = 0
        for result, longer in held:
            if longer <= namesakes:
                dropped += 1
                continue
            kept += 1
            yield finding(result)
        notes = {"results": total, "found": kept}
        if dropped:
            notes["namesakes"] = dropped
        notes.update(sorted(other.items()))
        await ctx.progress(PAGES, PAGES, notes)


def finding(result: dict[str, Any]) -> Finding:
    url = str(result.get("url") or "")
    title = " ".join(str(result.get("title") or "").split())
    content = " ".join(str(result.get("content") or "").split())
    engines = result.get("engines") or [result.get("engine")]
    return Finding(
        kind=EntityKind.ACCOUNT if is_profile(url) else EntityKind.URL,
        value=url,
        relation="mentioned_on",
        confidence=CONFIDENCE,
        url=url,
        excerpt=(f"{title} — {content}" if content else title)[:300] or None,
        attributes={"engines": [e for e in engines if e]},
    )
