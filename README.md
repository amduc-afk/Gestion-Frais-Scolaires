# ScolFrais – Gestion des frais scolaires

Application web de gestion des frais de scolarité pour un établissement d'enseignement secondaire : **connexion par rôle**, élèves, paiements, reçus, tableaux de bord et rapports financiers.

🔗 **Démo en ligne :** https://amduc-afk.github.io/Gestion-Frais-Scolaires/app.html

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Administrateur | `admin` | `admin123` |
| Comptable | `comptable` | `compta123` |
| Direction | `direction` | `direction123` |

NB:Ces comptes sont des comptes de démonstration, affichés volontairement pour tester l'application avec des données fictives. Dans une version en production, aucun compte n'est affiché : chaque utilisateur reçoit son propre compte, créé par l'administrateur.

![Tableau de bord](capture-tableau-de-bord.png)

## Fonctionnalités

| Module | Ce qu'il permet |
|---|---|
| **Connexion & rôles** | Authentification, 3 rôles (administrateur, comptable, direction), menu et accès adaptés à chaque rôle, déconnexion |
| **Tableau de bord** | Indicateurs clés, encaissements par mois, statut des élèves, recouvrement par classe, derniers paiements |
| **Élèves** | Ajout, modification, suppression, recherche, filtres par classe et statut, fiche avec historique, matricule automatique |
| **Paiements** | Espèces, Orange Money, Moov Money, chèque, virement ; contrôle du reste à payer ; caissier enregistré automatiquement |
| **Reçus** | Numérotation automatique, montant en chiffres **et en lettres**, impression ou PDF |
| **Rapports** | Situation par classe, par mois, par mode de paiement, liste des débiteurs, **exports CSV** (Excel) |
| **Paramètres** | Établissement, classes et frais, sauvegarde / restauration JSON |

Interface **responsive** : ordinateur, tablette et téléphone.

## Captures d'écran

| Connexion | Reçu | Mobile |
|---|---|---|
| ![Connexion](capture-connexion.png) | ![Reçu](capture-recu.png) | ![Mobile](capture-mobile.png) |

## Technologies

- **HTML5, CSS3** (Grid, Flexbox, graphiques en CSS `conic-gradient`, styles d'impression)
- **JavaScript ES6+** sans framework : modules, routeur SPA, délégation d'événements, `async/await`
- **Web Crypto API** : mots de passe vérifiés par empreinte SHA-256
- **localStorage / sessionStorage** pour la persistance (version démo)

## Architecture

L'application est découpée en modules à responsabilité unique, regroupés dans `app.html` pour un déploiement simple sur GitHub Pages :

| Module | Rôle |
|---|---|
| `utils` | Formatage, sécurité (échappement HTML), montant en lettres, export CSV |
| `store` | Accès aux données et **règles métier** (pattern Repository) |
| `auth` | Authentification et **contrôle d'accès par rôle** (RBAC) |
| `ui` | Composants partagés : icônes, modale, graphiques, badges |
| `views/*` | Un module par écran : connexion, tableau de bord, élèves, paiements, reçu, rapports, paramètres |
| `app` | Point d'entrée, menu selon le rôle et routeur |

Les vues n'accèdent jamais directement au stockage : elles passent par `store` et `auth`. Pour passer à un backend (API Laravel + MySQL), seuls ces deux modules seraient à réécrire.

## Conception (UML)

Voir [`CONCEPTION.md`](CONCEPTION.md) : acteurs et matrice des droits, cas d'utilisation, diagramme de classes, diagramme de séquence, règles de gestion, modèle relationnel MySQL.

## Sécurité et bonnes pratiques

- Échappement systématique des données affichées (protection **XSS**)
- Mots de passe jamais stockés en clair (empreinte **SHA-256**) et message d'erreur identique pour un identifiant ou un mot de passe faux
- Pages protégées : redirection si le rôle n'est pas autorisé
- Validation des saisies, intégrité des données (pas de suppression d'un élève ayant des paiements)
- Accessibilité : labels, navigation au clavier, boîtes de dialogue accessibles

> ⚠️ Version de démonstration sans serveur : l'authentification côté navigateur n'offre pas une sécurité réelle. La version de production prévoit un backend (Laravel, bcrypt, sessions serveur, HTTPS).

## Évolutions prévues

- [ ] Backend **Laravel + MySQL** avec API REST et authentification serveur
- [ ] Gestion des utilisateurs par l'administrateur
- [ ] Échéancier des tranches et relances SMS aux parents
- [ ] Gestion de plusieurs années scolaires
- [ ] Tests automatisés

## Auteur

**amduc-afk** – Étudiant en Licence 2 Informatique de gestion · Projet académique
