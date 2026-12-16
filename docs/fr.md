# E.ON Deutschland

Suivez votre contrat d'électricité E.ON Deutschland dans Gladys : relevés, consommation, coût et solde des acomptes.

## Important : pas d'API publique E.ON

E.ON Deutschland ne propose pas d'API publique aux clients. L'intégration ne fait donc **aucun appel cloud** : vous saisissez votre tarif et vos relevés, et tout le reste est calculé localement dans Gladys. Rien ne quitte votre réseau.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **E.ON Deutschland** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez votre tarif, tel qu'indiqué sur votre contrat : prix du kWh, abonnement mensuel et acompte mensuel (Abschlag), toutes taxes comprises. Le numéro de contrat est facultatif. Utilisez ensuite le bouton **Enregistrer un relevé** à chaque lecture du compteur, et **Afficher le résumé du contrat** pour voir les chiffres.

## Utilisation

L'appareil **E.ON electricity contract** porte quatre capteurs : index du compteur (kWh), consommation journalière moyenne (kWh), coût depuis le premier relevé (EUR) et solde des acomptes (EUR, négatif quand un complément est probable). Ajoutez-le à vos tableaux de bord. Il faut au moins deux relevés pour la consommation, le coût et le solde.

## Scènes et tableaux de bord

**Déclencheurs** : _Relevé enregistré_ (filtre sur la tendance : au-dessus ou en dessous de votre moyenne) et _Les acomptes ne couvrent plus le coût_ (une seule fois, quand le solde passe sous zéro). **Actions** : _Enregistrer un relevé_ et _Lire le résumé du contrat_, avec les chiffres en sorties. Une action de scène ne déclenche jamais les déclencheurs, pour éviter les boucles. **Widget** : _Contrat E.ON_ affiche l'index, le solde, le dernier relevé, l'usage journalier et le coût, avec un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-e-on-deutschland/issues).
