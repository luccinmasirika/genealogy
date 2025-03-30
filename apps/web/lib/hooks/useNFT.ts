import { useState, useCallback } from 'react';
import { nftService, NFT, CreateNFTRequest } from '@/lib/services/nft.service';
import { toast } from 'react-hot-toast';

export function useNFT() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getNFT = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const nft = await nftService.getNFT(userId);
      return nft;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch NFT';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const hasAdminNFT = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const hasAdmin = await nftService.hasAdminNFT(userId);
      return hasAdmin;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to check admin NFT';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createNFT = useCallback(async (userId: string, data: CreateNFTRequest) => {
    setLoading(true);
    setError(null);
    try {
      const nft = await nftService.createNFT(userId, data);
      toast.success('NFT created successfully');
      return nft;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create NFT';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getNFT,
    hasAdminNFT,
    createNFT
  };
}