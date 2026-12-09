# Avenue des Créateurs — Dossier complet de passation

*Mis à jour le 9 décembre 2026*

## À quoi sert ce dossier

Ce dossier résume tout le travail fait sur **Avenue des Créateurs** jusqu'au 9 décembre 2026, pour que Sabrina puisse continuer seule ou avec un autre Claude (par exemple son propre compte), sans rien perdre.

**Comment l'utiliser avec un autre Claude :**

1. Garde ce fichier sur ton ordinateur ou ton téléphone.
2. Dans une nouvelle conversation Claude, joins ce fichier, puis colle le texte de la dernière partie (« Texte prêt à coller »).
3. Pose ta question : Claude aura tout le contexte.

**Important :** ce dossier ne contient **aucun mot de passe ni aucune clé secrète**. Ils restent dans tes comptes (Vercel, Stripe, Supabase, Google). Ne les colle jamais dans une conversation, même avec Claude.

**À savoir sur le compte gratuit de Claude :** il peut lire ce dossier, t'expliquer, écrire des textes et du code à copier. Il ne peut pas modifier ton site tout seul ni le mettre en ligne comme on l'a fait ici. Pour une modification du code, il faudra copier le code qu'il te donne dans GitHub (voir la partie Technique).

## Le projet en bref

Avenue des Créateurs (ancien nom : Créa-Live) est une place de marché en ligne pour petits créateurs du fait main, centrée sur le local (Dour, Borinage, Hainaut, Wallonie). Le site est prêt et testé, mais **pas encore ouvert au public** : il fonctionne en mode test, sans vrai argent.

