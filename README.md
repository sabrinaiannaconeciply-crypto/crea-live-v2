# Avenue des Créateurs

Plateforme de vente pour petits créateurs : boutique classique + vidéos shoppables.
Next.js (App Router) · Tailwind · Supabase · Stripe · hébergé sur Vercel.

## Plan du site

| Page | Rôle |
|---|---|
| `/` | Accueil : bannière, dernières vidéos, appel aux créateurs |
| `/boutique` | Tous les articles publiés (table `articles`) + recherche |
| `/live` | Toutes les vidéos shoppables (table `live_stock`) + filtre par catégorie |
| `/createur/[id]` | Page publique d'un créateur : logo, présentation, ses vidéos et articles |
| `/panier` | Panier (localStorage), quantités, paiement Stripe |
| `/inscription` | Création de compte « J'achète » ou « Je vends » (`?role=vendeur`) |
| `/connexion` | Connexion + mot de passe oublié |
| `/profil` | Infos personnelles privées, mot de passe, « Devenir créateur » |
| `/vendeur` | Espace créateur : parcours d'ouverture, articles (15 max), vidéos, ventes, vitrine |

## Mise en route (une seule fois)

1. **Supabase > SQL Editor** : coller tout `supabase/schema.sql` et cliquer *Run*.
   Cela crée les profils, les boutiques, les commandes et la sécurité (chaque vendeur ne gère que ses produits).
2. **Supabase > Authentication > URL Configuration** : mettre l'adresse Vercel du site dans *Site URL*.
3. **Paiement (plus tard)** : sur Vercel > Settings > Environment Variables, ajouter
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` et `SUPABASE_SERVICE_ROLE_KEY`.
   Sans ces clés, le panier fonctionne mais le bouton de paiement affiche « paiement pas encore activé ».
   Webhook Stripe à créer vers `https://VOTRE-SITE/api/webhook` (événement `checkout.session.completed`).

## Modifier le design

Toutes les couleurs et boutons sont dans `app/globals.css` (classes `btn-or`, `carte`, `champ`…).
Le menu et le pied de page sont dans `app/components/Header.tsx` et `Footer.tsx` : ils s'affichent sur toutes les pages.

## Bannière de l'accueil

Supabase > Storage > `products` > *Upload* votre image Canva > clic droit *Copy URL*,
puis collez le lien dans `BANNIERE_URL` en haut de `app/page.tsx`.
