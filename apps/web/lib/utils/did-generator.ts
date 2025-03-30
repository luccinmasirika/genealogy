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

interface Proof {
  address: string;
  signature: DataSignature;
  timestamp: number;
  nonce: string;
  did?: string;
  message?: string;
}

/**
 * Create a proof for a DID using wallet signature
 * @param wallet The wallet to use for signing
 * @param did The DID to create a proof for
 * @returns A Proof object containing the proof information
 */
export async function createDidProof(
  wallet: BrowserWallet,
  did: string
): Promise<Proof> {
  try {
    // Comprehensive wallet validation
    if (
      !wallet ||
      typeof wallet.getUsedAddresses !== "function" ||
      typeof wallet.signData !== "function"
    ) {
      throw new Error("Invalid wallet object. Missing required methods.");
    }

    // Get address
    let addresses;
    try {
      addresses = await wallet.getUsedAddresses();
      console.log("Got addresses:", addresses);
    } catch (addressError) {
      console.error("Error getting addresses:", addressError);
      throw new Error(
        `Failed to get addresses: ${addressError instanceof Error ? addressError.message : "Unknown error"}`
      );
    }

    if (!addresses || addresses.length === 0) {
      throw new Error("No addresses found in wallet");
    }

    const address = addresses[0];
    console.log("Using address:", address);

    const nonce = Math.floor(Math.random() * 1000000).toString();
    const timestamp = Date.now();

    const message = `Login to Genealogy App\nAddress: ${address}\nDID: ${did || "none"}\nNonce: ${nonce}\nTimestamp: ${timestamp}`;

    try {
      const signature = await signDataWithWallet(wallet, message, address);

      const proof: Proof = {
        address,
        message,
        signature,
        did,
        timestamp,
        nonce,
      };

      console.log("Proof generated successfully:", proof);

      return proof;
    } catch (error) {
      console.error("Error generating proof:", error);
      throw new Error(
        `Failed to generate proof: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  } catch (error) {
    console.error("Error in createDidProof:", error);
    // Provide more detailed error info
    const errorDetails =
      error instanceof Error
        ? { message: error.message, stack: error.stack }
        : String(error);

    throw new Error(
      `Failed to create DID proof: ${JSON.stringify(errorDetails)}`
    );
  }
}

/**
 * Signs data with a wallet
 * @param wallet The wallet to use for signing
 * @param message The message to sign
 * @param address The address to sign with
 * @returns The signature
 */
async function signDataWithWallet(
  wallet: BrowserWallet,
  message: string,
  address: string
): Promise<DataSignature> {
  try {
    return await wallet.signData(Buffer.from(message).toString("hex"), address);
  } catch (signError) {
    console.error("Error signing data:", signError);
    // Provide more detailed error info
    const errorDetails =
      signError instanceof Error
        ? { message: signError.message, stack: signError.stack }
        : String(signError);

    throw new Error(
      `Failed to sign data with wallet: ${JSON.stringify(errorDetails)}`
    );
  }
}

/**
 * Generate a new DID using the ION method
 * @returns An object containing the newly generated DID and its type
 */
export async function generateNewDid(): Promise<{
  did: string;
  didType: string;
}> {
  try {
    // Generate a random identifier for the DID
    const randomId = Array.from({ length: 32 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

    // Create a DID using the ION method
    const did = `did:ion:${randomId}`;

    return {
      did,
      didType: "ION",
    };
  } catch (error) {
    console.error("Error generating DID:", error);
    throw new Error(
      `Failed to generate DID: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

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
  motherName: string;
  fatherName: string;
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
  mediaType: "image/jpg",
  quantity: "1",
  label: "721",
};

/**
 * Creates a new NFT on the Cardano blockchain
 * @param wallet - Browser wallet instance
 * @param did - Decentralized identifier to associate with the NFT
 * @param address - Address for the transaction
 * @param familyRole - Family role for the NFT
 * @param motherName - Mother's name for the NFT
 * @param fatherName - Father's name for the NFT
 * @param config - Optional NFT configuration
 * @returns Promise with transaction hash and associated metadata
 * @throws Error if wallet operations fail or if required parameters are missing
 */
export const createNFT = async (
  wallet: BrowserWallet,
  did: string,
  address: string,
  familyRole: "parent" | "child" | "sibling" | "spouse",
  motherName: string,
  fatherName: string,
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
      policyIds,
      collateral,
      network,
      rewardAddresses,
      balance,
    ] = await Promise.all([
      wallet.getUsedAddresses(),
      wallet.getChangeAddress(),
      wallet.getPolicyIds(),
      wallet.getCollateral(),
      wallet.getNetworkId(),
      wallet.getRewardAddresses(),
      wallet.getBalance(),
    ]);

    // Validate wallet data
    if (!usedAddresses?.length) throw new Error("No used addresses found");
    if (!policyIds?.length) throw new Error("No policy IDs found");
    if (!collateral?.length) throw new Error("No collateral found");
    if (!rewardAddresses?.length) throw new Error("No reward addresses found");
    if (!balance) throw new Error("Insufficient balance");

    const currentTimestamp = new Date().toISOString();
    const forgingScript = ForgeScript.withOneSignature(changeAddress);
    const currentAddress = usedAddresses[0];
    const currentPolicyId = policyIds[0];

    // Prepare NFT metadata with proper Cardano CIP-0025 format
    const metadata: NFTMetadata = {
      name: did,
      site: did,
      familyRole,
      motherName,
      fatherName,
      address: currentAddress,
      policyId: currentPolicyId,
      collateral: collateral[0],
      network,
      rewardAddress: rewardAddresses[0],
      forgingScript,
      createdAt: currentTimestamp,
      updatedAt: currentTimestamp,
    };

    // Format metadata according to CIP-0025 standard with size limits
    const assetMetadata: AssetMetadata = {
      name: nftConfig.name.slice(0, 32), // Limit name length
      image: "",
      mediaType: nftConfig.mediaType,
      description: nftConfig.description.slice(0, 64), // Limit description length
      metadata: {
        version: "1.0",
        type: "DID NFT",
        did: did.slice(0, 64), // Limit DID length
        network: String(network),
        policyId: currentPolicyId.slice(0, 56), // Limit policy ID length
        timestamp: currentTimestamp,
        family: {
          role: familyRole,
          mother: motherName.slice(0, 64),
          father: fatherName.slice(0, 64)
        }
      },
    };

    // Initialize transaction
    const tx = new Transaction({ initiator: wallet });

    // Configure NFT parameters with proper metadata format
    const asset: Mint = {
      assetName: nftConfig.name.slice(0, 32), // Limit asset name length
      assetQuantity: nftConfig.quantity,
      metadata: {
        name: nftConfig.name.slice(0, 32),
        image: "",
        mediaType: nftConfig.mediaType,
        description: nftConfig.description.slice(0, 64),
        files: [],
        version: "1.0",
        did: did.slice(0, 64),
        network: String(network),
        policyId: currentPolicyId.slice(0, 56),
        family: {
          role: familyRole,
          mother: motherName.slice(0, 64),
          father: fatherName.slice(0, 64)
        }
      },
      label: nftConfig.label,
      recipient: changeAddress,
    };

    // Execute NFT minting transaction with error handling
    try {
      tx.mintAsset(forgingScript, asset, {
        data: {
          alternative: 0,
          fields: [],
        },
      });

      const unsignedTx = await tx.build();
      const signedTx = await wallet.signTx(unsignedTx);
      const txHash = await wallet.submitTx(signedTx);

      return {
        txHash,
        metadata,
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