| Point | Décision |
| --- | --- |
| Concept | Boutique classique + vidéos présentées par les créateurs (pas de live) |
| Articles en boutique | 15 maximum par créateur, gratuits |
| Vidéos | Illimitées, filmées directement sur le site (2 min max) |
| Ouverture d'une boutique | Gratuite, sans abonnement |
| Commission | 5 % sur le prix des articles, jamais sur les frais de port |
| Frais Stripe | À la charge du créateur (environ 1,5 % + 0,25 € par paiement) |
| Idée de lancement | 0 % de commission pendant 3 mois pour les premiers créateurs |
| Paiement | Stripe Connect : chaque créateur a son propre compte, l'argent va directement chez lui |
| Responsabilité | Le créateur est le vendeur : il gère remboursements et litiges |
| Livraison | Chaque créateur fixe ses frais et fait son étiquette (bpost, Mondial Relay, PostNL, DPD, GLS…) ; retrait sur place possible |
| Anti-arnaque | Identité vérifiée par Stripe + numéro de suivi obligatoire sous 5 jours ouvrables, sinon remboursement automatique |
| Interdits | Copies de marques, nourriture, armes et objets dangereux, revente, dropshipping, produits de santé… |
| Logo | Le n° 3, badge rond arc-en-ciel « AVENUE DES Créateurs – FAIT MAIN · LOCAL » |
| Style | Mur de briques graffiti sombre, titres façon tag, couleurs cyan, bleu, mauve, rose, vert (pas de jaune ni d'orange) |
| Slogan | « Ton talent mérite une vitrine. » |

**Concurrents repérés :** Wimzzi (Belgique, le plus proche), Etsy, Un Grand Marché (France, 18 % de commission), Fait2mains, Wattitude (magasin à Liège), TikTok Shop (vidéos). **Ce qui nous distingue :** vidéos filmées sur le site (authentiques), seulement 5 %, 15 articles par vitrine, ancrage local.

## Les comptes et outils

Tous ces comptes sont **à ton nom**, pas à celui de Kala : tu les gardes même sans son Claude. Les mots de passe ne sont écrits nulle part ici.

| Outil | À quoi il sert | Où le trouver |
| --- | --- | --- |
| GitHub | Le code du site (toutes les versions) | Dépôt `sabrinaiannaconeciply-crypto/crea-live-v2`, branche `main` |
| Vercel | Hébergement : met le site en ligne à chaque changement sur GitHub | Projet `crea-live-v2` (compte sabrina-c8ca, offre gratuite Hobby) |
| Adresse du site | Le site en ligne | https://crea-live-v2.vercel.app |
| Supabase | Base de données (comptes, boutiques, articles, commandes) + stockage des photos et vidéos | Projet `zxmyyltezdzsusjcdtfw` (offre gratuite : 1 Go de stockage, 50 Mo par fichier) |
| Stripe | Paiements, vérification d'identité des créateurs, commission | Compte « avenue des créateurs », environnement de **test**, Connect activé |
| Gmail du site | Contact + envoi automatique des e-mails | avenuedescreateurs.be@gmail.com (validation en 2 étapes activée) |

**Les clés secrètes sont rangées dans Vercel** (Settings → Environment Variables). Leurs noms seulement :

- `STRIPE_SECRET_KEY` : clé secrète Stripe (test pour l'instant)
- `STRIPE_WEBHOOK_SECRET` : secret du webhook Stripe « comptes connectés »
- `SUPABASE_SERVICE_ROLE_KEY` : clé serveur de Supabase (très puissante)
- `CRON_SECRET` : mot de passe de la vérification automatique du matin
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAIL` : envoi des e-mails par le Gmail du site
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` : connexion publique à Supabase

**Webhook Stripe :** une destination « Comptes connectés » vers https://crea-live-v2.vercel.app/api/webhook, avec 3 événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `account.updated`.

## Ce qui existe sur le site

Tout ce qui suit est en ligne et a été testé en mode test (achat boutique, achat vidéo, e-mails, signalement).

**Pour les visiteurs et acheteurs**

- **Accueil** : grande bannière graffiti, « Nos créations », vidéos, appel aux créateurs.
- **Boutique** (`/boutique`) : recherche, filtres par catégorie, 5 articles par ligne, bulles « Trouve ta pépite par ici », choix de la taille/variante et de la **quantité** (limitée au stock).
- **Vidéos** (`/live`) : vidéos des créateurs avec bouton d'achat et badge « Filmé par le créateur ».
- **Créateurs** (`/createurs`) : annuaire de toutes les boutiques, avec ✓ pour les identités vérifiées.
- **Page d'un créateur** (`/createur/…`) : couverture, logo, nom en tag, badges « Identité vérifiée » et « Vendeur particulier / professionnel », histoire, Instagram, site, adresse de retrait, vidéos, articles, bouton Partager, bouton « Signaler ce créateur ».
- **Panier** : regroupé par créateur, choix de livraison par créateur (point poste, domicile, retrait), **un paiement par créateur**, paiement bloqué si le créateur n'a pas activé ses paiements.
- **Achat sans compte** possible. Paiement par carte (et Bancontact selon le compte du créateur).
- **Pages de règles** : `/conditions`, `/charte`, `/confidentialite`, accessibles depuis la colonne « Infos et règles » en bas de chaque page.
- **Menu** : Accueil · Boutique · Vidéos · Créateurs · un seul bouton (Connexion / Ma boutique / Mon compte) · Panier.

**Pour les créateurs (bouton « Ma boutique »)**

- **Inscription** avec acceptation obligatoire des conditions et de la charte (date enregistrée).
- **5 gros boutons** : Mes articles, Mes vidéos, Mes ventes, Ma vitrine, Paiements. Plus une liste d'étapes pour bien démarrer.
- **Mes articles** : jusqu'à 15, catégorie, variantes (tailles S → XL, 36 → 44…), stock, supplément de port pour objets lourds.
- **Mes vidéos** : on se **filme directement sur le site** (caméra avant/arrière, 2 minutes max, environ 20 Mo), on revoit, on recommence si besoin.
- **Ma vitrine** : photo de couverture, logo, nom, histoire, ville, spécialité, Instagram, site, statut particulier/professionnel (+ numéro d'entreprise), frais de port, retrait sur place et adresse.
- **Paiements** : bouton « Activer mes paiements » qui envoie chez Stripe (identité + IBAN), puis « Paiements activés ✓ ».
- **Mes ventes** : commandes, adresse du client à copier, choix du transporteur, numéro de suivi, date limite d'expédition, état « Expédiée ✓ » ou « Remboursée ».

## Comment fonctionnent paiements, livraison, e-mails et règles

**Le parcours d'une commande**

1. Le créateur active ses paiements : Stripe vérifie son identité et son IBAN. Il reçoit alors le badge « Identité vérifiée ✓ ».
2. Le client paie : l'argent va directement sur le compte Stripe du créateur. Stripe retient automatiquement 5 % des articles pour Avenue des Créateurs.
3. Le site enregistre la commande (via le webhook) et baisse le stock.
4. E-mails automatiques : « Nouvelle vente » au créateur, « Merci pour ta commande » au client.
5. Le créateur expédie, puis entre le transporteur et le numéro de suivi dans « Mes ventes ». Le client reçoit « Ton colis est parti » avec le suivi. Pour un retrait, il reçoit « prête à être retirée ».
6. Chaque matin à 7 h, une vérification automatique tourne. Sans numéro de suivi 5 jours ouvrables après le paiement, le client est remboursé intégralement, la commission est rendue au créateur, et les deux reçoivent un e-mail.

**Les signalements :** le bouton « ⚑ Signaler » (sur chaque article et chaque créateur) enregistre le signalement dans Supabase (table `signalements`) et envoie un e-mail à avenuedescreateurs.be@gmail.com.

**Les règles (pages du site)**

- **Conditions générales :** rôle d'intermédiaire, 18 ans minimum pour vendre, paiement, livraison, retrait, rétractation de 14 jours chez les pros (avec un modèle de lettre), garantie, commission, règles pour les acheteurs, signalements et sanctions, ordre d'affichage des articles, médiation (droit belge).
- **Charte des créateurs :** 11 engagements, la liste des interdits (copies de marques, nourriture, armes et objets dangereux, santé, tabac, animaux, revente, paiement hors du site), les cas particuliers (cosmétiques avec rapport de sécurité CPSR + CPNP, bougies avec étiquette de sécurité, jouets avec marquage CE) et les sanctions : avertissement, suspension de 30 jours, exclusion.
- **Confidentialité et mentions légales :** données collectées, sous-traitants, droits RGPD, pas de cookies publicitaires.
- Les infos entre [crochets] (nom, adresse, numéro d'entreprise, TVA) sont à compléter au lancement. Elles se trouvent dans le fichier `lib/reglement.ts`.

## Technique (pour toi ou pour un développeur)

**Technologies :** Next.js 13 (App Router) + Tailwind CSS, hébergé sur Vercel, base de données et fichiers sur Supabase, paiements Stripe Connect (comptes créés via l'API Accounts v2), e-mails envoyés par Gmail (SMTP, sans service payant). Polices : Permanent Marker (titres tag) et Inter.

**Comment modifier le site sans Claude Code :** ouvre le fichier sur GitHub, clique sur le crayon ✏️, colle la modification, puis clique sur « Commit changes ». Vercel remet le site en ligne tout seul en 1 à 2 minutes. Sur l'offre gratuite, Vercel limite le nombre de mises en ligne par jour : évite de faire 20 petits changements d'affilée.

**Les dossiers importants du code**

| Fichier / dossier | Rôle |
| --- | --- |
| `app/page.tsx` | Page d'accueil |
| `app/boutique`, `app/live`, `app/createurs`, `app/createur/[id]` | Boutique, vidéos, annuaire, page d'un créateur |
| `app/panier/page.tsx` | Panier (un paiement par créateur) |
| `app/vendeur/` | Espace « Ma boutique » (articles, vidéos, ventes, vitrine, paiements) |
| `app/vendeur/_components/Enregistreur.tsx` | La caméra pour se filmer |
| `app/api/checkout` | Création du paiement Stripe (commission de 5 %) |
| `app/api/webhook` | Réception des paiements Stripe, enregistrement des commandes, e-mails |
| `app/api/paiements/activer` et `statut` | Activation des paiements des créateurs |
| `app/api/expedition` | E-mail « Ton colis est parti » |
| `app/api/signalement` | Bouton Signaler + e-mail d'alerte |
| `app/api/cron/remboursements` + `vercel.json` | Remboursement automatique chaque matin |
| `lib/reglement.ts` | Textes des conditions, de la charte et de la confidentialité |
| `lib/email.ts` | Envoi des e-mails et leur mise en page |
| `app/globals.css`, `public/da/` | Style graffiti (mur, éclaboussures, couleurs) |
| `supabase/schema.sql` | Toute la base de données (sections 1 à 15) |
| `marketing/pub-lancement/` | Vidéos de pub et leur source |

**Base de données Supabase (tables principales) :** `profiles` (comptes et rôle acheteur/vendeur), `shops` (vitrines), `articles` (boutique, limite de 15), `live_stock` (vidéos), `orders` et `order_items` (commandes), `paiements_vendeurs` (comptes Stripe, lecture publique limitée), `signalements`. Stockage : dossier `products`, un sous-dossier par utilisateur.

**Pièges déjà rencontrés et résolus :**

- Supabase a besoin de droits (GRANT) pour `anon`, `authenticated` et `service_role` : ils sont dans `schema.sql`.
- L'ancienne règle `order_items_product_id_fkey` (vers le premier site) a été supprimée.
- Stripe refuse l'ancienne création de comptes : le site utilise Accounts v2.
- Tailwind : n'utiliser que les opacités standard (`/20`, `/80`…) dans `@apply`, sinon le site ne se construit plus.

## Marketing

**Vidéos de pub** (format vertical pour Reels, TikTok et Stories), sauvegardées sur GitHub dans `marketing/pub-lancement/` :

- `Pub-Avenue-des-Createurs-V2.mp4` : **la version à utiliser**. 29 secondes, voix off TTSMaker, nouveau texte.
- `Pub-Avenue-des-Createurs.mp4` (muette) et `-voix.mp4` (avec la voix de Sabrina) : premières versions.
- `pub2.html` : la « recette » de l'animation, pour changer un texte ou ajouter le lien et refaire la vidéo.

**Texte de la voix off V2 :** « Tes créations méritent d'être vues. Mais quand on débute, vendre en ligne coûte cher… et personne ne te connaît encore. Avenue des Créateurs change la donne. Ouvre ta boutique gratuitement. Aucun abonnement : seulement cinq pour cent quand tu vends. Présente tes créations en vidéo, filmées par toi. Du vrai fait main, des créateurs près de chez toi. Avenue des Créateurs. Ton talent mérite une vitrine. »

**Voix off gratuite :** TTSMaker (ttsmaker.com/fr), utilisable commercialement. À éviter : ElevenLabs en version gratuite, qui n'autorise pas l'usage commercial.

**Plan de lancement prévu :**

- Offre « 0 % de commission pendant 3 mois pour les 50 premiers créateurs ».
- Recruter 20 à 30 créateurs avant l'ouverture (groupes Facebook comme Little Belgian Market, Instagram, marchés de Noël et de créateurs).
- Demander à chaque créateur de partager sa page.
- Plus tard, une vidéo de présentation de Sabrina face caméra (« Salut, moi c'est Sabrina… »), suivie de l'animation.
- Ne pas citer les concurrents par leur nom dans les pubs (publicité comparative encadrée en Belgique).
- Acheter le nom de domaine avenuedescreateurs.be (environ 10 € par an) au lancement.

## Ce qu'il reste à faire

**Démarches (avant toute vente réelle)**

- [ ] Rendez-vous CPAS du 15 décembre : exonération socioprofessionnelle. Demander le calcul exact par écrit (les règles ont changé en 2026).
- [ ] Réponses des SAACE contactées : SACE Saint-Ghislain (info@sace-entreprendre.be), Azimut (azimut@azimut-entreprendre.be), JECREEMONJOB (contact@jecreemonjob.be), AVOMARC (info@avomarc.be). Et de l'UCM Starter (starter@ucm.be, 078 15 01 58).
- [ ] Rester honnête et cohérente partout : décrire chaque activité telle qu'elle est.
- [ ] Obtenir le numéro d'entreprise (ou le test en couveuse), puis la TVA ou la franchise TVA.
- [ ] Faire relire les règles par l'UCM.

**Le jour du lancement**

- [ ] Compléter les [crochets] dans `lib/reglement.ts` : nom, adresse, numéro d'entreprise, TVA.
- [ ] Activer le compte Stripe réel, puis remplacer dans Vercel `STRIPE_SECRET_KEY` (clé live) et `STRIPE_WEBHOOK_SECRET` (nouveau webhook live « Comptes connectés », mêmes 3 événements).
- [ ] Passer l'hébergement en offre commerciale : l'offre gratuite Vercel Hobby est réservée à un usage non commercial.
- [ ] Acheter le nom de domaine et le relier à Vercel.
- [ ] Supprimer les articles et commandes de test.
- [ ] Remplacer « [ton lien ici] » dans les pubs.

**Améliorations possibles plus tard**

- [ ] Formulaire DAC7 : récolter les infos fiscales des créateurs qui dépassent 30 ventes ou 2 000 € par an. Déclaration annuelle en janvier.
- [ ] Avis clients vérifiés.
- [ ] Filtre « Créateurs près de chez toi » (par ville ou région).
- [ ] Partage des vidéos en un clic vers Instagram, TikTok et Facebook.
- [ ] Messagerie client-créateur.
- [ ] Champ « avertissements de sécurité » sur les fiches articles.
- [ ] Plus de stockage vidéo quand le site grandit (Supabase gratuit : environ 50 vidéos de 2 minutes).

## Texte prêt à coller pour démarrer avec un nouveau Claude

Copie ce texte dans une nouvelle conversation, en joignant ce dossier :

> Bonjour Claude. Je m'appelle Sabrina, j'habite à Dour (Belgique) et je développe « Avenue des Créateurs », une place de marché en ligne pour créateurs du fait main, avec des vidéos filmées directement sur le site.
>
> Je te joins mon dossier complet de passation : il décrit le concept, les règles, les comptes (GitHub, Vercel, Supabase, Stripe, Gmail), tout ce qui est déjà fait sur le site, la technique et ce qu'il reste à faire.
>
> Lis-le entièrement avant de me répondre. Ensuite :
> - explique-moi les choses simplement, étape par étape, en français ;
> - quand il faut modifier le code, donne-moi le fichier exact à ouvrir sur GitHub et le code complet à coller ;
> - ne me demande jamais mes mots de passe ni mes clés secrètes.
>
> Ma question : [écris ta question ici]
