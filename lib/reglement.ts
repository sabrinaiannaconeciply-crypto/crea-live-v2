// Textes des pages légales. Les [crochets] sont à compléter (numéro d'entreprise, adresse…).
export type Bloc = { titre: string; texte?: string[]; puces?: string[] };

export const MAJ_REGLEMENT = "1er décembre 2026";
export const CONTACT = "avenuedescreateurs.be@gmail.com";

export const CONDITIONS: Bloc[] = [
  {
    titre: "1. Qui fait quoi",
    texte: [
      "Avenue des Créateurs est une place de marché en ligne : elle met en relation des créateurs indépendants (les vendeurs) et des clients (les acheteurs). Le contrat de vente est conclu directement entre l’acheteur et le créateur. Avenue des Créateurs n’est pas le vendeur des articles.",
      "Exploitant : [nom], [adresse], numéro d’entreprise [BCE], " + CONTACT + ".",
      "Chaque boutique indique si le créateur vend en tant que particulier ou professionnel. Les droits de l’acheteur en dépendent (point 7).",
    ],
  },
  {
    titre: "2. Comptes",
    puces: [
      "Il faut avoir au moins 18 ans pour ouvrir une boutique. Un acheteur mineur doit avoir l’accord de ses parents.",
      "Acheter ne nécessite pas de compte.",
      "Vendre nécessite un compte créateur et l’acceptation de la charte des créateurs.",
      "Chacun garde ses identifiants confidentiels et reste responsable de ce qui est fait avec son compte.",
    ],
  },
  {
    titre: "3. Articles et prix",
    puces: [
      "Les fiches (photos, description, variantes, stock, prix) sont rédigées par chaque créateur, qui en est seul responsable.",
      "Les prix sont indiqués en euros. Les frais de port de chaque créateur sont affichés dans le panier avant le paiement.",
      "Ordre d’affichage : les articles et vidéos sont classés du plus récent au plus ancien, et peuvent être filtrés par catégorie. Aucun créateur ne paie pour être mieux placé.",
    ],
  },
  {
    titre: "4. Commande et paiement",
    puces: [
      "Un panier peut contenir des articles de plusieurs créateurs : l’acheteur paie chaque créateur séparément, et chacun envoie son propre colis.",
      "Le paiement est traité par Stripe. L’argent est versé directement au créateur. Avenue des Créateurs ne voit jamais les données bancaires.",
      "Seuls les créateurs dont l’identité a été vérifiée par Stripe peuvent encaisser (badge « Identité vérifiée ✓ »).",
      "La commande est confirmée dès que le paiement est accepté. Un reçu est envoyé par e-mail.",
    ],
  },
  {
    titre: "5. Livraison et retrait",
    puces: [
      "Livraison en Belgique, France, Luxembourg et Pays-Bas, en point relais ou à domicile, ou retrait gratuit chez le créateur quand il le propose.",
      "Le créateur expédie dans les 5 jours ouvrables suivant le paiement et indique un numéro de suivi.",
      "Sans numéro de suivi dans ce délai, la commande est annulée et l’acheteur est remboursé automatiquement et intégralement.",
    ],
  },
  {
    titre: "6. Problème avec une commande",
    puces: [
      "Article non conforme, abîmé ou non reçu : l’acheteur contacte d’abord le créateur.",
      "Sans solution sous 7 jours, il utilise le bouton « Signaler » ou écrit à " + CONTACT + ". Avenue des Créateurs aide à trouver une solution ; le remboursement est fait par le créateur.",
      "Chez un créateur professionnel, la garantie légale de conformité de 2 ans s’applique.",
    ],
  },
  {
    titre: "7. Droit de rétractation",
    puces: [
      "Achat chez un créateur professionnel : 14 jours après réception pour se rétracter, sans justification. L’acheteur prévient le créateur, renvoie l’article (frais de retour à sa charge, sauf mention contraire) et est remboursé dans les 14 jours.",
      "Exceptions légales : articles personnalisés ou faits sur mesure, articles d’hygiène descellés.",
      "Achat chez un créateur particulier : le droit de rétractation légal ne s’applique pas, mais le créateur peut accepter un retour.",
      "Modèle de rétractation à envoyer au créateur (par e-mail ou via " + CONTACT + ") : « Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous : [article], commandé le [date] / reçu le [date]. Nom : [ … ]. Adresse : [ … ]. Date : [ … ]. »",
    ],
  },
  {
    titre: "8. Commission",
    texte: [
      "Avenue des Créateurs perçoit 5 % du prix des articles, jamais sur les frais de port. Elle est prélevée automatiquement au moment de la vente et rendue au créateur si la commande est annulée pour non-expédition. L’acheteur ne paie aucun frais supplémentaire.",
    ],
  },
  {
    titre: "9. Règles pour les acheteurs",
    puces: [
      "Donner une adresse de livraison exacte et un e-mail valide.",
      "Payer uniquement sur le site, jamais par virement ou en liquide à un créateur qui le demanderait — et le signaler.",
      "Rester poli et ne pas ouvrir de litige bancaire abusif (colis reçu, article conforme).",
      "En cas d’abus (fausses réclamations, insultes, fraude), le compte peut être bloqué.",
    ],
  },
  {
    titre: "10. Responsabilité, signalements et sanctions",
    puces: [
      "Avenue des Créateurs fournit l’outil technique. Elle n’est pas responsable de la qualité ni de la livraison des articles, ni des informations publiées par les créateurs.",
      "Tout le monde peut signaler un article ou un créateur avec le bouton « Signaler ». Un contenu illicite signalé est retiré rapidement.",
      "Selon la gravité : avertissement, retrait du contenu, suspension ou exclusion du compte. La décision peut être contestée par e-mail.",
    ],
  },
  {
    titre: "11. Droit applicable et litiges",
    texte: [
      "Ces conditions sont régies par le droit belge. En cas de litige, l’acheteur consommateur peut s’adresser gratuitement au Service de Médiation pour le Consommateur (mediationconsommateur.be).",
      "Ces conditions peuvent être mises à jour ; la version en vigueur est toujours affichée ici, avec sa date.",
    ],
  },
];

