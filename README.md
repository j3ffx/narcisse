# Narcisse

**Ce qu’Internet sait de toi, et comment le réduire.**

[![Dernière version](https://img.shields.io/github/v/release/j3ffx/narcisse?label=version)](https://github.com/j3ffx/narcisse/releases/latest)
[![Licence GPL-3.0](https://img.shields.io/github/license/j3ffx/narcisse?label=licence)](LICENSE)
· [English](README.en.md)

Tu donnes ton nom, tes pseudos, tes emails. Narcisse cherche ce qu’on trouve sur toi en ligne, te
montre comment tout se recoupe, te dit ce qui t’expose vraiment, et t’aide à le faire disparaître.
C’est gratuit, et tout reste sur ton ordinateur.

**[Télécharger pour Windows](https://github.com/j3ffx/narcisse/releases/latest/download/Narcisse-Setup.exe)**
· [macOS et Linux](#macos-linux-ou-depuis-un-terminal) · [Nouveautés](CHANGELOG.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-graphe-dark.png">
  <img alt="Le graphe d’un profil fictif en mode démo : une trace sélectionnée et le chemin qui la relie à l’identité, le reste atténué, la mini-carte et le détail de la trace" src="docs/capture-graphe.png">
</picture>

## En bref

- **Il cherche** tes comptes sur plus de 600 sites, tes profils publics (GitHub, Mastodon,
  Bluesky…), ce que disent tes domaines, les fuites de données où figure ton email, les registres
  d’entreprises et les archives du web.
- **Il relie** tout dans un graphe : un pseudo mène à un compte, le compte à ton site, ton site à
  ton adresse.
- **Il trie** : chaque trace a deux notes sur 100, « est-ce bien toi ? » et « à quel point ça
  t’expose ? », avec leurs raisons.
- **Il t’aide à faire le ménage** : la page pour supprimer un compte, la demande RGPD prête à
  envoyer, le formulaire de déréférencement. Puis il vérifie au scan suivant que la trace a disparu.
- **Il ne fait rien dans ton dos** : pas de compte, pas de serveur, aucune télémétrie. Il ne se
  connecte nulle part et n’envoie jamais rien en ton nom.

Il parle français et anglais, et marche sans IA ; un assistant est possible si tu en veux un.

## Installer

### Windows

1. Télécharge
   **[Narcisse-Setup.exe](https://github.com/j3ffx/narcisse/releases/latest/download/Narcisse-Setup.exe)**
   (environ 35 Mo).
2. Ouvre-le. Pas besoin des droits d’administrateur, rien d’autre à installer.
3. Narcisse s’ouvre, et reste dans le menu Démarrer.

> [!NOTE]
> Windows peut afficher « Windows a protégé votre ordinateur » : l’installateur n’est pas signé, et
> Windows se méfie d’un logiciel qu’il connaît peu. Clique sur « Informations complémentaires », puis
> « Exécuter quand même ». Il est construit et testé en public par la
> [CI du projet](https://github.com/j3ffx/narcisse/actions), à partir de ce dépôt.

- **Mettre à jour** : ouvre la nouvelle version par-dessus l’ancienne. Tes données sont gardées, et
  sauvegardées avant toute évolution de leur format. Pour être prévenu d’une nouvelle version, coche
  la case dans les Réglages (décochée par défaut).
- **Désinstaller** : Paramètres de Windows → Applications → Narcisse. Tes données restent ; leur
  dossier est indiqué dans les Réglages, supprime-le pour tout effacer.

### macOS, Linux, ou depuis un terminal

Pas encore d’installateur pour eux : les tests tournent sur ces systèmes, mais Narcisse y est moins
éprouvé que sous Windows. Il te faut [uv](https://docs.astral.sh/uv/getting-started/installation/),
qui installe aussi Python. Puis :

```bash
uv tool install https://github.com/j3ffx/narcisse/releases/download/v0.6.1/narcisse-0.6.1-py3-none-any.whl
```

```bash
narcisse serve
```

Pour mettre à jour, la même commande avec le lien de la nouvelle version et `--force` ; pour
désinstaller, `uv tool uninstall narcisse` (tes données restent, `narcisse paths` dit où).

## Premiers pas

1. **Essaie d’abord la démo**, si tu veux : à l’accueil, « Essayer avec un exemple ». Une identité
   inventée, aucun site contacté, des données rangées à part. Un bouton te ramène ensuite à tes
   vraies données.
2. **Crée ton profil** : « Nouveau profil », puis, dans l’onglet Éléments, ajoute ton nom, tes
   pseudos, tes emails, tes domaines, ton téléphone.
3. **Lance un scan.** Les traces arrivent au fil de l’eau, en quelques minutes. Tu peux mettre en
   pause, fermer la fenêtre ou éteindre : tout reprend où ça en était.
4. **Passe les traces en revue** : « C’est moi » ou « Pas moi », puis « Que faire ? » pour chacune.
   Ce que tu suis s’affiche dans l’onglet **À faire**, avec une relance proposée au bout d’un mois.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-que-faire-dark.png">
  <img alt="Le détail d’une trace fictive en mode démo : « Que faire ? » propose de demander au site d’effacer la page, avec la demande suivie, puis de la faire déréférencer" src="docs/capture-que-faire.png">
</picture>

## Ce qui reste chez toi

- **Tout tourne sur ta machine.** Narcisse n’écoute que sur `127.0.0.1` : pas de compte, pas de
  serveur, aucune télémétrie. Rien n’y est chiffré : tes profils sont lisibles par qui a accès à ta
  session (seules les sauvegardes peuvent être chiffrées).
- **Ce qui sort** : les recherches vers les sources que tu coches. Et seulement si tu les actives :
  l’assistant IA que tu choisis, une requête par jour à GitHub pour les nouvelles versions.
- **Passif et poli.** Il lit des pages et des API publiques, une seule page par site pour savoir si
  un compte existe, respecte `robots.txt` et s’annonce avec un User-Agent honnête. Jamais de
  connexion à ta place, de captcha résolu, de paywall franchi ni de faux compte.
- **Rien n’est envoyé en ton nom.** Narcisse prépare les demandes ; c’est toi qui les envoies.
- **Gratuit.** Aucune API payante. Un token GitHub gratuit lève une limite, rien ne l’exige.

## Pour qui, et ce que dit la loi

Narcisse est fait pour **se chercher soi-même**, ou chercher quelqu’un qui te l’a **demandé
explicitement** (un proche que tu aides, le client d’un audit d’exposition, avec son accord écrit).
Il n’est pas fait pour enquêter sur autrui : chercher une personne à son insu, la surveiller, la
harceler ou la retrouver est souvent illégal, et toujours contraire à l’esprit du projet.

Une information publique reste une **donnée personnelle** : en Europe, le RGPD s’applique dès
qu’on collecte des données sur une personne identifiable, même trouvées en ligne. Sur toi-même,
c’est ta sphère personnelle ; pour quelqu’un d’autre, il te faut son consentement. Ailleurs, vérifie
les lois de ton pays. Les conditions d’utilisation des sites s’appliquent aussi : Narcisse s’en tient
à leurs accès publics.

## Tout le détail

<details>
<summary><strong>Les sources</strong> : ce que chacune trouve</summary>

| Source                                  | À partir de                                           | Ce qu’elle trouve                                                                                                                                                                                                                           |
| --------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comptes par pseudo (liste WhatsMyName)  | un pseudo                                             | les comptes à ce nom sur plus de 600 sites (réseaux sociaux, jeux, code, forums, sites adultes signalés comme tels)                                                                                                                         |
| GitHub                                  | un pseudo, un email                                   | le profil public et les emails visibles dans les commits ; pour un email, les comptes qui l’utilisent                                                                                                                                       |
| Gravatar                                | un email                                              | le profil public et les comptes qu’il liste (seule l’empreinte de l’email est envoyée)                                                                                                                                                      |
| Clés PGP publiques (keys.openpgp.org)   | un email                                              | une clé publiée, et les noms et adresses qu’elle porte                                                                                                                                                                                      |
| GitLab                                  | un pseudo, un compte                                  | le profil sur gitlab.com, framagit.org, salsa.debian.org, GNOME et freedesktop.org, et les emails des commits récents                                                                                                                       |
| Bluesky                                 | un pseudo, un domaine, un compte                      | le profil, sa description et ses liens ; un domaine servant de pseudo est vérifié par Bluesky                                                                                                                                               |
| Mastodon et Fediverse                   | un pseudo, un pseudo@instance, un compte              | le compte sur une quinzaine de grandes instances et celles que tu ajoutes ; les liens que Mastodon a vérifiés                                                                                                                               |
| Hacker News                             | un pseudo, un compte                                  | le compte, son ancienneté, et les liens et adresses de sa présentation                                                                                                                                                                      |
| Stack Exchange                          | un pseudo, un nom                                     | les utilisateurs de Stack Overflow qui portent exactement ce nom (des homonymes sont possibles) et leurs comptes sur le réseau                                                                                                              |
| Keybase                                 | un pseudo, un domaine, un compte                      | le compte et ses preuves d’identité, qui relient sûrement d’autres comptes et des domaines                                                                                                                                                  |
| Enregistrement du domaine (RDAP, WHOIS) | un domaine                                            | le bureau d’enregistrement et les dates, et les nom, email, téléphone et adresse du titulaire quand le registre les publie (ou le fait qu’il les masque)                                                                                    |
| DNS du domaine                          | un domaine                                            | qui reçoit ses emails, qui l’héberge, les services auprès desquels il a été vérifié, les adresses citées par ses enregistrements (via le résolveur de ta machine)                                                                           |
| Certificats (crt.sh, Cert Spotter)      | un domaine                                            | ses sous-domaines (`nas.`, `vpn.`, `cloud.`…) publiés dans les journaux de certificats                                                                                                                                                      |
| Site du domaine                         | un domaine                                            | ce que disent ses mentions légales, ses pages contact et « à propos » : nom, adresse, téléphone, email, SIREN, liens vers des profils (dans le respect de `robots.txt`)                                                                     |
| Archives du web (Wayback Machine)       | un domaine, un compte                                 | les pages archivées du site (dont un CV, une page contact ou « à propos », des documents, même supprimés depuis) et depuis quand un profil est archivé                                                                                      |
| Recherche web (ton instance SearXNG)    | un nom, un pseudo, un email, un téléphone, un domaine | les pages qui les citent exactement, trouvées par ton instance SearXNG (facultatif, voir plus bas)                                                                                                                                          |
| Fuites de données (XposedOrNot)         | un email                                              | les fuites connues où il figure : quand, quelles données (mots de passe, adresses, dates de naissance…), si les mots de passe étaient lisibles ; l’adresse est envoyée à XposedOrNot                                                        |
| Registres d’entreprises (France)        | un nom, une organisation, un SIREN                    | les entreprises que tu diriges ou as dirigées, ou à ton nom : le registre publie le mois et l’année de naissance des dirigeants et le siège, souvent le domicile ; pour une entreprise, ses dirigeants, son siège et ses annonces au BODACC |
| Numéro de téléphone                     | un téléphone                                          | ce qu’il dit de lui-même, sans rien demander à personne : mobile ou fixe, pays, région, opérateur d’origine                                                                                                                                 |

Chaque recherche dit ce qu’elle a pu vérifier : par exemple « 640 vérifiés · 12 trouvés · 109
bloqués par un anti-robot ». La page « Sources » de Narcisse détaille chacune (sites contactés,
rythme, licence). Dans les Réglages, un token GitHub gratuit relève la limite de GitHub de 60 à
5 000 requêtes par heure, un token GitLab gratuit ajoute la bio, le lieu et le site des profils de
gitlab.com, et tu peux ajouter tes instances Mastodon ; rien ne l’exige.

</details>

<details>
<summary><strong>Le graphe et la liste</strong></summary>

Chaque trace apparaît dans le graphe au fil du scan, reliée à celle qui y a mené (un pseudo → un
compte → le site indiqué sur ce compte), d’autant plus grosse qu’elle t’expose. Clique une trace
pour voir ses scores et leurs raisons, ses preuves et ses voisines ; cherche-en une (touche `/`),
filtre par type, source, statut, confiance, risque ou date, demande comment deux traces sont reliées
(le plus court chemin), replie les traces isolées, regroupe par type, source ou site, et enregistre
la vue. La vue **Liste** montre les mêmes traces, avec les mêmes filtres et la même sélection, sous
une forme que tout le monde peut lire. Au-dessus des deux, un curseur remonte le temps : les traces
telles que chaque scan les a laissées.

En mode démo, « Graphe fictif » crée un profil de 500 à 20 000 traces inventées, pour voir le graphe à
grande échelle.

</details>

<details>
<summary><strong>Confiance, risque et pistes</strong></summary>

Chaque trace a deux scores sur 100, avec leurs raisons dans son détail (« Pourquoi ces scores ? ») :

- la **confiance** (« est-ce toi ? ») part de ce qu’en dit la source, monte quand plusieurs sources
  indépendantes la trouvent ou qu’elle relie plusieurs de tes éléments, baisse beaucoup quand on ne
  l’a trouvée qu’à travers des traces que tu as rejetées. « C’est moi » la met à 100, « pas moi » à
  0, et les traces voisines suivent ;
- le **risque** (« à quel point ça t’expose ? ») dépend du type de trace (une adresse postale expose
  plus qu’un pseudo) et de ce qu’elle révèle : mots de passe lisibles dans une fuite, date de
  naissance au registre, courtier en données, site adulte, Strava, sous-domaine comme `nas.` ou
  `vpn.`, coordonnées publiées par le registre d’un domaine, copie dans une archive… Pour un profil
  pro (ou perso et pro), ce qu’il est normal de montrer (ton entreprise, ton domaine, le registre)
  compte moitié moins. Il est pondéré par la confiance, et classé faible, moyen, élevé ou critique.

Les **pistes**, dans l’onglet Éléments, sont les traces assez sûres pour qu’un scan parte aussi
d’elles (un email lu dans un profil, un domaine cité dans une bio…) : « Ajouter comme élément » ou
« Écarter ». Si tu le choisis pour un profil, les scans suivent eux-mêmes les plus sûres, à un ou
deux sauts, 25 au plus par scan, jamais une trace que tu as rejetée. Un pseudo s’écrit souvent de
plusieurs façons : « Variantes » les propose, à ajouter en un clic.

</details>

<details>
<summary><strong>Que faire de chaque trace</strong></summary>

Le détail d’une trace dit ce que tu peux faire, le plus utile d’abord : supprimer un compte (la page
de suppression du site et sa difficulté, d’après JustDeleteMe), demander à un site d’effacer une
page, la faire déréférencer des moteurs (formulaires de Google, Bing et Qwant), te faire retirer d’un
courtier en données ou d’un annuaire d’entreprises, retirer des copies de la Wayback Machine,
masquer tes coordonnées dans l’annuaire des domaines, passer ta fiche INSEE en diffusion partielle,
rendre une fuite inoffensive… Une fuite ne s’efface pas : « J’ai changé ce mot de passe » retire de
son risque les mots de passe qu’elle contient, et le reste (adresse, date de naissance…) compte
toujours.

Pour écrire, Narcisse prépare la demande (effacement ou opposition au titre du RGPD, suppression de
compte, déréférencement), en français ou en anglais, signée avec ton profil et des « [à compléter] »
pour le reste. Tu la relis, tu la modifies, puis tu la copies ou l’ouvres dans ta messagerie. Sans
réponse sous un mois, la page renvoie vers la plainte à la CNIL.

« Je l’ai envoyée » fait suivre l’action dans l’onglet **À faire** : son statut, la relance prête un
mois après l’envoi (l’icône de Narcisse te le rappelle), et « Vérifier maintenant », qui relance
seulement les recherches qui avaient trouvé la trace. Un scan qui ne la retrouve plus la marque
disparue et clôt la demande. En haut de l’onglet, ton exposition par niveau de risque, scan après
scan : un clic sur un niveau montre ses traces.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capture-a-faire-dark.png">
  <img alt="L’onglet « À faire » d’un profil fictif : l’exposition par niveau de risque, une demande à relancer et des demandes en cours" src="docs/capture-a-faire.png">
</picture>

</details>

<details>
<summary><strong>Les moteurs de recherche et les mots de passe</strong></summary>

Narcisse n’interroge jamais Google, Bing ou un autre moteur lui-même. L’onglet « Recherche » d’un
profil prépare les recherches utiles pour chacun de tes éléments et les ouvre dans ton navigateur ;
une page qui parle de toi, tu la colles en retour et elle rejoint tes traces.

Pour que les scans cherchent aussi sur le web, installe ta propre instance de
[SearXNG](https://docs.searxng.org/) (un métamoteur qui tourne chez toi) : « Installer et lancer
avec Docker » dans les Réglages, ou `narcisse searxng` dans un terminal. C’est elle qui interroge
les moteurs, comme le ferait ton navigateur.

La page « Mot de passe » vérifie si un mot de passe apparaît dans les fuites que recense Pwned
Passwords, sans qu’il quitte la page : elle n’envoie que les 5 premiers caractères de son empreinte
et compare elle-même la réponse. Rien n’est gardé.

</details>

<details>
<summary><strong>Ce qui a changé, tes exports, tes sauvegardes</strong></summary>

Une trace que plus aucun scan ne trouve est marquée **disparue** : grisée dans le graphe et la
liste, sortie de ton exposition, de retour si un scan la retrouve. L’onglet **Scans** compare deux
scans : traces nouvelles, disparues, modifiées.

Un profil peut se **relancer tout seul** chaque semaine ou chaque mois (onglet Éléments), tant que
Narcisse tourne ; un ordinateur éteint rattrape le scan au démarrage. Pour cron ou le Planificateur
de tâches, `narcisse scan` lance les scans programmés dus.

**Exporter** enregistre un rapport HTML à lire ou imprimer, les traces en CSV, ou tout en JSON. Dans
les Réglages, « Télécharger une sauvegarde » met tes profils, demandes et réglages dans un fichier
`.narcisse`, chiffré si tu donnes une phrase de passe ; « Restaurer » le remet en place, après avoir
gardé tes données du moment. En terminal : `narcisse backup [--chiffrer]` et
`narcisse restore FICHIER`.

</details>

<details>
<summary><strong>Un assistant IA, si tu veux</strong></summary>

Narcisse marche sans IA, et n’en utilise aucune tant que tu n’en choisis pas une dans les Réglages :

- **Claude Code**, avec ton abonnement : Narcisse le lance sans outils, sans tes réglages ni tes
  serveurs MCP, dans un dossier vide ; il ne peut que lire le texte qu’on lui donne et répondre ;
- **un modèle sur ta machine** (Ollama, LM Studio, llama.cpp) : rien ne quitte ton ordinateur.
  Narcisse te conseille un modèle à la mesure de ta machine et, avec Ollama, le télécharge sur ton
  clic ;
- **un autre service compatible OpenAI** : son adresse, son modèle, sa clé.

Il dit si une trace est sans doute toi (une par une, ou **Trier avec l’IA** pour 50 à la fois),
explique ce qu’un inconnu pourrait en tirer, relève des pistes dans ses preuves, et adapte une lettre
à ton contexte (ton nom, ton email, ton adresse et ton téléphone y sont remplacés par des repères
avant l’envoi). Chaque réponse est marquée « Avis de l’IA » et ne change rien d’elle-même :
« Voir ce qui part » montre le texte exact avant l’envoi, et un assistant hors de ta machine ne
reçoit rien tant que tu ne l’as pas accepté une fois.

</details>

<details>
<summary><strong>Ton propre assistant, branché par MCP</strong></summary>

Tu peux brancher sur Narcisse un assistant que tu utilises déjà : Claude Code, Claude Desktop,
Cursor, LM Studio, ou tout client [MCP](https://modelcontextprotocol.io). Il peut lister tes profils
et tes traces, lire leurs preuves, lancer et suivre des scans, et te proposer des verdicts. Il ne
peut rien supprimer, ni changer tes réglages, ni préparer ou envoyer quoi que ce soit.

C’est coupé tant que tu ne coches pas **Assistant connecté par MCP** dans les Réglages, qui donnent
alors la commande pour Claude Code et le bloc à coller pour les autres clients. Ce qu’il lit part là
où tourne son modèle. Ses verdicts attendent ton accord, un par un ou tous à la fois avec
**Verdicts proposés** sur la page du profil.

</details>

<details>
<summary><strong>L’icône près de l’horloge, et une adresse plus courte</strong></summary>

Sous Windows, Narcisse se range près de l’horloge. L’icône dit ce qui se passe (un point bleu
pendant un scan, jaune en pause, rouge si une recherche échoue), et son menu permet d’ouvrir
Narcisse, de mettre les scans en pause, de couper les notifications, de passer de la démo à tes
données, de le faire démarrer avec Windows (décoché par défaut), de le redémarrer ou de le quitter.
Une notification te prévient quand un scan se termine.

Narcisse s’ouvre sur <http://narcisse.localhost>, une adresse que les navigateurs envoient
d’eux-mêmes vers ta machine. Pour <http://narcisse/>, ajoute `127.0.0.1 narcisse` au fichier
`hosts` de ton système (sous Windows, dans un PowerShell administrateur :
`Add-Content -Path "$env:SystemRoot\System32\drivers\etc\hosts" -Value "127.0.0.1 narcisse"`), puis
relance Narcisse. Sans cette ligne, il refuse ce nom, qu’un réseau mal intentionné pourrait
détourner.

</details>

## Contribuer

Les règles du dépôt (commandes, commits, confidentialité, invariants) sont dans
[CLAUDE.md](CLAUDE.md). Depuis les sources, il faut aussi [Node.js](https://nodejs.org/) 22 ou
plus : `git clone https://github.com/j3ffx/narcisse.git`, puis `npm ci`, `npm run build` et
`uv run narcisse serve --demo`.

Une source est un fichier dans `src/narcisse/modules/` : une classe qui dit ce qu’elle fait (titre
et description en français et en anglais, éléments acceptés et produits, sites contactés, débit,
licence) et une méthode qui rend ses résultats un par un. Le moteur fait le reste ;
[`demo.py`](src/narcisse/modules/demo.py) sert d’exemple.

Une faille de sécurité ? [Signale-la en privé](https://github.com/j3ffx/narcisse/security/advisories/new).
Et dans une issue publique, n’écris ni ton nom, ni tes emails, ni le contenu de tes traces.

## Crédits

- Liste des sites : [WhatsMyName](https://github.com/WebBreacher/WhatsMyName), Micah Hoffman et
  contributeurs, licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Copie
  adaptée (sites interrogés avec la clé d’un tiers retirés), provenance dans
  `src/narcisse/modules/data/wmn-source.json`.
- Pages de suppression des comptes : [JustDeleteMe](https://github.com/jdm-contrib/jdm), Robb
  Lewis, la JDM Contrib Team et contributeurs, licence MIT. Copie allégée (anglais et français),
  provenance et notice dans `src/narcisse/remediation/data/jdm-source.json`.
- Fuites de données : [XposedOrNot](https://xposedornot.com/), pour un usage personnel.
- Mots de passe : [Pwned Passwords](https://haveibeenpwned.com/Passwords), de Have I Been Pwned (Troy
  Hunt), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Entreprises : [API Recherche d’entreprises](https://recherche-entreprises.api.gouv.fr/) et
  [BODACC](https://www.bodacc.fr/) (DILA), données publiques de l’État, Licence Ouverte.
- Téléphones : [libphonenumber](https://github.com/google/libphonenumber) (Google), licence
  Apache 2.0.
- Serveurs RDAP et WHOIS, bureaux d’enregistrement : données publiques de
  l’[IANA](https://www.iana.org/domains/root/db), copie datée dans
  `src/narcisse/modules/data/registries-source.json`.

## Licence

[GPL-3.0](LICENSE).
