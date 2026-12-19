# Sauvegarde et restauration d'irphan.eu

Audit du 19 décembre 2026 — référence source :
`b03ae929f07d49b917407cf5b3606597e780a211` (dernier commit de main observé lors de l'audit).

## Architecture et état constaté

- Domaine : irphan.eu enregistré chez IONOS, selon le propriétaire.
- Hébergement : Cloudflare, selon le propriétaire. Le dépôt contient une configuration Cloudflare Workers Assets (`wrangler.jsonc`) et des instructions Pages ; le produit Cloudflare réellement utilisé en production reste à confirmer dans le tableau de bord.
- Code : React 19, TypeScript, Vite 8 ; `package.json` et `package-lock.json` sont présents.
- Build : génération statique de 14 pages localisées (FR/EN) et d'une page 404. Le résultat est `dist/`.
- L'introduction CRT utilise une image locale (`public/tv-vintage.png`), CSS, React et un son synthétisé par Web Audio. Pas de vidéo ou de service Framer nécessaire pour cette introduction.
- Le contact utilise `mailto:` ; il prépare un message dans le client mail, sans serveur d'envoi ni base de données pour ce formulaire.
- Les portraits, illustrations des cinq projets, cinq marques, deux polices Geist, téléviseur et favicon ont été retrouvés dans GitHub (16 ressources distinctes). Les liens vers des profils publics sont externes mais ne servent pas à héberger le portfolio.
- `public/_headers` contient les en-têtes de sécurité ; `public/robots.txt` et `public/sitemap.xml` sont présents.
- Le site public a affiché l'introduction et la page d'accueil attendues au navigateur. Ceci ne prouve pas l'égalité exacte des artefacts déployés et du commit.
- Le README historique indique une réussite de `npm run check`. Le présent audit n'a pas pu refaire un clone complet (connexion Git/TLS indisponible), ni reconstruire ou tester un second hébergement. L'inventaire des médias est ciblé sur les références inspectées ; ce n'est pas un audit complet de l'historique Git, des secrets ou de la production.

## 1. Reconstruire sans Cloudflare

Pré-requis : Git et Node.js **22.12 ou supérieur** (une version LTS maintenue est recommandée ; vérifier les contraintes du lockfile en cas de mise à jour).

```bash
git clone https://github.com/maneekbaasha/irphan-tech.git
cd irphan-tech
git checkout b03ae929f07d49b917407cf5b3606597e780a211
node --version
npm ci
npm run check
npm run preview -- --host 127.0.0.1
```

Ouvrir http://127.0.0.1:4173 (ou l'adresse affichée). `npm ci` utilise le lockfile ; `npm run check` lance le build complet et contrôle le SEO, les pages et la politique d'en-têtes. Il ne garantit pas la configuration du futur serveur ni l'absence de vulnérabilités.

Pour construire une nouvelle version, utiliser le commit souhaité au lieu de la référence d'audit. Ne pas exécuter `npm run deploy` lors d'une restauration locale : cette commande cible Cloudflare via Wrangler.

## 2. Faire une vraie sauvegarde indépendante

GitHub conserve le code et son historique. En revanche, `dist/` est ignoré et reconstruit au moyen de Node/npm. Pour pouvoir republier même si les dépendances npm ou GitHub sont temporairement indisponibles, garder aussi **une archive compilée**.

Depuis un clone complet à jour, sur la branche qui contient le script :

```bash
git fetch --all --tags
bash scripts/backup.sh
```

Le script construit et contrôle une copie du commit courant sans modifier les fichiers du clone d'origine, puis crée à côté du dépôt : 

- `irphan-tech.bundle` — historique Git et refs locales (attention : peut contenir des données historiques sensibles).
- `source.tar.gz` — sources du commit choisi.
- `site-static.tar.gz` — contenu de dist, directement publiable.
- `manifest.txt` — commit, versions du runtime et date UTC.
- `SHA256SUMS` — empreintes de contrôle.

Conserver ces fichiers dans un emplacement **privé, idéalement chiffré**, indépendant du compte GitHub (disque externe, stockage privé). À chaque version stable, refaire la sauvegarde. Un clone complet ne contient pas forcément toutes les branches distantes locales ; le bundle couvre les refs présentes après fetch, pas les paramètres du service GitHub, les secrets ou les objets LFS externes éventuels.

Restauration à partir d'une sauvegarde :

```bash
cd /chemin/vers/irphan-backup-AAAA...
shasum -a 256 -c SHA256SUMS   # macOS (ou sha256sum -c SHA256SUMS sous Linux)
git clone irphan-tech.bundle irphan-restored
cd irphan-restored
# sélectionner le SHA indiqué dans manifest.txt
git checkout <SHA_DU_MANIFESTE>
npm ci
npm run check
```

Pour restaurer sans npm, extraire `site-static.tar.gz` dans un dossier vide : son contenu est la racine à publier. Ne jamais déposer publiquement le bundle, les archives sources ou les exports DNS privés.

## 3. Déployer chez un autre hébergeur

| Paramètre | Valeur |
| --- | --- |
| Branche de production habituelle | main (à confirmer dans Cloudflare) |
| Installation | npm ci |
| Build | npm run build (ou npm run check pour inclure les contrôles) |
| Sortie à publier | dist |
| Environnement | Node >=22.12 |
| Type | Site statique, sans processus serveur Node permanent |
| Racine | / |
| Page d'erreur | /404.html avec HTTP 404 |

Netlify, Vercel, GitHub Pages ou un serveur Nginx/Apache sont des options à valider. Sur chacun, vérifier les règles réelles de redirection et les en-têtes de sécurité de `public/_headers` : certains hébergeurs ne lisent pas ce fichier et exigent une configuration équivalente. Les pages sont pré-générées dans des sous-dossiers avec index.html : ne pas imposer un fallback universel vers index.html qui transforme les erreurs en réponses HTTP 200.

Les routes et ressources commencent par / ; sur GitHub Pages, un dépôt projet sous /irphan-tech/ n'est donc pas compatible tel quel. Utiliser un domaine à la racine, ou adapter la base et les liens avant de publier.

Les canonical, sitemap et balises de partage restent associés à irphan.eu. Pour un domaine de test, utiliser un accès privé ou un noindex temporaire uniquement sur l'environnement de test. Pour changer définitivement de domaine, réviser ces métadonnées.

## 4. Tester avant de basculer le DNS

- [ ] Builder une copie neuve avec npm ci et npm run check.
- [ ] Déployer le contenu de dist sur une URL de test indépendante de la production.
- [ ] Comparer les 14 routes listées dans le sitemap : navigation directe, actualisation, FR/EN, mobile et desktop.
- [ ] Tester la TV sur / et /en : animation, clic, son, Passer / Échap, ?intro=1 et réduction des animations.
- [ ] Vérifier images, polices, mode clair/sombre et navigation sans erreurs console.
- [ ] Tester le formulaire (préparation du mail, sans envoi) et les liens externes.
- [ ] Vérifier HTTP 404 sur un chemin inexistant, robots.txt, sitemap.xml, canonical, HTTPS et en-têtes de sécurité.
- [ ] Contrôler que les en-têtes de sécurité sont effectivement servis sur l'URL de test.
- [ ] Effectuer une restauration à partir du bundle et de l'archive statique ; conserver la sauvegarde hors GitHub.
- [ ] Noter le commit déployé, les paramètres de l'hébergeur et le point de retour arrière.

## 5. Sécuriser le domaine et Cloudflare avant de quitter IONOS

IONOS gère le domaine, pas nécessairement les DNS. Transférer le domaine ou conserver son renouvellement ; ne jamais résilier à l'aveugle le contrat qui détient irphan.eu.

À conserver dans un coffre privé (hors dépôt public) :
- accès IONOS, Cloudflare et GitHub, codes de récupération MFA ;
- export de zone DNS complète (A/AAAA/CNAME, MX, TXT/SPF/DKIM/DMARC, CAA, enregistrements de vérification), nameservers, état DNSSEC ;
- paramètres Cloudflare : projet, domaine personnalisé, branche, build, variables, règles de redirection, paramètres TLS et déploiement actuel ;
- code d'autorisation de transfert du domaine si nécessaire (secret, ne pas committer) ;
- sauvegarde de toute éventuelle messagerie et paramètres correspondants.

Préparer et tester le nouvel hébergement avant d'ajuster les DNS. Pour changer seulement de registrar, conserver les nameservers lorsque c'est approprié et vérifier la continuité DNSSEC. Ne supprimer l'ancien service qu'après validation du domaine, du certificat, du site et de la messagerie éventuelle. Aucun transfert, changement DNS ou déploiement n'a été exécuté dans le cadre de cet audit.
