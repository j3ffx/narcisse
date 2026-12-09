// The French texts of the UI: the catalog of reference. `en.ts` has the same shape (TypeScript
// checks it): a text added here and forgotten there breaks the typecheck.
import type {
  EntityKind,
  EntityStatus,
  Params,
  ProfileKind,
  RunStatus,
  ScanStatus,
  SeedKind,
} from '@/lib/types';

const kinds: Record<EntityKind, string> = {
  identity: 'Identité',
  name: 'Nom',
  username: 'Pseudo',
  email: 'Email',
  phone: 'Téléphone',
  address: 'Adresse',
  domain: 'Domaine',
  organization: 'Organisation',
  account: 'Compte',
  url: 'Page',
  leak: 'Fuite',
  photo: 'Photo',
};

const str = (value: unknown) => (typeof value === 'string' ? value : '');
/** A day (ISO date) written out, as reasons carry it. */
const longDay = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
const host = (p: Params) => (typeof p.host === 'string' ? p.host : 'La source');

export const fr = {
  kinds,
  /** Fictitious examples, shown as placeholders. */
  seedExamples: {
    name: 'Jeanne Exemple',
    username: 'jeanne.exemple, ou @jeanne@instance.example',
    email: 'jeanne@example.org',
    phone: '+33 6 39 98 00 00',
    address: '1 rue de l’Exemple, 75000 Paris',
    domain: 'example.org',
    organization: 'Exemple SARL, ou un SIREN',
    account: 'https://forum.example.org/u/jeanne',
  } as Record<SeedKind, string>,
  profileKinds: {
    personal: 'Perso',
    professional: 'Pro',
    mixed: 'Perso et pro',
  } as Record<ProfileKind, string>,
  entityStatus: {
    unreviewed: 'À vérifier',
    confirmed: 'C’est moi',
    false_positive: 'Pas moi',
  } as Record<EntityStatus, string>,
  scanStatus: {
    running: 'En cours',
    paused: 'En pause',
    cancelled: 'Annulé',
    done: 'Terminé',
  } as Record<ScanStatus, string>,
  runStatus: {
    queued: 'En file',
    running: 'En cours',
    paused: 'En pause',
    rate_limited: 'Limité par la source',
    failed: 'En erreur',
    done: 'Terminé',
    cancelled: 'Annulé',
  } as Record<RunStatus, string>,
  relations: {
    declares: 'déclaré',
    has_account: 'compte',
    mentioned_on: 'mentionné sur',
    uses_email: 'utilise l’email',
    uses_username: 'utilise le pseudo',
    shows_name: 'nom affiché',
    shows_email: 'email affiché',
    links_to: 'lien',
    commits_as: 'commits',
    publishes_key: 'clé PGP publiée',
    key_identity: 'identité de la clé',
    proves: 'preuve d’identité',
    handle_domain: 'domaine du pseudo',
    registered_with: 'enregistré chez',
    registrant: 'titulaire',
    administrative_contact: 'contact administratif',
    technical_contact: 'contact technique',
    uses_service: 'utilise',
    dmarc_reports: 'rapports DMARC',
    dns_contact: 'contact DNS',
    subdomain: 'sous-domaine',
    certificate_email: 'email d’un certificat',
    has_page: 'page',
    shows_phone: 'téléphone affiché',
    shows_address: 'adresse affichée',
    shows_siren: 'SIREN affiché',
    publisher: 'éditeur du site',
    redirects_to: 'redirige vers',
    archived_at: 'archivé',
    archived_page: 'page archivée',
    added_by_hand: 'ajouté par toi',
    described_as: 'description',
    exposed_in: 'exposé dans la fuite',
    company_officer: 'dirigeant de',
    sole_trader: 'entreprise individuelle',
    registered_office: 'siège',
    registered_as: 'au registre',
    officer: 'dirigeant',
    legal_notice: 'annonce légale',
  } as Record<string, string>,
  /** What a search reports, in the order it reads best. */
  runNotes: [
    ['checked', (n) => `${n} vérifié${n > 1 ? 's' : ''}`],
    ['found', (n) => `${n} trouvé${n > 1 ? 's' : ''}`],
    ['uncertain', (n) => `${n} indéterminé${n > 1 ? 's' : ''}`],
    ['lenient', (n) => `${n} écarté${n > 1 ? 's' : ''} (le site dit oui à tous les noms)`],
    ['blocked', (n) => `${n} bloqué${n > 1 ? 's' : ''} par un anti-robot`],
    ['unreachable', (n) => `${n} injoignable${n > 1 ? 's' : ''}`],
    ['skipped', (n) => `${n} ignoré${n > 1 ? 's' : ''} (captcha)`],
    ['excluded', (n) => `${n} exclu${n > 1 ? 's' : ''} (sites adultes)`],
    ['published', (n) => `${n} coordonnée${n > 1 ? 's' : ''} publiée${n > 1 ? 's' : ''}`],
    [
      'redacted',
      (n) => `${n} coordonnée${n > 1 ? 's' : ''} masquée${n > 1 ? 's' : ''} par le registre`,
    ],
    ['unregistered', () => 'domaine libre (pas enregistré)'],
    ['records', (n) => `${n} enregistrement${n > 1 ? 's' : ''} DNS lu${n > 1 ? 's' : ''}`],
    ['services', (n) => `${n} service${n > 1 ? 's' : ''} reconnu${n > 1 ? 's' : ''}`],
    ['certificates', (n) => `${n} certificat${n > 1 ? 's' : ''}`],
    ['subdomains', (n) => `${n} sous-domaine${n > 1 ? 's' : ''}`],
    ['truncated', (n) => `${n} de plus non montré${n > 1 ? 's' : ''}`],
    ['pages', (n) => `${n} page${n > 1 ? 's' : ''} lue${n > 1 ? 's' : ''}`],
    ['archived', (n) => `${n} page${n > 1 ? 's' : ''} archivée${n > 1 ? 's' : ''}`],
    ['notable', (n) => `${n} qui parle${n > 1 ? 'nt' : ''} de toi`],
    ['archive_excluded', () => 'exclu des archives par son propriétaire'],
    ['breaches', (n) => `${n} fuite${n > 1 ? 's' : ''}`],
    ['companies', (n) => `${n} entreprise${n > 1 ? 's' : ''}`],
    ['officers', (n) => `${n} dirigeant${n > 1 ? 's' : ''}`],
    ['notices', (n) => `${n} annonce${n > 1 ? 's' : ''} au BODACC`],
    ['results', (n) => `${n} résultat${n > 1 ? 's' : ''}`],
    ['namesakes', (n) => `${n} écarté${n > 1 ? 's' : ''} (un homonyme au nom plus long)`],
    [
      'search_pages',
      (n) => `${n} page${n > 1 ? 's' : ''} de recherche ou d’annuaire écartée${n > 1 ? 's' : ''}`,
    ],
    ['shops', (n) => `${n} page${n > 1 ? 's' : ''} de boutique écartée${n > 1 ? 's' : ''}`],
    ['files', (n) => `${n} page${n > 1 ? 's' : ''} de fichier écartée${n > 1 ? 's' : ''}`],
    ['robots', (n) => `${n} page${n > 1 ? 's' : ''} exclue${n > 1 ? 's' : ''} par robots.txt`],
  ] as [string, (n: number) => string][],
  categories: {
    accounts: 'Comptes',
    social: 'Réseaux sociaux',
    forums: 'Forums',
    code: 'Code',
    keys: 'Clés',
    domains: 'Domaines',
    archives: 'Archives',
    web: 'Web',
    leaks: 'Fuites',
    registries: 'Registres',
    phone: 'Téléphone',
    demo: 'Démonstration',
  } as Record<string, string>,
  /** The sentence shown for an error code (the server never sends text, only codes). */
  errors: {
    offline: () => 'Narcisse ne répond pas. Est-il toujours lancé ?',
    internal_error: () => 'Erreur inattendue. Le détail est dans le journal de Narcisse.',
    not_found: () => 'Introuvable : peut-être supprimé entre-temps.',
    invalid_request: () => 'Certaines valeurs ne sont pas valides.',
    invalid_value: (p) =>
      `Ce ${(kinds[p.kind as EntityKind] ?? 'champ').toLowerCase()} n’a pas l’air valide.`,
    invalid_seed_kind: () => 'Ce type d’élément ne peut pas servir de point de départ.',
    seed_exists: () => 'Cet élément est déjà dans le profil.',
    profile_busy: () =>
      'Un scan de ce profil est en cours : annule-le avant de supprimer le profil.',
    no_seeds: () => 'Ajoute au moins un élément à surveiller avant de lancer un scan.',
    nothing_to_scan: () => 'Aucune des sources choisies ne sait traiter les éléments de ce profil.',
    unknown_module: () => 'Une des sources choisies n’existe plus.',
    scan_not_running: () => 'Ce scan n’est plus en cours.',
    scan_not_paused: () => 'Ce scan n’est pas en pause.',
    scan_finished: () => 'Ce scan est déjà terminé.',
    run_not_retryable: () => 'Cette recherche ne peut pas être relancée.',
    entity_not_reviewable: () => 'Cet élément vient de toi : il n’y a rien à trier.',
    github_token_rejected: () =>
      'GitHub refuse le token enregistré (expiré ou révoqué ?). Change-le dans les réglages.',
    gitlab_token_rejected: () =>
      'GitLab refuse le token enregistré (expiré ou révoqué ?). Change-le dans les réglages.',
    instance_not_listed: (p) =>
      `L’instance ${typeof p.host === 'string' ? p.host : ''} n’est pas dans la liste : ajoute-la dans les réglages, puis relance un scan.`,
    forbidden_host: () => 'Requête refusée : adresse inattendue.',
    forbidden_origin: () => 'Requête refusée : elle ne vient pas de Narcisse.',
    json_required: () => 'Requête refusée : format inattendu.',
    // Module errors
    rate_limited: (p) => `${host(p)} demande de patienter.`,
    rate_limited_long: (p) =>
      `${host(p)} demande d’attendre ${typeof p.minutes === 'number' ? `${p.minutes} min` : 'longtemps'} : abandonné pour ne pas bloquer le scan, réessaie plus tard.`,
    network_error: (p) => `${host(p)} est injoignable (réseau).`,
    source_timeout: (p) => `${host(p)} met trop de temps à répondre.`,
    source_error: (p) => `${host(p)} a répondu par une erreur${p.status ? ` (${p.status})` : ''}.`,
    source_unavailable: (p) => `${host(p)} est indisponible pour le moment.`,
    source_refused: (p) => `${host(p)} a refusé la demande${p.status ? ` (${p.status})` : ''}.`,
    input_rejected: () => 'Cette source ne sait pas traiter cet élément.',
    no_registry: (p) =>
      `Aucun registre public connu pour l’extension .${typeof p.tld === 'string' ? p.tld : '?'}.`,
    domain_not_found: () => 'Ce domaine n’existe pas dans le DNS.',
    phone_unreadable: () => 'Ce numéro ne peut être un numéro de téléphone nulle part.',
    backup_invalid: () => 'Ce fichier n’est pas une sauvegarde de Narcisse, ou il est abîmé.',
    backup_passphrase_needed: () => 'Cette sauvegarde est chiffrée : indique sa phrase de passe.',
    backup_wrong_passphrase: () => 'Ce n’est pas la bonne phrase de passe pour cette sauvegarde.',
    backup_too_new: (p) =>
      `Cette sauvegarde vient d’une version plus récente de Narcisse (${String(p.version ?? '')}) : mets Narcisse à jour, puis réessaie.`,
    restore_while_scanning: () =>
      'Un scan est en cours : attends sa fin (ou mets-le en pause) avant de restaurer.',
    request_not_sent: () => 'Cette demande n’a pas encore été envoyée : rien à relancer.',
    request_exists: () => 'Cette action est déjà suivie.',
    not_enough_scans: () => 'Il faut au moins deux scans terminés pour comparer.',
    scans_out_of_order: () => 'Le premier scan doit être plus ancien que le second.',
    nothing_to_check: () =>
      'Aucune recherche à refaire pour cette trace (ajoutée à la main, ou ses sources ne sont plus disponibles).',
    searxng_down: () =>
      'Ton instance SearXNG ne répond pas (arrêtée avec l’ordinateur ?) : relance-la depuis la fenêtre « Lancer un scan » ou les Réglages, puis réessaie.',
    searxng_not_set: () => 'Il lui faut l’adresse de ton instance SearXNG, dans les réglages.',
    searxng_json_off: (p) =>
      `${host(p)} refuse les résultats en JSON : active « json » dans « search: formats » de son settings.yml.`,
    invalid_searxng_url: () => 'Cette adresse n’a pas l’air valide (http://… ou https://…).',
    side_unavailable: () =>
      'Narcisse a été lancé depuis un terminal : relance-le avec `narcisse serve --demo`.',
    searxng_demo: () => 'Indisponible en mode démo : rien n’est lancé sur ta machine.',
    docker_missing: () => 'Docker est introuvable. Installe Docker Desktop, puis réessaie.',
    docker_not_running: () =>
      'Docker ne démarre pas. Ouvre Docker Desktop toi-même, attends qu’il soit prêt, puis réessaie.',
    searxng_start_failed: () => 'Docker n’a pas pu lancer SearXNG. Le détail est dans le journal.',
    searxng_not_ready: () =>
      'SearXNG ne répond pas encore. Laisse-lui une minute, puis vérifie l’adresse.',
    site_unreachable: (p) => `Le site de ${host(p)} ne répond pas (ni en https, ni en http).`,
    // The assistant
    llm_off: () => 'Aucun assistant IA n’est choisi : choisis-en un dans les Réglages.',
    llm_remote_consent: () =>
      'Cet assistant envoie la trace hors de ta machine : autorise-le d’abord dans les Réglages.',
    llm_provider_unavailable: () => 'Cet assistant n’est pas proposé de ce côté (démo ou réel).',
    llm_missing: () =>
      'Claude Code n’est pas installé sur cette machine (la commande « claude » est introuvable).',
    llm_not_logged_in: () =>
      'Claude Code n’est pas connecté à ton compte : lance « claude » une fois dans un terminal pour te connecter.',
    llm_quota: () => 'La limite d’usage de ton abonnement est atteinte : réessaie plus tard.',
    llm_timeout: () => 'L’assistant met trop de temps à répondre. Réessaie.',
    llm_failed: () => 'L’assistant n’a pas pu répondre. Le détail est dans le journal.',
    llm_unreadable: () => 'La réponse de l’assistant est illisible. Réessaie.',
    llm_unreachable: (p) =>
      `Rien ne répond à l’adresse ${typeof p.address === 'string' ? p.address : 'réglée'} : le serveur est-il lancé ?`,
    llm_model_missing: (p) =>
      `Le serveur n’a pas le modèle ${typeof p.model === 'string' ? `« ${p.model} »` : 'choisi'} : télécharge-le, ou choisis-en un autre.`,
    llm_model_unset: () => 'Choisis un modèle dans les Réglages.',
    llm_key_rejected: () => 'Le service refuse la clé enregistrée (expirée ou fausse ?).',
    llm_url_missing: () => 'Il manque l’adresse du service, dans les Réglages.',
    invalid_llm_url: () => 'Cette adresse n’a pas l’air valide (http://… ou https://…).',
    llm_letter_changed: () =>
      'La lettre proposée avait perdu les articles de loi de l’originale : elle a été écartée. Réessaie.',
    pull_running: () => 'Un modèle est déjà en cours de téléchargement.',
    mcp_off: () =>
      'L’accès par un assistant connecté (MCP) est coupé : coche-le dans les Réglages pour l’ouvrir.',
    pull_failed: () => 'Ollama n’a pas pu télécharger ce modèle. Le détail est dans le journal.',
    ollama_missing: () =>
      'Ollama ne répond pas : installe-le (ollama.com) ou lance-le, puis réessaie.',
    annotation_not_ready: () => 'Cette réponse n’est pas encore arrivée.',
    annotation_not_applicable: () => 'Cet avis ne tranche pas : il n’y a rien à appliquer.',
    annotation_not_editable: () => 'Seule une explication se modifie.',
    module_crashed: () => 'Le module a rencontré un bug. Le détail est dans le journal.',
    module_unavailable: () => 'Ce module n’est plus disponible (mode démo désactivé ?).',
  } as Record<string, (p: Params) => string>,
  unexpectedError: (code: string) => `Erreur inattendue (${code}).`,

  common: {
    retry: 'Réessayer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    remove: 'Retirer',
    close: 'Fermer',
    delete: 'Supprimer',
    loading: 'Chargement…',
  },
  shell: {
    thisPage: 'Cette page',
    notFound: 'Page introuvable',
    backToProfiles: 'Retour aux profils',
    skip: 'Aller au contenu',
    navigation: 'Navigation',
    profiles: 'Profils',
    sources: 'Sources',
    password: 'Mot de passe',
    settings: 'Réglages',
    reconnecting: 'Reconnexion…',
    switching: 'Narcisse redémarre…',
    newVersion: (version: string) => `Narcisse ${version} est disponible.`,
    getIt: 'La télécharger',
    leaveDemo: 'Revenir à mes données',
    demoBanner:
      'Mode démo : le module de démonstration invente des résultats, sans rien interroger.',
    theme: 'Thème',
    themes: { system: 'Comme le système', light: 'Clair', dark: 'Sombre' },
  },
  errorBoundary: {
    failed: (what: string) => `${what} a rencontré un problème.`,
    details: 'Le détail est dans le journal de Narcisse. Tes données ne sont pas touchées.',
  },
  seeds: {
    title: 'Ce qui t’identifie',
    intro:
      'Les scans partent de ces éléments. Un élément ignoré reste noté mais n’est pas cherché.',
    value: 'Valeur',
    add: 'Ajouter',
    none: 'Rien encore. Commence par ton nom, un pseudo ou un email.',
    ignored: 'Ignoré',
    watched: 'Surveillé',
    remove: (value: string) => `Retirer ${value}`,
    variants: 'Variantes',
    variantsIntro: 'Souvent écrit aussi :',
    addVariant: (value: string) => `Ajouter le pseudo ${value}`,
    isElement: 'Élément du profil : les prochains scans partiront aussi de lui.',
    added: 'Ajouté aux éléments du profil : lance un scan pour fouiller à partir de lui.',
    addAsElement: 'Ajouter comme élément',
  },
  searxng: {
    backUp: 'SearXNG répond de nouveau.',
    down: 'Ton instance SearXNG ne répond pas : elle s’est sans doute arrêtée avec l’ordinateur.',
    restart: 'Relancer SearXNG',
    steps: {
      desktop: 'Démarrage de Docker Desktop (ça peut prendre une minute)…',
      compose: 'Lancement de SearXNG avec Docker…',
      waiting: 'Attente de la première réponse de SearXNG…',
    } as Record<string, string>,
    starting: 'Lancement…',
    ready: 'C’est prêt.',
    noDocker: 'Docker n’est pas installé : installe Docker Desktop, puis réessaie.',
  },

  tabs: {
    graphe: 'Graphe',
    liste: 'Liste',
    elements: 'Éléments',
    recherche: 'Recherche',
    'a-faire': 'À faire',
    scans: 'Scans',
  },
  review: { sort: (what: string) => `Trier ${what}` },
  sourcesPage: { byHand: 'ajoutée par toi' },
  risk: {
    levels: { low: 'faible', medium: 'moyen', high: 'élevé', critical: 'critique' },
    reasons: {
      identity: () => 'C’est toi : le point de départ du profil.',
      declared: () => 'Un élément que tu as déclaré.',
      confirmed: () => 'Tu as dit « c’est moi ».',
      rejected: () => 'Tu as dit « pas moi ».',
      sources: () => 'Ce qu’en dit la source qui l’a trouvée.',
      no_source_confidence: () =>
        'La source n’a pas dit à quel point elle est sûre : une chance sur deux.',
      several_sources: (p) => `Trouvée par ${String(p.count)} sources indépendantes.`,
      corroborated: (p) =>
        `Elle relie ${String(p.count)} de tes éléments ou traces confirmées entre eux.`,
      via_confirmed: (p) => `Trouvée à partir d’une trace que tu as confirmée (${str(p.trace)}).`,
      via_rejected: () => 'Trouvée seulement à partir de traces que tu as rejetées.',
      unreviewed_cap: () => 'Pas encore triée : au plus 95 tant que tu ne l’as pas confirmée.',
      identity_risk: () => 'Ton identité elle-même n’est pas une trace.',
      not_public: () => 'Trouvé nulle part en public pour l’instant.',
      kind: (p) => `${kinds[str(p.kind) as EntityKind] ?? 'Trace'} : exposition de base.`,
      leaked_passwords: () => 'Les mots de passe de cette fuite sont lisibles.',
      leak_secured: (p) =>
        `Tu as changé ce mot de passe le ${longDay(str(p.day))} : ses mots de passe ne comptent plus.`,
      leaked_identity: () => 'Cette fuite contient des pièces d’identité ou des données bancaires.',
      birth_published: () => 'Le registre publie un mois et une année de naissance.',
      adult_site: () => 'Un compte sur un site adulte.',
      data_broker: (p) =>
        `Une fiche chez ${str(p.source) || 'un courtier en données'}, qui revend des contacts.`,
      expected_professional: () =>
        'Attendu en public pour un profil pro (ton entreprise, ton domaine, le registre) : compte moitié moins.',
      movements: () => 'Ce site peut montrer tes déplacements.',
      sensitive_subdomain: (p) =>
        `Le sous-domaine « ${str(p.label)} » désigne un accès à tes machines ou à tes fichiers.`,
      registry_contact: () => 'Une coordonnée que le registre d’un domaine publie.',
      archived: () => 'Une archive du web en garde une copie.',
      weighted: () =>
        'Pondéré par la confiance : une trace qui n’est peut-être pas toi compte moins.',
    } as Record<string, (p: Params) => string>,
  },

  welcome: {
    title: 'Bienvenue dans Narcisse',
    intro:
      'Tu décris qui tu es, Narcisse cherche ce qu’Internet montre de toi, te dit ce que ça expose et t’aide à le réduire.',
    sections: [
      [
        'Qui tu peux chercher',
        'Toi, ou quelqu’un qui te l’a demandé explicitement. Chercher une personne à son insu, la surveiller ou la harceler est interdit : ces usages sont souvent illégaux. Même publique, une information reste une donnée personnelle, protégée par le RGPD en Europe.',
      ],
      [
        'Ce qui sort de ta machine',
        'Tes données restent sur ton ordinateur : pas de compte, pas de serveur, aucune télémétrie. Un scan envoie seulement ce que tu as décrit aux sources que tu coches, comme ton navigateur le ferait. La page « Sources » dit qui est contacté.',
      ],
      [
        'Ce que Narcisse ne fera jamais',
        'Il ne se connecte à aucun compte et n’envoie rien en ton nom : il prépare les demandes de suppression, c’est toi qui les envoies. Ses résultats sont des pistes, à vérifier : il peut confondre des homonymes.',
      ],
    ] as [string, string][],
    start: 'J’ai compris, commencer',
    tryIt: 'Essayer avec un exemple',
    tryHint:
      'L’exemple utilise une identité inventée et ne contacte aucun site. Ses données restent à part, et un bouton te ramène ici.',
  },
  nextStep: {
    seeds: 'Première étape : ajoute ton nom, un pseudo ou un email.',
    seedsLink: 'Aller aux éléments',
    scan: 'Prochaine étape : clique sur « Lancer un scan ». Narcisse interroge les sources publiques et les résultats arrivent ici au fil de l’eau.',
  },
  profiles: {
    intro: 'Un profil rassemble ce qui t’identifie : noms, pseudos, emails… Narcisse part de là.',
    loading: 'Chargement des profils…',
    none: 'Aucun profil pour l’instant. Crée le premier, par exemple « Perso ».',
    new: 'Nouveau profil',
    newHint: 'Tu ajouteras ensuite ce qui t’identifie (noms, pseudos, emails…).',
    name: 'Nom du profil',
    namePlaceholder: 'Jeanne Exemple (perso)',
    kind: 'Type',
    creating: 'Création…',
    create: 'Créer',
    makingDemoGraph: 'Création du graphe fictif…',
    demoGraph: 'Graphe fictif',
    demoGraphOf: (count: string) => `Profil fictif de ${count} traces`,
  },
  profile: {
    loading: 'Chargement du profil…',
    views: 'Vues du profil',
    toRemind: 'à relancer',
    theGraph: 'Le graphe',
    thisView: 'Cette vue',
    loadingView: 'Chargement de la vue…',
    delete: 'Supprimer le profil',
    deleteTitle: (name: string) => `Supprimer « ${name} » ?`,
    deleteText:
      'Le profil, ses éléments, ses scans et tout ce qu’ils ont trouvé sont effacés de cet ordinateur.',
    keep: 'Garder',
    loadingScans: 'Chargement des scans…',
    noScan: 'Aucun scan encore.',
    checkOf: (trace: string) => `vérification de « ${trace} »`,
    scheduled: 'programmé',
  },
  scan: {
    start: 'Lancer un scan',
    watched: (count: number) =>
      `${count} élément${count > 1 ? 's' : ''} surveillé${count > 1 ? 's' : ''}. Choisis les sources à interroger.`,
    loadingSources: 'Chargement des sources…',
    noSource: 'Aucune source disponible pour ces éléments pour l’instant.',
    fake: 'fictif',
    accepts: 'Accepte :',
    starting: 'Lancement…',
    go: 'Lancer',
    results: (count: number) => `${count} résultat${count > 1 ? 's' : ''}`,
  },

  exports: {
    saved: 'Export enregistré dans tes téléchargements. Il contient tes données.',
    export: 'Exporter',
    warning: 'Le fichier contiendra tes données',
    html: 'Rapport à lire ou imprimer (HTML)',
    csv: 'Les traces, pour un tableur (CSV)',
    json: 'Tout, en JSON',
  },
  leads: {
    title: 'Pistes',
    intro:
      'Les traces assez sûres (confiance d’au moins 60) pour qu’un scan parte aussi d’elles, et qui ne sont pas encore des éléments. Les plus sûres d’abord.',
    loading: 'Recherche des pistes…',
    none: 'Aucune piste pour l’instant : les scans en trouveront en fouillant tes éléments.',
    scores: (confidence: number, level: string, risk: number) =>
      `Confiance ${confidence} · risque ${level} (${risk})`,
    dismissLead: (value: string) => `Écarter la piste ${value}`,
    dismiss: 'Écarter',
    rescanTitle: 'Relancer les scans tout seul',
    rescanIntro:
      'Tant que Narcisse tourne (coche « Démarrer avec Windows » dans le menu de son icône pour qu’il tourne toujours), il relance un scan du profil avec ses sources cochées par défaut, puis te dit ce qui a changé. Un ordinateur éteint rattrape le scan au démarrage suivant.',
    rescan: 'Relancer un scan',
    rescans: {
      never: 'Jamais : je les lance moi-même',
      weekly: 'Chaque semaine',
      monthly: 'Chaque mois',
    },
    nextScan: (day: string) => `Prochain scan vers le ${day}.`,
    firstScheduled: 'Le premier scan programmé suivra ton premier scan.',
    pivotTitle: 'Suivre les pistes pendant les scans',
    pivotIntro:
      'Une piste est une trace trouvée qui pourrait servir de point de départ (un email lu dans un profil, un domaine cité dans une bio…). Par défaut, Narcisse te les propose ci-dessus et tu choisis. Il peut aussi suivre de lui-même les plus sûres (confiance d’au moins 70), 25 au plus par scan, jamais une trace que tu as rejetée.',
    pivot: 'Suivre les pistes sûres automatiquement',
    depths: [
      'Non : je valide chaque piste',
      'Oui, à un saut des éléments',
      'Oui, jusqu’à deux sauts',
    ],
  },

  requests: {
    gone: (day: string) => `Disparue : le scan du ${day} ne l’a plus trouvée.`,
    stillThere: (day: string) => `Toujours là au scan du ${day}.`,
    sentOn: (day: string) => `envoyée le ${day}`,
    sentOnCap: (day: string) => `Envoyée le ${day}`,
    remindedOn: (day: string) => `relancée le ${day}`,
    toRemind: 'à relancer',
    reminderFrom: (day: string) => `relance possible le ${day}`,
    loading: 'Chargement de tes demandes…',
    exposure: 'Ton exposition',
    exposureIntro:
      'Les traces qui sont à toi (ou pas encore triées) et que l’on trouve encore en public, par niveau de risque. Une trace qu’un scan ne trouve plus après ta demande en sort.',
    byLevel: 'Traces par niveau de risque',
    seeThem: ' : voir ces traces',
    levelTraces: (level: string) => `Traces au risque ${level}`,
    loadingLevel: 'Chargement des traces…',
    counts: (traces: number, running: number, due: number, gone: number) =>
      `${traces} trace${traces > 1 ? 's' : ''} exposée${traces > 1 ? 's' : ''} · ${running} demande${running > 1 ? 's' : ''} en cours` +
      (due > 0 ? ` · ${due} à relancer` : '') +
      (gone > 0 ? ` · ${gone} trace${gone > 1 ? 's' : ''} disparue${gone > 1 ? 's' : ''}` : ''),
    historyLater: 'L’évolution apparaîtra après ton prochain scan.',
    historySummary: (first: string, firstDay: string, last: string, lastDay: string) =>
      `Exposition : ${first} au scan du ${firstDay}, ${last} au scan du ${lastDay}.`,
    historyCaption: (first: string, last: string, scans: number) =>
      `Exposition ${first} → ${last}, sur tes ${scans} derniers scans`,
    groups: { due: 'À relancer', running: 'En cours', todo: 'À faire', done: 'Terminées' },
    yours: 'Tes demandes',
    none: 'Rien à suivre pour l’instant. Dans le détail d’une trace, « Que faire ? » te dit quoi faire ; « Ajouter à « À faire » » ou « Je l’ai envoyée » la fait suivre ici.',
    status: 'Statut',
    to: (recipient: string) => `à ${recipient}`,
    checkStarted: 'Vérification lancée : les recherches qui l’avaient trouvée repassent.',
    see: 'Voir',
    checkNow: 'Vérifier maintenant',
    stop: 'Ne plus suivre',
    prepareReminder: 'Préparer la relance',
    reminder: 'Relance',
    reminderIntro:
      'Un mois sans réponse : le RGPD te permet de relancer, puis de saisir la CNIL. Narcisse n’envoie rien.',
    reminderLang: 'Langue de la relance',
    preparing: 'Préparation de la relance…',
    reminded: 'Relance notée : la prochaine sera proposée dans un mois.',
    sent: 'C’est envoyé',
  },
  letters: {
    copied: 'Texte copié.',
    copiedPaste: 'Texte copié : colle-le dans le message.',
    copyFailed: 'Copie impossible : sélectionne le texte et copie-le à la main.',
    copy: 'Copier le texte',
    openMail: 'Ouvrir dans ma messagerie',
  },

  actions: {
    delete_account: {
      title: 'Supprimer le compte',
      what: 'Va sur la page de suppression du site, connecté à ton compte.',
    },
    delete_account_unknown: {
      title: 'Supprimer le compte',
      what: 'Narcisse ne connaît pas ce site : cherche « supprimer mon compte » dans ses réglages. S’il n’y en a pas, écris-lui.',
    },
    cannot_delete: {
      title: 'Le site ne permet pas de supprimer le compte',
      what: 'Demande-lui d’effacer tes données : le RGPD l’oblige à te répondre sous un mois.',
    },
    ask_site: {
      title: 'Demander au site d’effacer la page',
      what: 'Écris au responsable du site (mentions légales, page « données personnelles »).',
    },
    ask_author: {
      title: 'Demander à l’auteur de retirer ce qui te concerne',
      what: 'Narcisse a trouvé cette page par une recherche, pas depuis un de tes pseudos : elle te mentionne sans être forcément ton compte (un proche, une école, un groupe…). Écris à qui l’a publiée ; sans réponse, demande l’effacement au site.',
    },
    delete_account_if_yours: {
      title: 'Si ce compte est le tien, le supprimer',
      what: 'Va sur la page de suppression du site, connecté à ce compte.',
    },
    dereference: {
      title: 'Faire déréférencer la page',
      what: 'Même si la page reste, les moteurs de recherche peuvent cesser de la montrer quand on cherche ton nom. Colle le texte préparé dans leur formulaire.',
    },
    broker_opt_out: {
      title: 'Te faire retirer de ce courtier',
      what: 'Ce site revend des coordonnées. Demande ton retrait et oppose-toi au traitement de tes données.',
    },
    directory_objection: {
      title: 'T’opposer à la republication du registre',
      what: 'Ce site republie les données du registre des entreprises. Oppose-toi ; si tu es entrepreneur individuel, passe aussi ta fiche INSEE en diffusion partielle : les sites qui la reprennent suivent.',
    },
    archive_removal: {
      title: 'Retirer les copies archivées',
      what: 'L’Internet Archive retire des captures sur demande, une fois prouvé que tu en es l’auteur.',
    },
    keyserver_hide: {
      title: 'Retirer ton adresse du serveur de clés',
      what: 'Le serveur t’envoie un lien de confirmation par email.',
    },
    secure_leak: {
      title: 'Rendre la fuite inoffensive',
      what: 'Une fuite ne s’efface pas. Change le mot de passe de ce site et partout où tu l’as réutilisé, active la double authentification, et vérifie tes mots de passe dans la page « Mot de passe ».',
    },
    commit_email: {
      title: 'Ne plus publier ton adresse dans tes commits',
      what: 'Utilise l’adresse « noreply » de GitHub pour tes prochains commits. Les anciens la gardent, sauf à réécrire l’historique de tes dépôts.',
    },
    certificate_email: {
      title: 'Une adresse dans un certificat',
      what: 'Les journaux de certificats sont publics et ne s’effacent pas. Ne mets plus d’adresse personnelle dans tes prochains certificats.',
    },
    phone_opposition: {
      title: 'Limiter l’usage de ton numéro',
      what: 'Inscris-le sur Bloctel contre le démarchage, et demande la liste rouge à ton opérateur pour qu’il ne paraisse dans aucun annuaire.',
    },
    restrict_subdomain: {
      title: 'Fermer ou protéger ce sous-domaine',
      what: 'Retire l’enregistrement DNS s’il ne sert plus, ou mets le service derrière un VPN ou une authentification. Les journaux de certificats le garderont : un certificat générique (*.ton-domaine) évite d’en publier d’autres.',
    },
    whois_privacy: {
      title: 'Masquer tes coordonnées dans l’annuaire des domaines',
      what: 'Demande à ton bureau d’enregistrement (registrar) de masquer tes données personnelles. Pour un .fr, c’est le cas par défaut pour un particulier : vérifie ta fiche.',
    },
    registry_diffusion: {
      title: 'Limiter ce que publie le registre',
      what: 'Si tu es entrepreneur individuel, l’INSEE peut passer ta fiche en diffusion partielle (avec FranceConnect). Les annonces du BODACC sont des publications légales : elles restent, mais tu peux en demander le déréférencement.',
    },
    keep_professional: {
      title: 'À garder : attendu pour un profil pro',
      what: 'C’est ce qu’un profil pro montre normalement. Vérifie juste qu’il n’en dit pas plus que nécessaire.',
    },
  } as Record<string, { title: string; what: string }>,
  difficulty: {
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
    limited: 'Limité',
    impossible: 'Impossible',
  } as Record<'easy' | 'medium' | 'hard' | 'limited' | 'impossible', string>,
  letterKinds: {
    erasure: 'Demande d’effacement (RGPD, art. 17)',
    objection: 'Opposition (RGPD, art. 21)',
    account_deletion: 'Demande de suppression du compte',
    archive: 'Demande de retrait à l’Internet Archive',
    dereference: 'Texte pour le formulaire de déréférencement',
  } as Record<string, string>,
  requestStatus: {
    todo: 'À faire',
    sent: 'Envoyée',
    waiting: 'En attente',
    done: 'Faite',
    refused: 'Refusée',
  } as Record<'todo' | 'sent' | 'waiting' | 'done' | 'refused', string>,

  run: {
    quoted: (value: string) => `« ${value} »`,
    followed: (hops: number) => `piste suivie (${hops} saut${hops > 1 ? 's' : ''})`,
    progress: (percent: number) => `Progression : ${percent} %`,
    left: (time: string) => `reste ≈ ${time}`,
    resumesIn: (time: string) => `reprise dans ${time}`,
    retryIn: (time: string) => `nouvel essai dans ${time}`,
    attempt: (count: number) => `essai ${count}`,
  },
  scanPage: {
    list: 'Liste des résultats',
    open: (url: string) => `Ouvrir ${url}`,
    confidence: (percent: number) => `confiance ${percent} %`,
    pause: 'Pause',
    resume: 'Reprendre',
    cancelTitle: 'Annuler ce scan ?',
    cancelText: 'Les recherches en cours s’arrêtent. Les résultats déjà trouvés restent.',
    goOn: 'Continuer le scan',
    cancelScan: 'Annuler le scan',
    loading: 'Chargement du scan…',
    title: 'Scan',
    scheduled: 'Scan programmé.',
    searxngDown: (count: number) =>
      count > 1
        ? `${count} recherches web n’ont pas pu se faire : ton instance SearXNG ne répondait pas.`
        : 'Une recherche web n’a pas pu se faire : ton instance SearXNG ne répondait pas.',
    retrySearches: (count: number) =>
      count > 1 ? `Refaire ces ${count} recherches` : 'Refaire cette recherche',
    since: 'Depuis le scan précédent :',
    details: 'Voir le détail',
    check: (trace: string) =>
      `Vérification de « ${trace} » : seules les recherches qui l’avaient trouvée repassent. À la fin, ta demande dans « À faire » dit si elle a disparu.`,
    runs: 'Recherches',
    followed: (count: number) =>
      `${count} piste${count > 1 ? 's' : ''} suivie${count > 1 ? 's' : ''}`,
    capped: (count: number) =>
      `${count} laissée${count > 1 ? 's' : ''} (plafond de 25 par scan atteint : ajoute-les comme éléments si tu veux qu’elles soient fouillées)`,
    results: 'Résultats',
    live: 'en direct',
    resultKind: 'Type de résultat',
    allKinds: 'Tous les types',
    search: 'Chercher dans les résultats',
    showNotMe: 'Afficher les « pas moi »',
    filtering: 'Filtrage des résultats…',
    loadingResults: 'Chargement des résultats…',
    willAppear: 'Les résultats apparaîtront ici dès qu’ils arrivent.',
    noResult: 'Aucun résultat.',
    shown: (shown: number, total: number) =>
      `${shown} résultats affichés sur ${total} : affine le filtre pour voir les autres.`,
    newTraces: (count: number) =>
      `${count} nouvelle${count > 1 ? 's' : ''} trace${count > 1 ? 's' : ''}`,
    gone: (count: number) => `${count} disparue${count > 1 ? 's' : ''}`,
    modified: (count: number) => `${count} modifiée${count > 1 ? 's' : ''}`,
    nothingNew: 'rien de nouveau.',
  },

  diff: {
    title: 'Ce qui a changé',
    intro: 'Entre deux scans terminés (les vérifications d’une seule trace ne comptent pas).',
    from: 'Du scan',
    to: 'au scan',
    comparing: 'Comparaison…',
    groups: {
      new: { title: 'Nouvelles', what: 'Vues pour la première fois.' },
      gone: {
        title: 'Disparues',
        what: 'Les recherches qui les avaient trouvées sont repassées sans erreur, sans les revoir.',
      },
      modified: { title: 'Modifiées', what: 'La page ou le profil a changé de contenu.' },
      unchecked: {
        title: 'Non revérifiées',
        what: 'Pas revues, mais leurs recherches ne sont pas toutes repassées : rien à en conclure.',
      },
    },
    showAll: (count: number) => `Tout afficher (${count})`,
  },

  activity: {
    title: 'Activité',
    running: (count: number) => `${count} tâche${count > 1 ? 's' : ''} en cours`,
    intro: 'Les scans en cours et ceux des dernières 24 heures.',
    connecting: 'Connexion à Narcisse…',
    none: 'Aucun scan en cours. Lance-en un depuis un profil.',
    pullDone: 'Téléchargé : c’est le modèle de ton assistant.',
    pullCancelled: 'Annulé.',
    pullOf: (model: string | null) => `Téléchargement de ${model ?? 'un modèle'}`,
    pullTitle: (model: string) => `Modèle ${model} pour l’assistant`,
    pullProgress: 'Progression du téléchargement',
    pullCancel: 'Annuler le téléchargement',
    scanOf: (name: string) => `Scan de ${name}`,
  },

  graph: {
    shownOf: (shown: number, total: number) => `${shown} trace${shown > 1 ? 's' : ''} sur ${total}`,
    traces: (count: number) => `${count} trace${count > 1 ? 's' : ''}`,
    loading: 'Chargement du graphe…',
    group: 'Regrouper',
    groupings: { none: 'Aucun', kind: 'Par type', source: 'Par source', site: 'Par site' },
    foldLeaves: 'Replier les feuilles',
    fit: 'Tout voir',
    truncated: 'Trop de traces pour toutes les dessiner : les plus récemment vues sont affichées.',
    empty:
      'Rien à relier pour l’instant : lance un scan, les traces apparaîtront ici au fil de l’eau.',
    label: (count: number) => `Graphe de ${count} traces. La vue Liste en donne le même contenu.`,
    foldThese: (folded: boolean, count: number) =>
      `${folded ? 'Déplier' : 'Replier'} ses ${count} trace${count > 1 ? 's' : ''} isolée${count > 1 ? 's' : ''}`,
    legend: 'Légende',
    settling: 'Mise en place du graphe…',
  },
  list: {
    loading: 'Chargement des traces…',
    order: 'Afficher d’abord',
    orders: {
      recent: 'les plus récentes',
      risk: 'les plus exposantes',
      confidence: 'les plus sûres',
    },
    label: 'Liste des traces',
    goneOn: (day: string) => `disparue le ${day}`,
    risk: (level: string, points: number) => `risque ${level} (${points})`,
    seenOn: (day: string) => `vue le ${day}`,
    none: 'Aucune trace avec ces filtres.',
    seeInGraph: 'Voir dans le graphe',
  },
  panel: {
    label: 'Détail de la trace',
    title: 'Trace',
    close: 'Fermer le détail',
    loading: 'Chargement de la trace…',
    confidence: 'Confiance',
    risk: 'Risque',
    declared: 'déclaré par toi',
    firstSeen: 'Vue d’abord',
    lastSeen: 'Vue en dernier',
    gone: 'Disparue',
    goneSince: (day: string) => `plus trouvée depuis le ${day}`,
    relations: (count: number) => `Relations (${count})`,
    proofs: (count: number) => `Preuves (${count})`,
    nothingToProve: 'Déclaré par toi : rien à prouver.',
    hash: (start: string) => `empreinte ${start}…`,
    to: 'vers',
    from: 'depuis',
  },

  path: {
    title: 'Comment est-ce relié à…',
    linkTo: 'Relier à une trace',
    another: 'une autre trace',
    you: 'toi',
    none: (filtered: boolean) =>
      `Rien ne relie ces deux traces${filtered ? ' parmi celles affichées' : ''}.`,
    links: (count: number) => `${count} lien${count > 1 ? 's' : ''}`,
    clear: 'Effacer le chemin',
  },
  groupPanel: {
    label: 'Détail du groupe',
    title: 'Groupe',
    open: (count: number) => `Déplier les ${count} traces`,
    more: (count: number) => `… et ${count} autres : déplie le groupe pour les voir.`,
  },
  views: {
    title: 'Vues',
    saved: 'Vues enregistrées',
    delete: (name: string) => `Supprimer la vue ${name}`,
    none: 'Aucune vue enregistrée. Une vue garde les filtres, les groupes, les replis, la trace choisie et le cadrage.',
    saveCurrent: 'Enregistrer la vue actuelle',
    name: 'Nom de la vue',
    savedToast: (name: string) => `Vue « ${name} » enregistrée.`,
  },
  scores: {
    confidence: 'Confiance (est-ce toi ?)',
    risk: 'Risque (à quel point ça t’expose ?)',
    why: 'Pourquoi ces scores ?',
  },
  search: {
    label: 'Chercher une trace (raccourci : /)',
    placeholder: 'Chercher une trace…  /',
    found: 'Traces trouvées',
    none: 'Aucune trace ne correspond.',
  },
  filters: {
    title: 'Filtres',
    active: '(actifs)',
    kinds: 'Types',
    declared: 'Déclaré par toi',
    hideGone: 'Masquer les disparues',
    minConfidence: 'Confiance minimale',
    allConfidences: 'Toutes',
    percentAndMore: (percent: number) => `${percent} % et plus`,
    minRisk: 'Risque minimal',
    allRisks: 'Tous',
    andMore: (level: string) => `${level} et plus`,
    since: 'Vues depuis le',
    reset: 'Tout afficher',
  },
  slider: {
    now: 'Maintenant',
    atScan: (day: string) => `Au scan du ${day}`,
    scanOf: (day: string) => `Scan du ${day}`,
    appeared: (count: number) => `${count} apparue${count > 1 ? 's' : ''} à ce scan`,
  },

  remediation: {
    loading: 'Recherche de ce que tu peux faire…',
    title: 'Que faire ?',
    intro: 'Narcisse prépare, tu envoies : rien ne part tout seul.',
    noAnswer: 'Pas de réponse sous un mois à une demande RGPD ?',
    complaint: 'Plainte à la CNIL',
    openPage: 'Ouvrir la page',
    added: 'Ajoutée à « À faire ».',
    addToDo: 'Ajouter à « À faire »',
    passwordChanged: 'J’ai changé ce mot de passe',
    passwordChangedOn: (day: string) =>
      `Mot de passe changé le ${day} : cette fuite ne compte plus ses mots de passe.`,
    undo: 'Annuler',
    followed: 'Suivie',
    seeToDo: 'Voir dans « À faire »',
    request: 'Demande',
    prepare: 'Préparer la demande',
    dialogIntro: (byMail: boolean) =>
      `Relis-la et complète les « [à compléter] ». Narcisse n’envoie rien : c’est toi qui l’envoies${byMail ? ', depuis ta messagerie' : ', dans le formulaire du moteur'}.`,
    letterLang: 'Langue de la demande',
    recipient: 'Destinataire',
    recipientHint: 'l’adresse du site (mentions légales, page « données personnelles »)',
    subject: 'Objet',
    text: 'Texte',
    followedToast: 'Suivie dans « À faire » : une relance te sera proposée dans un mois.',
    sent: 'Je l’ai envoyée',
  },

  dorks: {
    name: 'Les pages qui citent ce nom exact.',
    linkedin: 'Ton profil LinkedIn, et ceux qui te citent.',
    cv: 'Un CV en ligne.',
    documents: 'Des documents : comptes rendus, annuaires, listes de participants…',
    registers: 'Les registres d’entreprises : dirigeant, associé, auto-entrepreneur.',
    details: 'Des coordonnées, une date de naissance.',
    withOrganization: (organization: string) => `Ce nom avec ${organization}.`,
    username: 'Les pages qui citent ce pseudo.',
    inUrl: 'Les adresses qui le contiennent : des profils, souvent.',
    email: 'Les pages qui citent cette adresse.',
    emailDocuments: 'Des documents et des listes qui la contiennent.',
    local: 'Ce qui précède le @ : souvent un pseudo.',
    phone: 'Ce numéro, écrit de plusieurs façons.',
    site: 'Les pages du site que les moteurs gardent, oubliées comprises.',
    citing: 'Qui cite ce site.',
    exact: 'Les pages qui citent exactement ceci.',
  },
  assisted: {
    title: 'Recherche assistée',
    intro:
      'Narcisse n’interroge pas les moteurs de recherche : il te prépare les recherches qui valent la peine, tu les ouvres dans ton navigateur. Quand une page parle de toi, colle son adresse dans le cadre « Ajouter une page » : elle rejoint tes traces.',
    noSeed: 'Ajoute d’abord des éléments à surveiller (un nom, un pseudo, un email…).',
    searchOn: (query: string, engine: string) => `Chercher ${query} sur ${engine} (nouvel onglet)`,
    added: 'Page ajoutée à tes traces.',
    addPage: 'Ajouter une page',
    url: 'Adresse d’une page qui parle de toi',
    note: 'Ce qu’elle dit de toi (facultatif)',
    notePlaceholder: 'Mon nom dans un compte rendu…',
    adding: 'Ajout…',
    addToTraces: 'Ajouter à mes traces',
    addedShort: 'Ajoutée :',
    seeInGraph: 'la voir dans le graphe',
  },

  password: {
    title: 'Un mot de passe a-t-il fuité ?',
    intro:
      'Narcisse cherche ton mot de passe parmi les centaines de millions qu’ont révélés des fuites de données, sans jamais le faire sortir de cette page : elle calcule son empreinte (SHA-1), n’en envoie que les 5 premiers caractères à Pwned Passwords, qui répond avec toutes les empreintes qui commencent pareil, et la comparaison se fait ici. Rien n’est gardé.',
    label: 'Mot de passe à vérifier',
    checking: 'Vérification…',
    check: 'Vérifier',
    appearsBefore: 'Ce mot de passe apparaît',
    times: (count: string) => `${count} fois`,
    appearsAfter:
      'dans des fuites connues : ne l’utilise plus nulle part, et change-le là où tu t’en sers encore.',
    clean:
      'Ce mot de passe n’apparaît dans aucune fuite connue. Ça ne veut pas dire qu’il est solide : long et unique pour chaque site reste la règle.',
    credit: 'Données : Pwned Passwords, de Have I Been Pwned (Troy Hunt), licence CC BY 4.0.',
  },
  sources: {
    intro:
      'Ce que Narcisse interroge, à qui il le demande et à quel rythme. Toutes ces sources sont publiques et gratuites ; aucune ne se connecte à un compte.',
    demo: 'En mode démo, seul le module de démonstration est proposé.',
    startsFrom: 'Part de',
    finds: 'Trouve',
    contacts: 'Contacte',
    pace: 'Rythme',
    rate: (requests: number, seconds: number) =>
      `au plus ${requests} requête${requests > 1 ? 's' : ''} toutes les ${seconds} s par site`,
    licence: 'Licence',
    docs: 'Documentation',
    noHost: 'aucun site (rien ne sort de ta machine)',
    sites: (count: number) => `${count} sites (voir la liste)`,
  },

  backups: {
    title: 'Sauvegarde',
    intro:
      'Tous tes profils, leurs traces, tes demandes et tes réglages, dans un fichier .narcisse : pour les garder ailleurs, ou passer sur un autre ordinateur.',
    saved: 'Sauvegarde enregistrée dans tes téléchargements.',
    passphrase: 'Phrase de passe (facultative)',
    passphraseHelp:
      'Avec une phrase de passe, la sauvegarde est chiffrée et garde aussi tes tokens GitHub et GitLab, et la clé de ton assistant IA. Ne la perds pas : sans elle, personne ne pourra relire la sauvegarde, pas même Narcisse.',
    saving: 'Sauvegarde…',
    download: 'Télécharger une sauvegarde',
    restored: (profiles: number, day: string, safety: string) =>
      `Restauré : ${profiles} profil${profiles > 1 ? 's' : ''} de la sauvegarde du ${day}. Tes données d’avant sont gardées dans ${safety}.`,
    restoreTitle: 'Restaurer une sauvegarde',
    file: 'Fichier .narcisse',
    itsPassphrase: 'Sa phrase de passe, si elle en a une',
    restoring: 'Restauration…',
    restore: 'Restaurer',
    confirmTitle: 'Remplacer toutes tes données ?',
    confirmText:
      'Tes profils, traces, demandes et réglages actuels sont remplacés par ceux de la sauvegarde. Ils sont d’abord gardés dans une sauvegarde de sécurité, dans le dossier de Narcisse.',
  },

  settings: {
    intro: (dir: string | undefined) =>
      `Rangés sur cette machine${dir ? ` (${dir})` : ''}, jamais envoyés ailleurs.`,
    loading: 'Chargement des réglages…',
    languageTitle: 'Langue',
    languageHelp:
      'La langue de Narcisse : celle de ton navigateur, ou celle que tu choisis. L’icône, la ligne de commande et l’assistant IA la suivent aussi.',
    language: 'Langue',
    auto: 'Automatique (celle du navigateur)',
    githubTitle: 'Token GitHub (facultatif)',
    githubHelp:
      'Sans token, GitHub répond à 60 requêtes par heure, ce qui suffit pour un ou deux éléments. Un token personnel gratuit, sans aucune permission cochée, relève la limite à 5 000. Il se crée dans GitHub : Settings → Developer settings → Personal access tokens.',
    gitlabTitle: 'Token GitLab (facultatif)',
    gitlabHelp:
      'Sans token, gitlab.com ne montre d’un profil que le nom et l’email public. Un token personnel gratuit, avec la seule permission « read_user », ajoute la bio, le lieu et le site. Il se crée dans GitLab : Preferences → Access tokens.',
    tokenSaved: (service: string) => `Token ${service} enregistré.`,
    tokenRemoved: (service: string) => `Token ${service} retiré.`,
    tokenSet: 'Un token est enregistré.',
    noToken: 'Aucun token enregistré.',
    replaceToken: 'Remplacer le token',
    token: 'Token',
    fediverseTitle: 'Instances Mastodon et Fediverse',
    fediverseHelp:
      'Un pseudo est cherché sur une quinzaine de grandes instances (la liste est sur la page Sources). Ajoute ici celles où tu as, ou as eu, un compte : seules les instances de la liste sont contactées, et un pseudo@instance donné comme élément l’est sur la sienne.',
    instancesAdded: 'Instances ajoutées',
    noInstance: 'Aucune instance ajoutée.',
    instance: 'Instance',
    searxngTitle: 'Recherche web : ton instance SearXNG (facultatif)',
    searxngHelp:
      'Narcisse n’interroge jamais un moteur de recherche lui-même. SearXNG, un métamoteur qui tourne chez toi, peut le faire pendant les scans. Le bouton ci-dessous l’installe et la lance avec Docker, puis règle son adresse pour toi (il ouvre Docker Desktop s’il n’est pas déjà démarré). Sans elle, l’onglet « Recherche » d’un profil te prépare les recherches à faire toi-même.',
    searxngRunsOn: 'SearXNG tourne sur',
    searxngUsed: ', et Narcisse s’en sert pour la recherche web.',
    searxngInstall: 'Installer et lancer avec Docker',
    searxngDown: (address: string) =>
      `SearXNG ne répond pas sur ${address} : il s’est sans doute arrêté avec l’ordinateur.`,
    searxngAutostart:
      'Relancer SearXNG quand Narcisse démarre, s’il ne répond pas (après un redémarrage de l’ordinateur, par exemple). Docker Desktop s’ouvre si besoin.',
    searxngManual: 'Régler l’adresse à la main',
    searxngAddress: 'Adresse de l’instance',
    updatesTitle: 'Nouvelles versions',
    updatesHelp:
      'Une fois par jour au plus, Narcisse demande à GitHub quelle est sa dernière version, et te le dit ici. GitHub voit ton adresse IP, et rien de tes données. Sans cette case, rien n’est demandé.',
    updatesCheck: 'Me prévenir quand une nouvelle version sort',
    adultTitle: 'Sites adultes',
    adultHelp:
      'La recherche de comptes par pseudo vérifie aussi une quarantaine de sites adultes : un compte oublié là-bas est souvent la trace la plus gênante. Les comptes trouvés portent l’étiquette « site adulte ».',
    adultExclude: 'Ne pas vérifier les sites adultes',
  },

  assistant: {
    providers: {
      none: 'Aucun',
      claude_code: 'Claude Code',
      local: 'Un modèle sur ta machine',
      openai: 'Un autre service compatible OpenAI',
      demo: 'Assistant de démonstration',
      mcp: 'Assistant connecté (MCP)',
    },
    names: {
      none: 'Aucun',
      claude_code: 'Claude Code',
      local: 'Le modèle local',
      openai: 'Le service',
      demo: 'Assistant de démonstration',
      mcp: 'Assistant connecté',
    },
    models: {
      haiku: 'Haiku (rapide, économe)',
      sonnet: 'Sonnet (plus fin, plus lent)',
      opus: 'Opus (le plus fin, le plus lent)',
    } as Record<string, string>,
    verdicts: {
      me: 'C’est sans doute toi',
      not_me: 'Ce n’est sans doute pas toi',
      unsure: 'Impossible à dire',
    },
    tasks: {
      triage: 'Est-ce bien moi ?',
      explain: 'Expliquer cette trace',
      leads: 'Chercher des pistes',
      letter: 'Adapter la lettre',
    },
    queued: 'En attente de son tour…',
    running: {
      triage: (who: string) => `${who} compare la trace à ce que tu as déclaré…`,
      explain: (who: string) => `${who} lit la trace et ses preuves…`,
      leads: (who: string) => `${who} cherche des pistes dans les preuves…`,
      letter: (who: string) => `${who} réécrit la lettre…`,
    },
    preparingDownload: 'Préparation du téléchargement…',
    progress: (done: string, total: string, percent: number) =>
      `${done} / ${total} Go (${percent} %)`,
  },

  aiPanel: {
    title: 'Assistant IA',
    blocked: (provider: string) =>
      `${provider} envoie la trace hors de ta machine : autorise-le d’abord dans les`,
    loading: 'Chargement des avis de l’IA…',
    staysHere: 'reste sur ta machine',
    toAnthropic: 'part chez Anthropic',
    leaves: 'quitte ta machine',
    see: (where: string) => `Voir ce qui ${where}`,
    preparing: 'Préparation du texte…',
    sentText: 'Texte envoyé à l’assistant',
    sameText:
      '« Est-ce bien moi ? » envoie le même texte, sans la ligne du score. Rien d’autre de ton profil ne part.',
    badge: 'Avis de l’IA',
    delete: 'Supprimer cet avis',
    applied: 'Appliqué au statut de la trace.',
    applyMe: 'Appliquer : c’est moi',
    applyNotMe: 'Appliquer : pas moi',
    ignore: 'Ignorer',
    whatItIs: 'Ce que c’est',
    whatItExposes: 'Ce que ça expose',
    editedByYou: 'Modifié par toi.',
    edit: 'Modifier',
    hide: 'Masquer',
    noLead: 'Aucune piste nouvelle dans les preuves de cette trace.',
    dropped: (count: number) =>
      `${count} autre${count > 1 ? 's' : ''} écartée${count > 1 ? 's' : ''} : absente${count > 1 ? 's' : ''} des preuves, ou déjà dans ton profil.`,
    addFrom: 'Les ajouter depuis Éléments → Pistes',
  },

  triage: {
    button: 'Trier avec l’IA',
    title: 'Trier les traces à vérifier',
    intro: (name: string) =>
      `${name} dit, pour chaque trace pas encore triée, si c’est sans doute toi. Rien n’est appliqué : chaque avis attend ton clic dans le détail de la trace.`,
    blocked: (name: string) =>
      `${name} envoie les traces hors de ta machine : autorise-le d’abord dans les Réglages.`,
    counting: 'Calcul du nombre de traces…',
    none: 'Aucune trace à trier : elles sont toutes triées, ou déjà demandées.',
    questions: (count: number, capped: boolean, remote: boolean) =>
      `${count} question${count > 1 ? 's' : ''}, une par trace${capped ? ' (les suivantes au prochain lot)' : ''}${remote ? ', chacune envoyée à Anthropic' : ''}.`,
    sent: (count: number, name: string) =>
      `${count} question${count > 1 ? 's' : ''} envoyée${count > 1 ? 's' : ''} à ${name}. Les avis arrivent dans le détail des traces.`,
    start: 'Lancer le tri',
  },
  letterAi: {
    title: 'Adapter avec l’IA',
    blocked: (name: string) =>
      `${name} envoie la lettre hors de ta machine : autorise-le d’abord dans les Réglages.`,
    context: 'Ce que tu veux ajouter (facultatif)',
    contextHint: 'compte ouvert en 2012, plus utilisé depuis',
    tone: 'Ton de la lettre',
    courteous: 'Courtois',
    firm: 'Ferme',
    adapt: 'Adapter',
    seeSent: 'Voir ce qui part',
    proposal: 'Proposition',
    proposed: 'Lettre proposée',
    take: 'Reprendre ce texte',
    restore: 'Revenir au modèle',
  },
  verdicts: {
    button: (count: number) => `Verdicts proposés (${count})`,
    title: 'Verdicts proposés',
    intro:
      'Ce qu’un assistant pense des traces que tu n’as pas encore triées. Rien n’est appliqué tant que tu ne l’acceptes pas.',
    none: 'Aucun verdict en attente.',
    loading: 'Chargement des verdicts…',
    accept: 'Accepter',
    ignore: 'Ignorer',
    acceptAll: (count: number) => `Tout accepter (${count})`,
    accepted: (count: number) =>
      `${count} verdict${count > 1 ? 's' : ''} appliqué${count > 1 ? 's' : ''}.`,
    list: 'Verdicts en attente',
  },
  mcp: {
    title: 'Assistant connecté par MCP (facultatif)',
    intro:
      'Un assistant que tu utilises ailleurs (Claude Code, Claude Desktop, Cursor, LM Studio…) peut se brancher sur Narcisse par MCP : lister tes profils et tes traces, lire leurs preuves, lancer et suivre des scans, et te proposer des verdicts. Il ne peut rien supprimer, ni changer tes réglages, ni envoyer quoi que ce soit.',
    where:
      'Les traces que l’assistant connecté lit partent là où tourne son modèle : chez son fournisseur (Anthropic, OpenAI…), ou nulle part si c’est un modèle sur ta machine.',
    allow: 'Autoriser un assistant connecté à lire mes traces et à me proposer des verdicts',
    side: (demo: boolean): string =>
      demo
        ? 'Ce réglage vaut pour la démo seulement : tes vraies données ont le leur.'
        : 'Ce réglage vaut pour tes données seulement : la démo a le sien.',
    proposals:
      'Ses verdicts attendent ton accord : sur la page du profil (« Verdicts proposés »), ou dans le détail de chaque trace.',
    claudeCode: 'Pour le brancher sur Claude Code, lance une fois dans un terminal :',
    other: 'Ailleurs (Claude Desktop, Cursor, LM Studio…), ajoute-le à sa configuration MCP :',
    copy: 'Copier',
    copied: 'Copié.',
  },
  aiLeads: {
    title: 'Suggérées par l’IA',
    intro:
      'Relevées par l’assistant dans les preuves d’une trace, telles qu’elles y sont écrites. Rien ne part d’elles tant que tu ne les ajoutes pas comme éléments.',
    seenIn: 'Vue dans',
  },

  aiSettings: {
    descriptions: {
      none: 'Rien n’est jamais envoyé à une IA.',
      claude_code:
        'Ton Claude Code, avec ton abonnement. Ce que tu lui demandes part chez Anthropic.',
      local:
        'Ollama, LM Studio ou llama.cpp, sur cet ordinateur : rien ne quitte ta machine, mais c’est plus lent.',
      openai:
        'N’importe quelle adresse qui parle l’API d’OpenAI, avec sa clé si elle en demande une. Ce que tu lui demandes part chez elle.',
      demo: 'Des réponses fictives, pour essayer : rien n’est envoyé.',
    },
    title: 'Assistant IA (facultatif)',
    intro:
      'Narcisse marche sans IA. Un assistant peut t’aider à trier les traces (« est-ce bien moi ? »), à les comprendre, à adapter tes lettres et à trouver des pistes. Il ne lit une trace que quand tu lui poses la question, ses réponses sont marquées « Avis de l’IA », et rien n’est appliqué sans ton clic.',
    assistant: 'Assistant',
    answers: (name: string, model: string | null) => `${name} répond${model ? ` (${model})` : ''}.`,
    try: 'Essayer',
    model: 'Modèle',
    toAnthropic: 'à Anthropic',
    toHost: (host: string | null) => `à ${host ?? 'ce service'}`,
    consentText: (where: string) =>
      `Chaque question envoie ${where} la trace, ses preuves, et les noms et pseudos que tu as déclarés, rien d’autre (une lettre part avec ton nom, ton email et ton adresse remplacés par des repères). Le texte exact est visible avant chaque envoi (« Voir ce qui part »).`,
    consent: (where: string) =>
      `J’accepte que ces données partent ${where} quand je pose une question.`,
    memory: (size: string) => `${size} Go de mémoire`,
    cores: (count: number) => `${count} cœurs`,
    gigabytes: (size: string) => `${size} Go`,
    shared: 'partagée',
    unified: 'mémoire unifiée (Apple)',
    unknown: 'inconnue',
    readingMachine: 'Lecture de ta machine…',
    yourMachine: (machine: string) => `Ta machine : ${machine}. Modèle conseillé :`,
    toDownload: (size: string, speed: string) => `(environ ${size} Go à télécharger), ${speed}.`,
    speeds: {
      fast: 'quelques secondes par question',
      processor: 'sur le processeur : de 20 s à une minute par question',
      slow: 'sur le processeur : quelques dizaines de secondes par question',
    },
    answersOn: (name: string) => `${name} répond sur`,
    models: (count: number) => (count ? `${count} modèle${count > 1 ? 's' : ''}` : 'aucun modèle'),
    use: (name: string) => `Utiliser ${name}`,
    noServer: 'Aucun serveur de modèles ne répond sur cette machine. Installe',
    noServerAfter: '(gratuit), lance-le, puis cherche à nouveau.',
    searchAgain: 'Chercher à nouveau',
    chooseModel: 'Choisis un modèle',
    recommended: 'conseillé',
    downloading: (model: string, progress: string) =>
      `Téléchargement de ${model} : ${progress} (suivi dans « Activité »).`,
    download: (model: string, size: string) => `Télécharger ${model} (environ ${size} Go)`,
    downloadTitle: (model: string) => `Télécharger ${model} ?`,
    downloadText: (size: string) =>
      `Ollama télécharge environ ${size} Go depuis sa bibliothèque et les garde sur ton disque. Rien d’autre n’est installé. Tu peux suivre ou annuler le téléchargement dans « Activité » ; le modèle est choisi une fois arrivé.`,
    downloadGo: 'Télécharger',
    address: 'Adresse',
    modelHint: 'le nom que le service donne au modèle',
    replaceKey: 'Remplacer la clé',
    key: 'Clé (si le service en demande une)',
    removeKey: 'Retirer la clé',
    checking: 'Vérification de l’assistant…',
    ready: (name: string) => `${name} est prêt.`,
    installClaude: 'Installer Claude Code',
  },

  report: {
    csvHeader: [
      'Type',
      'Trace',
      'Statut',
      'Confiance',
      'Risque',
      'Niveau',
      'Sources',
      'Vue d’abord',
      'Vue en dernier',
      'Disparue depuis',
      'Preuves',
      'Première preuve',
      'Demande suivie',
    ],
    scanOf: 'Scan du',
    exposure: 'Exposition',
    noHistory: 'Pas encore d’historique : il commence au premier scan terminé.',
    scores: (risk: number, level: string, confidence: number) =>
      `risque ${risk} / 100 (${level}) · confiance ${confidence} / 100`,
    followed: 'Suivie :',
    noTop: 'Aucune trace exposante.',
    requestHeader: ['Trace', 'Action', 'Site', 'Statut', 'Envoyée le', 'Dernier contrôle'],
    gone: 'disparue',
    stillThere: 'toujours là',
    noRequest: 'Aucune demande suivie.',
    allHeader: ['Type', 'Trace', 'Statut', 'Risque', 'Confiance', 'Vue en dernier'],
    title: (name: string) => `Ce qu’Internet sait de ${name}`,
    subtitle: (version: string, day: string, kind: string, count: number) =>
      `Rapport Narcisse ${version} du ${day} · profil ${kind} · ${count} trace${count > 1 ? 's' : ''}.`,
    warning: 'Ce fichier contient des données personnelles : garde-le pour toi.',
    exposureIntro:
      'Les traces qui sont à toi (ou pas encore triées) et que l’on trouve encore en public, par niveau de risque.',
    top: 'Les traces les plus exposantes',
    all: 'Toutes les traces',
  },
  // SECTIONS
};

export type Messages = typeof fr;
