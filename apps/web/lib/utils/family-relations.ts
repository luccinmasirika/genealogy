import { BrowserWallet } from "@meshsdk/core";
import { createNFT } from "./nft";

export interface FamilyMember {
    did: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: "male" | "female" | "other";
}

export interface FamilyRelationship {
    fromDid: string;
    toDid: string;
    type: "parent" | "child" | "spouse" | "sibling";
}

export interface FamilyInfo {
    familyName: string;
    members: FamilyMember[];
    relationships: FamilyRelationship[];
}

/**
 * Crée l'administrateur de la famille avec le NFT familial
 */
export async function createFamilyAdmin(
    wallet: BrowserWallet,
    did: string,
    address: string,
    familyName: string,
    adminInfo: {
        firstName: string;
        lastName: string;
        dateOfBirth: string;
        gender: "male" | "female" | "other";
    }
): Promise<string> {
    const familyInfo: FamilyInfo = {
        familyName,
        members: [{
            did,
            ...adminInfo
        }],
        relationships: []
    };

    const result = await createNFT(wallet, did, address, familyInfo);
    return result.txHash;
}

/**
 * Met à jour le NFT familial avec un nouveau membre
 */
export async function addFamilyMember(
    wallet: BrowserWallet,
    did: string,
    address: string,
    newMember: FamilyMember,
    relationships: FamilyRelationship[]
): Promise<string> {
    try {
        // Get current family NFT metadata
        const currentNFT = await getNFTMetadata(did);

        // Add new member to the family
        const updatedFamilyInfo: FamilyInfo = {
            familyName: currentNFT.familyInfo.familyName,
            members: [...currentNFT.familyInfo.members, newMember],
            relationships: [...currentNFT.familyInfo.relationships, ...relationships]
        };

        // Create new NFT with updated family info
        const result = await createNFT(wallet, did, address, updatedFamilyInfo);
        return result.txHash;
    } catch (error) {
        console.error("Error adding family member:", error);
        throw new Error(
            `Failed to add family member: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Met à jour les relations dans le NFT familial
 */
export async function updateFamilyRelations(
    wallet: BrowserWallet,
    did: string,
    address: string,
    newRelationships: FamilyRelationship[]
): Promise<string> {
    try {
        // Get current family NFT metadata
        const currentNFT = await getNFTMetadata(did);

        // Update relationships
        const updatedFamilyInfo: FamilyInfo = {
            familyName: currentNFT.familyInfo.familyName,
            members: currentNFT.familyInfo.members,
            relationships: newRelationships
        };

        // Create new NFT with updated relationships
        const result = await createNFT(wallet, did, address, updatedFamilyInfo);
        return result.txHash;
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
    did: string,
    member1Did: string,
    member2Did: string,
    relationType: "parent" | "child" | "spouse" | "sibling"
): Promise<boolean> {
    try {
        const nft = await getNFTMetadata(did);

        return nft.familyInfo.relationships.some(rel =>
            (rel.fromDid === member1Did && rel.toDid === member2Did && rel.type === relationType) ||
            (rel.fromDid === member2Did && rel.toDid === member1Did && rel.type === relationType)
        );
    } catch (error) {
        console.error("Error verifying family relation:", error);
        return false;
    }
}

/**
 * Récupère les métadonnées du NFT familial
 */
async function getNFTMetadata(did: string): Promise<{
    familyInfo: FamilyInfo;
}> {
    // TODO: Implémenter la récupération des métadonnées du NFT depuis la blockchain
    // Cette fonction devra utiliser l'API Cardano pour récupérer les métadonnées
    throw new Error("Not implemented");
}