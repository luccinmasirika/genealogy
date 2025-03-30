"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiPlus, FiDownload, FiShare2, FiKey } from "react-icons/fi";
import { Modal } from "@/components/ui/modal";
import { AddMemberForm } from "@/components/family-tree/add-member-form";
import type { FamilyMember } from "@/components/family-tree/add-member-form";
import Link from 'next/link';
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { createFamilyAdmin, createFamilyMember } from '@/lib/utils/family-relations';
import { useNFT } from '@/lib/hooks/useNFT';
import { toast } from "react-hot-toast";

export default function FamilyTreePage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { connected, address, wallet } = useWalletAtom();
  const [isAdminNFTCreated, setIsAdminNFTCreated] = useState(false);
  const [isCreatingNFT, setIsCreatingNFT] = useState(false);
  const { createNFT, hasAdminNFT, loading: nftLoading } = useNFT();
  const [userId, setUserId] = useState<string | null>(null);
  const [storedUser, setStoredUser] = useState<FamilyMember | null>(null);
  useEffect(() => {
    // Récupérer l'ID de l'utilisateur depuis le localStorage
    const storedUser = localStorage.getItem('user');
    const parsedUser = JSON.parse(storedUser || '{}') as FamilyMember;
    const storedUserId = parsedUser.id;
    setStoredUser(parsedUser);

    if (storedUserId) {
      setUserId(storedUserId);
      checkAdminNFT(storedUserId);
    }
  }, []);

  const checkAdminNFT = async (userId: string) => {
    try {
      const hasAdmin = await hasAdminNFT(userId);
      setIsAdminNFTCreated(hasAdmin);
    } catch (error) {
      console.error('Error checking admin NFT:', error);
    }
  };

  const handleCreateAdminNFT = async () => {
    if (!connected || !wallet || !address || !userId) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsCreatingNFT(true);
    try {
      const did = localStorage.getItem('user_did');
      if (!did) {
        toast.error('DID not found. Please complete registration first.');
        return;
      }

      // Créer le NFT sur la blockchain
      const adminTxHash = await createFamilyAdmin(
        wallet,
        did,
        address,
        storedUser?.relationship || 'parent'
      );

      console.log('Admin NFT created:', adminTxHash);

      // Créer le NFT dans la base de données
      await createNFT(userId, {
        policyId: did, // Utiliser le DID comme policyId
        assetName: `admin-${did}`,
        txHash: adminTxHash,
        isAdmin: true
      });

      toast.success('Family administrator NFT created successfully');
      setIsAdminNFTCreated(true);
    } catch (error) {
      console.error('Admin NFT creation error:', error);
      toast.error('Failed to create family administrator NFT. Please try again.');
    } finally {
      setIsCreatingNFT(false);
    }
  };

  const handleAddMember = (member: FamilyMember) => {
    if (!isAdminNFTCreated) {
      toast.error('Please create the administrator NFT before adding members.');
      return;
    }
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Family Tree</h1>
          <p className="text-white/60 mt-1">Visualize and manage your family connections</p>
        </div>

        <div className="flex space-x-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
              text-white hover:bg-white/20 transition-all duration-300"
          >
            <FiDownload className="w-5 h-5 mr-2" />
            Export
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
              text-white hover:bg-white/20 transition-all duration-300"
          >
            <FiShare2 className="w-5 h-5 mr-2" />
            Share
          </motion.button>

          <motion.button
            onClick={() => {
              if (!isAdminNFTCreated) {
                toast.error('Please create the administrator NFT before adding members.');
                return;
              }
              setIsAddModalOpen(true);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
              hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white transition-all duration-300"
          >
            <FiPlus className="w-5 h-5 mr-2" />
            Add Member
          </motion.button>
        </div>
      </div>

      {/* Tree Visualization Placeholder */}
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 h-[600px] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          {!isAdminNFTCreated ? (
            <div className="space-y-4">
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-2">Create Your Family Tree</h3>
                <p className="text-white/60 mb-4">
                  To start building your family tree, you need to create an administrator NFT.
                  This NFT will give you the authority to add and manage family members.
                </p>
                <motion.button
                  onClick={handleCreateAdminNFT}
                  disabled={isCreatingNFT || nftLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center w-full px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
                    hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white transition-all duration-300
                    disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiKey className="w-5 h-5 mr-2" />
                  {isCreatingNFT || nftLoading ? 'Creating NFT...' : 'Create Administrator NFT'}
                </motion.button>
              </div>
              <p className="text-sm text-white/40">
                This action will create a unique NFT on the blockchain that represents your role as the family tree administrator.
              </p>
            </div>
          ) : (
            <>
              <p className="text-white/60 mb-4">Family tree visualization will be implemented here</p>
              <motion.button
                onClick={() => setIsAddModalOpen(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
                  text-white hover:bg-white/20 transition-all duration-300"
              >
                <FiPlus className="w-5 h-5 mr-2" />
                Start Building
              </motion.button>
            </>
          )}
        </div>
      </div>

      <AddMemberForm
          onSubmit={handleAddMember}
          onCancel={() => setIsAddModalOpen(false)}
          open={isAddModalOpen}
          onOpenChange={setIsAddModalOpen}
          userId={userId || ''}
        />
    </div>
  );
}
