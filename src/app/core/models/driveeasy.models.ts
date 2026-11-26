export type Carburant = 'ESSENCE' | 'DIESEL' | 'HYBRIDE' | 'ELECTRIQUE';
export type Boite = 'MANUELLE' | 'AUTOMATIQUE';
export type CategorieVehicule = 'CITADINE' | 'BERLINE' | 'SUV' | 'UTILITAIRE';
export type StatutVehicule = 'DISPONIBLE' | 'LOUE' | 'MAINTENANCE';

export interface Vehicule {
  id: number;
  immatriculation: string;
  marque: string;
  modele: string;
  categorie: CategorieVehicule;
  annee: number;
  couleur: string;
  carburant: Carburant;
  boite: Boite;
  nbPlaces: number;
  kilometrage: number;
  prixJournalier: number;
  statut: StatutVehicule;
  imageUrl?: string;
}

export type VehiculeRequest = Omit<Vehicule, 'id'>;

export type CategorieClient = 'STANDARD' | 'FIDELE' | 'VIP';

export interface Client {
  id: number;
  cin: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  adresse: string;
  numeroPermis: string;
  dateExpirationPermis: string;
  categorieClient: CategorieClient;
  dateInscription: string;
}

export type ClientRequest = Omit<Client, 'id' | 'dateInscription'>;

export interface EligibiliteResponse {
  clientId: number;
  eligible: boolean;
  age: number;
  permisValide: boolean;
  categorieClient: CategorieClient;
  raison: string;
}

export type StatutLocation = 'RESERVEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface LocationItem {
  id: number;
  clientId: number;
  vehiculeId: number;
  dateDebut: string;
  dateFinPrevue: string;
  dateRetourEffectif?: string;
  kmDepart: number;
  kmRetour?: number;
  prixJournalierApplique: number;
  montantTotal: number;
  penalite: number;
  statut: StatutLocation;
  dateCreation: string;
}

export interface LocationDetail extends LocationItem {
  client?: Partial<Client> & { indisponible?: boolean };
  vehicule?: Partial<Vehicule> & { indisponible?: boolean };
}

export interface LocationRequest {
  clientId: number;
  vehiculeId: number;
  dateDebut: string;
  dateFinPrevue: string;
}

export interface SimulationResponse {
  nbJours: number;
  prixJournalier: number;
  categorieClient: CategorieClient;
  coefficientCategorie: number;
  remisePourcent: number;
  montantBrut: number;
  montantRemise: number;
  montantTotal: number;
  eligible: boolean;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Statistiques {
  chiffreAffairesTotal: number;
  chiffreAffairesMois: number;
  tauxOccupation: number;
  totalVehicules: number;
  vehiculesDisponibles: number;
  vehiculesLoues: number;
  vehiculesMaintenance: number;
  totalLocations: number;
  locationsParStatut: Record<string, number>;
  topVehicules: { vehiculeId: number; nbLocations: number; label?: string }[];
}
