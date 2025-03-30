import { Asset } from "@cardano-sdk/core";
import {
  Action,
  AssetMetadata,
  ForgeScript,
  Mint,
  Transaction,
  type BrowserWallet,
  type DataSignature,
} from "@meshsdk/core";

interface NFTMetadata {
    name: string;
    site: string;
    address: string;
    policyId: string;
    collateral: Record<string, any>;
    network: number;
    rewardAddress: string;
    forgingScript: any;
    createdAt: string;
    updatedAt: string;
    familyRole: "parent" | "child" | "sibling" | "spouse";
    isAdmin: boolean;
    motherDid?: string;
    fatherDid?: string;
    spouseDid?: string;
    childrenDids: string[];
    siblingsDids: string[];
}

interface CreateNFTResult {
    txHash: string;
    metadata: NFTMetadata;
    policyId: string;
    address: string;
    status: "success" | "error";
    timestamp: string;
}

interface NFTAssetConfig {
    name: string;
    description: string;
    mediaType: string;
    quantity: "1" | "2" | "3"; // Restricted to valid quantities
    label: "721" | "20"; // Restricted to valid labels
}

/**
 * Default configuration for NFT creation
 */
const DEFAULT_NFT_CONFIG: NFTAssetConfig = {
    name: "",
    description: "Cardano DID NFT",
    mediaType: "application/json",
    quantity: "1",
    label: "721",
};

/**
 * Creates a new NFT on the Cardano blockchain
 * @param wallet - Browser wallet instance
 * @param did - Decentralized identifier to associate with the NFT
 * @param address - Address for the transaction
 * @param familyRole - Family role for the NFT
 * @param motherDid - Mother's DID for the NFT
 * @param fatherDid - Father's DID for the NFT
 * @param spouseDid - Spouse's DID for the NFT
 * @param childrenDids - Children's DIDs for the NFT
 * @param siblingsDids - Siblings' DIDs for the NFT
 * @param isAdmin - Whether the NFT is an admin NFT
 * @param config - Optional NFT configuration
 * @returns Promise with transaction hash and associated metadata
 * @throws Error if wallet operations fail or if required parameters are missing
 */
export const createNFT = async (
    wallet: BrowserWallet,
    did: string,
    address: string,
    familyRole: "parent" | "child" | "sibling" | "spouse",
    motherDid?: string,
    fatherDid?: string,
    spouseDid?: string,
    childrenDids: string[] = [],
    siblingsDids: string[] = [],
    isAdmin: boolean = false,
    config: Partial<NFTAssetConfig> = {}
): Promise<CreateNFTResult> => {
    // Input validation
    if (!wallet) throw new Error("Wallet is required");
    if (!did?.trim()) throw new Error("DID is required and cannot be empty");
    if (!address?.trim())
        throw new Error("Address is required and cannot be empty");

    // Merge default configuration with provided config
    const nftConfig = { ...DEFAULT_NFT_CONFIG, ...config, name: did };

    try {
        // Verify wallet state by checking if we can access addresses
        try {
            await wallet.getUsedAddresses();
        } catch {
            throw new Error("Wallet is not enabled or accessible");
        }

        // Fetch wallet data in parallel for better performance
        const [
            usedAddresses,
            changeAddress,
            collateral,
            network,
            rewardAddresses,
            balance,
        ] = await Promise.all([
            wallet.getUsedAddresses(),
            wallet.getChangeAddress(),
            wallet.getCollateral(),
            wallet.getNetworkId(),
            wallet.getRewardAddresses(),
            wallet.getBalance(),
        ]);

        // Validate wallet data
        if (!usedAddresses?.length) throw new Error("No used addresses found");
        if (!rewardAddresses?.length) throw new Error("No reward addresses found");
        if (!balance) throw new Error("Insufficient balance");

        // If no collateral exists, provide guidance
        if (!collateral?.length) {
            throw new Error(
                "No collateral UTxO found. Please set up collateral in your wallet:\n" +
                "1. Open your wallet settings\n" +
                "2. Look for 'Collateral' or 'Transaction Collateral'\n" +
                "3. Select a UTxO with at least 5 ADA to use as collateral\n" +
                "4. Try the registration process again"
            );
        }

        const currentTimestamp = new Date().toISOString();
        const forgingScript = ForgeScript.withOneSignature(changeAddress);
        const currentAddress = usedAddresses[0];
        const currentPolicyId = forgingScript;
        const currentCollateral = collateral[0];

        // Format metadata according to CIP-0025 standard
        const assetMetadata: AssetMetadata = {
            name: nftConfig.name.slice(0, 32),
            image: "",
            mediaType: nftConfig.mediaType,
            description: nftConfig.description.slice(0, 64),
            metadata: {
                version: "1.0",
                type: "DID NFT",
                did: did.slice(0, 64),
                network: String(network),
                policyId: currentPolicyId.slice(0, 56),
                timestamp: currentTimestamp,
                family: {
                    role: familyRole,
                    isAdmin: isAdmin ? 1 : 0, // Convert boolean to number for Cardano
                    motherDid: motherDid?.slice(0, 64) || "",
                    fatherDid: fatherDid?.slice(0, 64) || "",
                    spouseDid: spouseDid?.slice(0, 64) || "",
                    childrenDids: childrenDids.map(did => did.slice(0, 64)),
                    siblingsDids: siblingsDids.map(did => did.slice(0, 64))
                }
            }
        };

        // Initialize transaction
        const tx = new Transaction({ initiator: wallet });

        // Configure NFT parameters
        const asset: Mint = {
            assetName: nftConfig.name.slice(0, 32),
            assetQuantity: nftConfig.quantity,
            metadata: assetMetadata,
            label: nftConfig.label,
            recipient: changeAddress,
        };

        // Execute NFT minting transaction
        try {
            tx.mintAsset(forgingScript, asset);

            const unsignedTx = await tx.build();
            const signedTx = await wallet.signTx(unsignedTx);
            const txHash = await wallet.submitTx(signedTx);

            return {
                txHash,
                metadata: {
                    name: did,
                    site: did,
                    familyRole,
                    isAdmin,
                    motherDid,
                    fatherDid,
                    spouseDid,
                    childrenDids,
                    siblingsDids,
                    address: currentAddress,
                    policyId: currentPolicyId,
                    collateral: currentCollateral,
                    network,
                    rewardAddress: rewardAddresses[0],
                    forgingScript,
                    createdAt: currentTimestamp,
                    updatedAt: currentTimestamp,
                },
                policyId: currentPolicyId,
                address: currentAddress,
                status: "success",
                timestamp: currentTimestamp,
            };
        } catch (txError) {
            console.error("Transaction error:", txError);
            throw new Error(
                `Transaction failed: ${txError instanceof Error ? txError.message : "Unknown error"}`
            );
        }
    } catch (error) {
        console.error("Error creating NFT:", error);
        throw new Error(
            `Failed to create NFT: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
};