export const CHARTE: Bloc[] = [
  {
    titre: "Mes engagements",
    puces: [
      "J’ai au moins 18 ans.",
      "Je vends mes propres créations : fait main, transformé ou conçu par moi. Pas de revente, pas de dropshipping, pas de produits achetés en gros.",
      "Mes photos montrent le vrai produit ; mes descriptions, tailles, matières et délais sont exacts.",
      "J’indique si je vends en particulier ou en professionnel (avec mon numéro d’entreprise).",
      "Je respecte la limite de 15 articles en boutique (vidéos illimitées).",
      "Je fais vérifier mon identité par Stripe avant ma première vente.",
      "J’expédie sous 5 jours ouvrables et j’ajoute le numéro de suivi dans « Ventes ». Sinon, le client est remboursé automatiquement et je n’envoie pas le colis.",
      "J’emballe avec soin, j’utilise un envoi suivi et je fixe des frais de port honnêtes.",
      "Je réponds à mes clients sous 48 heures et je gère mes remboursements depuis mon compte Stripe.",
      "J’accepte la commission de 5 % sur le prix de mes articles (rien sur le port) ; les frais Stripe sont à ma charge.",
      "Je déclare mes revenus selon ma situation. La plateforme transmet chaque année les informations exigées par la loi (DAC7).",
    ],
  },
  {
    titre: "Strictement interdit",
    texte: ["Ces articles sont retirés sans préavis, et le compte peut être exclu."],
    puces: [
      "Répliques, contrefaçons et copies de marques : faux sacs, faux bijoux de marque, logos copiés (Nike, Chanel, Disney…), « inspiré de » qui reprend une marque ou un personnage, copie des créations d’un autre artiste.",
      "Nourriture et boissons : gâteaux, confiseries, plats, épices, compléments alimentaires, alcool.",
      "Armes et objets dangereux : armes, couteaux, répliques d’armes, munitions, feux d’artifice, produits inflammables ou toxiques.",
      "Produits de santé : médicaments, produits « qui soignent », promesses médicales.",
      "Tabac, cigarettes électroniques, drogues et accessoires liés.",
      "Animaux vivants et produits issus d’espèces protégées.",
      "Contenus haineux, violents, sexuels ou trompeurs.",
      "Demander à un client de payer en dehors du site (virement, PayPal, liquide).",
    ],
  },
  {
    titre: "Cas particuliers",
    texte: [
      "Cosmétiques faits main (savons, crèmes, baumes, sels de bain…) : autorisés uniquement si le créateur dispose du rapport de sécurité obligatoire (CPSR) et a notifié le produit sur le portail européen CPNP. Sans ces documents : interdit.",
      "Bougies et parfums d’ambiance : étiquette de sécurité obligatoire (pictogrammes et mises en garde).",
      "Jouets et articles pour bébés : interdits, sauf marquage CE et documents de conformité.",
      "Pour tout article, les avertissements de sécurité utiles doivent figurer dans la description. En cas de doute, écris-nous à " + CONTACT + " avant de publier.",
    ],
  },
  {
    titre: "Si la charte n’est pas respectée",
    puces: [
      "Premier manquement léger (retard, description inexacte) : avertissement par e-mail.",
      "Manquements répétés ou plusieurs remboursements automatiques : suspension de la boutique pendant 30 jours.",
      "Fraude, contrefaçon, paiement hors plateforme, produit interdit : exclusion définitive.",
    ],
  },
];

export const CONFIDENTIALITE: Bloc[] = [
  {
    titre: "En bref",
    texte: ["Avenue des Créateurs collecte uniquement les données nécessaires au fonctionnement de la boutique, et ne les vend jamais."],
  },
  {
    titre: "Quelles données, pourquoi, pour qui",
    puces: [
      "E-mail et mot de passe du compte : pour la connexion (base de données Supabase), jusqu’à la suppression du compte.",
      "Nom, adresse et téléphone de livraison : transmis uniquement au créateur concerné, pour envoyer la commande ; conservés 7 ans (obligation comptable).",
      "Données de paiement, identité et IBAN des créateurs : traités uniquement par Stripe, jamais par Avenue des Créateurs.",
      "Revenus des créateurs : déclarés à l’administration fiscale (obligation DAC7).",
    ],
  },
  {
    titre: "Tes droits",
    puces: [
      "Responsable du traitement : [nom], [adresse], " + CONTACT + ".",
      "Sous-traitants : Supabase (base de données), Vercel (hébergement), Stripe (paiements).",
      "Tu peux demander à voir, corriger ou supprimer tes données en écrivant à " + CONTACT + " (réponse sous 30 jours).",
      "En cas de désaccord : plainte possible auprès de l’Autorité de protection des données (autoriteprotectiondonnees.be).",
      "Pas de cookies publicitaires : seulement ceux nécessaires à la connexion et au panier.",
    ],
  },
  {
    titre: "Mentions légales",
    puces: [
      "Exploitant : [nom ou dénomination], [adresse].",
      "Numéro d’entreprise : [BCE] — TVA : [numéro ou « franchise TVA »].",
      "Contact : " + CONTACT + ".",
      "Hébergeur : Vercel Inc., San Francisco, États-Unis.",
    ],
  },
];
