// Add your shared types, utilities, and constants here
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface FamilyTree {
  id: string;
  name: string;
  members: User[];
  relationships: Relationship[];
}

export interface Relationship {
  id: string;
  from: string;
  to: string;
  type: 'parent' | 'child' | 'spouse' | 'sibling';
}