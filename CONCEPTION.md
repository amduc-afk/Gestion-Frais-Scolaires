# Dossier de conception – ScolFrais

Ce document présente la conception UML de l'application. Les diagrammes sont écrits en **Mermaid** : GitHub les affiche automatiquement.

## 1. Acteurs

| Acteur | Rôle |
|---|---|
| **Administrateur** | Configure l'établissement, les classes et les frais, gère les sauvegardes |
| **Comptable / Caissier** | Inscrit les élèves, enregistre les paiements, imprime les reçus, consulte les rapports |
| **Direction** | Consulte le tableau de bord et les rapports financiers |

### Matrice des droits (contrôle d'accès par rôle)

| Page | Administrateur | Comptable | Direction |
|---|:-:|:-:|:-:|
| Tableau de bord | ✅ | ✅ | ✅ |
| Élèves | ✅ | ✅ | ❌ |
| Paiements / reçus | ✅ | ✅ | 👁 consultation des reçus |
| Rapports financiers | ✅ | ✅ | ✅ |
| Paramètres | ✅ | ❌ | ❌ |

> Version démo : l'authentification se fait dans le navigateur (mots de passe stockés en empreinte SHA-256). En production, elle sera assurée par le serveur (Laravel, bcrypt, sessions).

## 2. Diagramme de cas d'utilisation

```mermaid
flowchart LR
    Admin([Administrateur])
    Compta([Comptable])
    Dir([Direction])

    subgraph Système ScolFrais
        UC1(Gérer les élèves)
        UC2(Enregistrer un paiement)
        UC3(Générer / imprimer un reçu)
        UC4(Consulter le tableau de bord)
        UC5(Consulter les rapports financiers)
        UC6(Exporter en CSV)
        UC7(Gérer les classes et les frais)
        UC8(Paramétrer l'établissement)
        UC9(Sauvegarder / restaurer les données)
    end

    Compta --- UC1
    Compta --- UC2
    Compta --- UC3
    Compta --- UC5
    Dir --- UC4
    Dir --- UC5
    Admin --- UC7
    Admin --- UC8
    Admin --- UC9
    UC2 -. include .-> UC3
    UC5 -. extend .-> UC6
```

## 3. Diagramme de classes

```mermaid
classDiagram
    class Etablissement {
        +String nom
        +String adresse
        +String telephone
        +String anneeScolaire
        +String devise
    }
    class Classe {
        +String id
        +String nom
        +Number fraisAnnuels
    }
    class Eleve {
        +String id
        +String matricule
        +String nom
        +String prenom
        +String sexe
        +Date dateNaissance
        +String tuteur
        +String telephone
        +situationFinanciere() Situation
    }
    class Paiement {
        +String id
        +String numeroRecu
        +Number montant
        +Date date
        +String mode
        +String motif
        +String observation
        +String caissier
    }
    class Situation {
        +Number du
        +Number paye
        +Number reste
        +String statut
    }

    Etablissement "1" --> "*" Classe : propose
    Classe "1" --> "*" Eleve : regroupe
    Eleve "1" --> "*" Paiement : effectue
    Eleve ..> Situation : calcule
```

## 4. Diagramme de séquence – Enregistrer un paiement

```mermaid
sequenceDiagram
    actor C as Comptable
    participant V as Vue Paiements
    participant S as Store (règles métier)
    participant DB as Stockage

    C->>V: Choisit un élève
    V->>S: students.balance(idEleve)
    S-->>V: dû, payé, reste
    V-->>C: Affiche la situation
    C->>V: Saisit montant, mode, motif, puis valide
    V->>S: payments.create(données)
    alt montant <= 0 ou montant > reste
        S-->>V: Erreur de validation
        V-->>C: Affiche le message d'erreur
    else données valides
        S->>S: Génère le numéro de reçu
        S->>DB: Enregistre le paiement
        S-->>V: Paiement créé
        V-->>C: Affiche le reçu imprimable
    end
```

## 5. Règles de gestion

- **RG1** – Un élève appartient à une seule classe ; les frais dus sont ceux de sa classe.
- **RG2** – Un paiement a un montant strictement positif.
- **RG3** – Un paiement ne peut pas dépasser le reste à payer de l'élève.
- **RG4** – Chaque paiement reçoit un numéro de reçu unique et séquentiel (`REC-AAAA-00001`).
- **RG5** – Chaque élève reçoit un matricule unique (`EL-AAAA-0001`).
- **RG6** – Statut de l'élève : *Non payé* (rien versé), *Partiel* (reste > 0), *Soldé* (reste = 0).
- **RG8** – Un utilisateur doit être authentifié pour accéder à l'application ; chaque page n'est accessible qu'aux rôles autorisés.
- **RG9** – Le nom de l'utilisateur connecté est enregistré sur chaque paiement (traçabilité de la caisse).
- **RG7** – On ne peut pas supprimer un élève qui a des paiements, ni une classe qui contient des élèves (intégrité des données).

## 6. Modèle relationnel (pour la future version MySQL)

```
ETABLISSEMENT (id, nom, adresse, telephone, annee_scolaire, devise)
CLASSE        (id, nom, frais_annuels, #etablissement_id)
ELEVE         (id, matricule, nom, prenom, sexe, date_naissance, tuteur, telephone, #classe_id, cree_le)
PAIEMENT      (id, numero_recu, montant, date_paiement, mode, motif, observation, caissier, #eleve_id)
UTILISATEUR   (id, nom, email, mot_de_passe_hash, role)        -- version avec backend
```
