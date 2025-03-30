import { api } from './api';

export interface NFT {
  id: string;
  policyId: string;
  assetName: string;
  txHash: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNFTRequest {
  policyId: string;
  assetName: string;
  txHash: string;
  isAdmin: boolean;
}

class NFTService {
  async getNFT(userId: string): Promise<NFT | null> {
    const response = await api.get(`/users/${userId}/nft`);
    return response.data;
  }

  async hasAdminNFT(userId: string): Promise<boolean> {
    const response = await api.get(`/users/${userId}/has-admin-nft`);
    return response.data;
  }

  async createNFT(userId: string, data: CreateNFTRequest): Promise<NFT> {
    const response = await api.post(`/users/${userId}/nft`, data);
    return response.data;
  }
}

export const nftService = new NFTService();