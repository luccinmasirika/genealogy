interface User {
    id: string;
    name: string;
    email: string;
}
interface FamilyTree {
    id: string;
    name: string;
    members: User[];
    relationships: Relationship[];
}
interface Relationship {
    id: string;
    from: string;
    to: string;
    type: 'parent' | 'child' | 'spouse' | 'sibling';
}

export type { FamilyTree, Relationship, User };
