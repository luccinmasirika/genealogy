import { BrowserWallet } from "@meshsdk/core";
import { createNFT } from "./nft";

export interface FamilyRelation {
    did: string;
    role: "parent" | "child" | "sibling" | "spouse";
    isAdmin: boolean;
    motherDid?: string;
    fatherDid?: string;
    spouseDid?: string;
    childrenDids: string[];
    siblingsDids: string[];
    familyRole: "parent" | "child" | "sibling" | "spouse";
}

/**
 * Crée un nouveau membre de la famille avec ses relations
 * @param wallet - Le wallet de l'administrateur
 * @param did - Le DID du nouveau membre
 * @param address - L'adresse de l'administrateur
 * @param relation - Les relations du nouveau membre
 * @param isAdmin - Si le membre est l'administrateur
 */
export async function createFamilyMember(
    wallet: BrowserWallet,
    did: string,
    address: string,
    relation: Omit<FamilyRelation, 'isAdmin'>,
    isAdmin: boolean = false
): Promise<string> {
    try {
        const result = await createNFT(
            wallet,
            did,
            address,
            relation.role,
            relation.motherDid,
            relation.fatherDid,
            relation.spouseDid,
            relation.childrenDids,
            relation.siblingsDids,
            isAdmin
        );

        console.log("NFT created:", result);

        return result.txHash;
    } catch (error) {
        console.error("Error creating family member:", error);
        throw new Error(
            `Failed to create family member: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Crée l'administrateur de la famille
 */
export async function createFamilyAdmin(
    wallet: BrowserWallet,
    did: string,
    address: string,
    role: "parent" | "child" | "sibling" | "spouse"
): Promise<string> {
    const adminRelation: Omit<FamilyRelation, 'isAdmin'> = {
        did,
        role,
        motherDid: undefined,
        fatherDid: undefined,
        spouseDid: undefined,
        childrenDids: [],
        siblingsDids: [],
        familyRole: role
    };

    return await createFamilyMember(wallet, did, address, adminRelation, true);
}

/**
 * Ajoute un nouveau membre à la famille (appelé par l'administrateur)
 */
export async function addFamilyMember(
    adminWallet: BrowserWallet,
    adminDid: string,
    adminAddress: string,
    newMemberDid: string,
    newMemberRole: "parent" | "child" | "sibling" | "spouse",
    relations: {
        motherDid?: string;
        fatherDid?: string;
        spouseDid?: string;
        childrenDids?: string[];
        siblingsDids?: string[];
    }
): Promise<string> {
    try {
        // Vérifier que l'appelant est bien l'administrateur
        const adminNFT = await getNFTMetadata(adminDid);
        if (!adminNFT.isAdmin) {
            throw new Error("Only the family administrator can add new members");
        }

        const newMemberRelation: Omit<FamilyRelation, 'isAdmin'> = {
            did: newMemberDid,
            role: newMemberRole,
            motherDid: relations.motherDid,
            fatherDid: relations.fatherDid,
            spouseDid: relations.spouseDid,
            childrenDids: relations.childrenDids || [],
            siblingsDids: relations.siblingsDids || [],
            familyRole: newMemberRole
        };

        return await createFamilyMember(adminWallet, newMemberDid, adminAddress, newMemberRelation, false);
    } catch (error) {
        console.error("Error adding family member:", error);
        throw new Error(
            `Failed to add family member: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Met à jour les relations d'un membre de la famille
 */
export async function updateFamilyRelations(
    wallet: BrowserWallet,
    did: string,
    address: string,
    newRelations: Partial<FamilyRelation>
): Promise<string> {
    try {
        // Récupérer les relations actuelles depuis le NFT existant
        const currentNFT = await getNFTMetadata(did);

        // Fusionner les relations actuelles avec les nouvelles
        const updatedRelations: FamilyRelation = {
            did,
            role: currentNFT.familyRole,
            isAdmin: currentNFT.isAdmin,
            motherDid: newRelations.motherDid || currentNFT.motherDid,
            fatherDid: newRelations.fatherDid || currentNFT.fatherDid,
            spouseDid: newRelations.spouseDid || currentNFT.spouseDid,
            childrenDids: newRelations.childrenDids || currentNFT.childrenDids,
            siblingsDids: newRelations.siblingsDids || currentNFT.siblingsDids,
            familyRole: currentNFT.familyRole
        };

        // Créer un nouveau NFT avec les relations mises à jour
        return await createFamilyMember(wallet, did, address, updatedRelations, updatedRelations.isAdmin);
    } catch (error) {
        console.error("Error updating family relations:", error);
        throw new Error(
            `Failed to update family relations: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Vérifie si deux membres de la famille sont liés
 */
export async function verifyFamilyRelation(
    member1Did: string,
    member2Did: string,
    relationType: "mother" | "father" | "spouse" | "child" | "sibling"
): Promise<boolean> {
    try {
        const member1NFT = await getNFTMetadata(member1Did);

        switch (relationType) {
            case "mother":
                return member1NFT.motherDid === member2Did;
            case "father":
                return member1NFT.fatherDid === member2Did;
            case "spouse":
                return member1NFT.spouseDid === member2Did;
            case "child":
                return member1NFT.childrenDids.includes(member2Did);
            case "sibling":
                return member1NFT.siblingsDids.includes(member2Did);
            default:
                return false;
        }
    } catch (error) {
        console.error("Error verifying family relation:", error);
        return false;
    }
}

/**
 * Récupère les métadonnées d'un NFT
 */
async function getNFTMetadata(did: string): Promise<{
    isAdmin: boolean;
    motherDid?: string;
    fatherDid?: string;
    spouseDid?: string;
    childrenDids: string[];
    siblingsDids: string[];
    familyRole: "parent" | "child" | "sibling" | "spouse";
}> {
    // TODO: Implémenter la récupération des métadonnées du NFT depuis la blockchain
    // Cette fonction devra utiliser l'API Cardano pour récupérer les métadonnées
    throw new Error("Not implemented");
}