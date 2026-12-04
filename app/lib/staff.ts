export type Bar = "Marais" | "Canal";
export type Role = "Manager" | "Head bartender" | "Bartender" | "Barback" | "Accueil";
export type Shift = "17h–2h" | "20h–2h";
export type Status = "actif" | "congé" | "malade";

export type Member = {
  id: string;
  prenom: string;
  nom: string;
  role: Role;
  bar: Bar;
  status: Status;
  // index du jour (0 = lundi … 6 = dimanche) -> créneau
  planning: Partial<Record<number, Shift>>;
};

export type LeaveRequest = {
  id: string;
  memberId: string;
  du: string;
  au: string;
  motif: string;
  statut: "en attente" | "accepté" | "refusé";
};

export const BARS: { name: Bar; adresse: string }[] = [
  { name: "Marais", adresse: "15 bd du Temple, 75003" },
  { name: "Canal", adresse: "98 quai de Jemmapes, 75010" },
];

export const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export const SHIFT_HOURS: Record<Shift, number> = { "17h–2h": 9, "20h–2h": 6 };

const F: Shift = "17h–2h";
const L: Shift = "20h–2h";

// Équipe fictive (14 personnes, comme l'équipe réelle) : données de démo.
export const MEMBERS: Member[] = [
  { id: "m1", prenom: "Camille", nom: "Roux", role: "Manager", bar: "Marais", status: "actif", planning: { 0: F, 1: F, 3: F, 4: F, 5: F } },
  { id: "m2", prenom: "Yanis", nom: "Benali", role: "Head bartender", bar: "Marais", status: "actif", planning: { 1: F, 2: F, 4: F, 5: F, 6: F } },
  { id: "m3", prenom: "Léa", nom: "Marchetti", role: "Bartender", bar: "Marais", status: "actif", planning: { 0: F, 2: F, 3: F, 4: L, 5: L } },
  { id: "m4", prenom: "Hugo", nom: "Lefèvre", role: "Bartender", bar: "Marais", status: "congé", planning: {} },
  { id: "m5", prenom: "Inès", nom: "Diallo", role: "Bartender", bar: "Marais", status: "actif", planning: { 0: L, 1: L, 4: F, 5: F, 6: F } },
  { id: "m6", prenom: "Malo", nom: "Kerjean", role: "Barback", bar: "Marais", status: "actif", planning: { 3: L, 4: L, 5: L, 6: L } },
  { id: "m7", prenom: "Sarah", nom: "Cohen", role: "Accueil", bar: "Marais", status: "actif", planning: { 3: L, 4: L, 5: L } },
  { id: "m8", prenom: "Antoine", nom: "Garnier", role: "Manager", bar: "Canal", status: "actif", planning: { 1: F, 2: F, 4: F, 5: F, 6: F } },
  { id: "m9", prenom: "Nora", nom: "Haddad", role: "Head bartender", bar: "Canal", status: "actif", planning: { 0: F, 2: F, 3: F, 4: F, 5: F } },
  { id: "m10", prenom: "Jules", nom: "Moreau", role: "Bartender", bar: "Canal", status: "malade", planning: { 0: F, 1: F, 6: F } },
  { id: "m11", prenom: "Chloé", nom: "Nguyen", role: "Bartender", bar: "Canal", status: "actif", planning: { 2: L, 3: F, 4: F, 5: F, 6: L } },
  { id: "m12", prenom: "Rayan", nom: "Mercier", role: "Bartender", bar: "Canal", status: "actif", planning: { 0: L, 1: L, 4: L, 5: F } },
  { id: "m13", prenom: "Zoé", nom: "Lambert", role: "Barback", bar: "Canal", status: "actif", planning: { 3: L, 4: L, 5: L, 6: L } },
  { id: "m14", prenom: "Elias", nom: "Fontaine", role: "Accueil", bar: "Canal", status: "actif", planning: { 4: L, 5: L } },
];

export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: "l1", memberId: "m3", du: "21 déc.", au: "28 déc.", motif: "Vacances", statut: "en attente" },
  { id: "l2", memberId: "m12", du: "31 déc.", au: "31 déc.", motif: "Perso", statut: "en attente" },
  { id: "l3", memberId: "m6", du: "12 déc.", au: "13 déc.", motif: "Examen", statut: "en attente" },
  { id: "l4", memberId: "m4", du: "30 nov.", au: "13 déc.", motif: "Vacances", statut: "accepté" },
];
