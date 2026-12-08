/**
 * Le nom que voient les clients pour toute réponse humaine (messagerie, courriels, notifications).
 * Ooble est gérée par une seule personne : jamais de prénom côté client.
 * Les réponses automatiques restent signées d'Oli.
 */
export const TEAM_NAME = "Équipe Ooble";
export const useTeamProfile = () => ({ name: TEAM_NAME });
