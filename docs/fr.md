# Perplexity

Réponses avec recherche web intégrée : actualités, horaires et plus.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Perplexity** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

1. Créez une clé d'API dans votre [compte Perplexity](https://docs.perplexity.ai/).
2. Ouvrez l'onglet **Configuration** de l'intégration et collez la clé.
3. Choisissez si besoin les modèles (`sonar` par défaut, `sonar-pro` pour des réponses plus poussées), la fraîcheur de la recherche et la température.
4. Dans les réglages IA de Gladys, sélectionnez **Perplexity** comme fournisseur d'IA.

## Utilisation

Une fois sélectionnée, toute requête d'IA de Gladys (chat, routeur d'intentions, scènes, résumé hebdomadaire) reçoit une réponse de Perplexity, avec des informations fraîches du web comme l'actualité ou les horaires. Les sources trouvées sont listées à la fin de chaque réponse.

Limites : les modèles Sonar de Perplexity ne gèrent pas les appels d'outils : ils répondent aux questions mais ne peuvent pas piloter des appareils ni créer des scènes seuls.

## Confidentialité

Perplexity est un service cloud : vos messages et les données que Gladys y joint sont envoyés à Perplexity, et l'usage de votre clé d'API est facturé par Perplexity. Un fournisseur d'IA n'a ni déclencheurs, ni actions de scène, ni widgets.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-perplexity/issues).
