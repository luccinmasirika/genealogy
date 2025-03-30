"use client";

import { useState, useEffect } from "react";
import { AddMemberForm } from "@/components/family-tree/add-member-form";
import { MembersTable } from "@/components/family-tree/members-table";
import { EmptyState } from "@/components/family-tree/empty-state";
import type { FamilyMember } from "@/components/family-tree/add-member-form";
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { createFamilyAdmin, addFamilyMember, type FamilyMember as FamilyMemberType, type FamilyRelationship } from '@/lib/utils/family-relations';
import { useNFT } from '@/lib/hooks/useNFT';
import { toast } from "react-hot-toast";
import { familyService } from '@/lib/services/family.service';
import { userService } from '@/lib/user-service';
import { useFamily } from '@/lib/hooks/useFamily';
import { FiDownload, FiShare2, FiPlus, FiLoader, FiLogOut } from 'react-icons/fi';
import { useWalletAuth } from "@/lib/hooks/useWalletAuth";
import { useRouter } from 'next/navigation';

export default function FamilyTreePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, userDid, logout, protectRoute } = useWalletAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { connected, address, wallet } = useWalletAtom();
  const [isAdminNFTCreated, setIsAdminNFTCreated] = useState(false);
  const [isCreatingNFT, setIsCreatingNFT] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const { createNFT, hasAdminNFT, getNFT, loading: nftLoading } = useNFT();
  const [userId, setUserId] = useState<string | null>(null);
  const [storedUser, setStoredUser] = useState<FamilyMember | null>(null);
  const { getFamilyTreeByTxHash, loading: familyLoading } = useFamily();
  const [familyNFT, setFamilyNFT] = useState<{
    txHash: string;
    familyInfo: {
      familyName: string;
      members: FamilyMemberType[];
      relationships: FamilyRelationship[];
    };
  } | null>(null);

  // Use an effect for auth protection to handle async routing
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    // Only load user data if authenticated
    if (!isAuthenticated || authLoading) return;

    const storedUser = localStorage.getItem('user');
    const parsedUser = JSON.parse(storedUser || '{}') as FamilyMember;
    const storedUserId = parsedUser.id;
    setStoredUser(parsedUser);

    if (storedUserId) {
      setUserId(storedUserId);
      initializeFamilyTree(storedUserId);
    } else {
      setIsInitializing(false);
      toast.error('User profile incomplete. Please complete your profile first.');
      router.push('/dashboard/profile');
    }
  }, [isAuthenticated, authLoading]);

  const initializeFamilyTree = async (userId: string) => {
    console.log('initializing family tree', userId);
    setIsInitializing(true);
    console.log('connected', connected);
    console.log('wallet', wallet);
    console.log('address', address);
    try {
      if (!connected || !address) {
        toast.error('Wallet connection required');
        return;
      }

      const hasAdmin = await hasAdminNFT(userId);
      setIsAdminNFTCreated(hasAdmin);

      console.log('hasAdmin', hasAdmin);

      if (hasAdmin) {
        const nft = await getNFT(userId);
        console.log('nft', nft);
        if (nft) {
          const txHash = nft.txHash;
          const familyTree = await getFamilyTreeByTxHash(txHash);

          const transformedMembers = familyTree?.members.map(member => ({
            did: member.user.did,
            firstName: member.user.firstName,
            lastName: member.user.lastName,
            dateOfBirth: member.user.dateOfBirth,
            gender: member.user.gender
          }));

          const relationships = familyTree?.relationships.map(relationship => ({
            fromDid: relationship.fromDid,
            toDid: relationship.toDid,
            type: relationship.type
          }));

          setFamilyNFT({
            txHash: txHash,
            familyInfo: {
              familyName: familyTree?.name,
              members: transformedMembers,
              relationships: relationships
            }
          });
        }
      }
    } catch (error) {
      console.error('Error initializing family tree:', error);
      toast.error('Failed to load family tree data');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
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

      if (!storedUser?.firstName || !storedUser?.lastName) {
        toast.error('Please complete your profile information first.');
        return;
      }

      const txHash = await createFamilyAdmin(
        wallet,
        did,
        address,
        `${storedUser?.firstName} ${storedUser?.lastName}'s Family`,
        {
          firstName: storedUser?.firstName,
          lastName: storedUser?.lastName,
          gender: storedUser?.gender,
          dateOfBirth: storedUser?.dateOfBirth ? new Date(storedUser.dateOfBirth).toISOString() : '',
        }
      );

      await createNFT(userId, {
        policyId: did,
        assetName: `family-${did}`,
        txHash: txHash,
        isAdmin: true
      });

      await userService.createFamilyTree({
        name: `${storedUser.firstName} ${storedUser.lastName}'s Family`,
        creatorId: userId,
        txHash: txHash
      });

      toast.success('Family profile created successfully');
      setIsAdminNFTCreated(true);

      const nft = await getNFT(userId);
      if (nft && 'familyInfo' in nft) {
        setFamilyNFT(nft as typeof familyNFT);
      }
    } catch (error) {
      console.error('Family profile creation error:', error);
      toast.error('Failed to create family profile. Please try again.');
    } finally {
      setIsCreatingNFT(false);
    }
  };

  const handleAddMember = async (member: FamilyMember) => {
    if (!isAdminNFTCreated || !familyNFT) {
      toast.error('Please create your administrator profile before adding members.');
      return;
    }

    if (!connected || !wallet || !address || !userId) {
      toast.error('Please connect your wallet first');
      return;
    }

    try {
      const adminDid = localStorage.getItem('user_did');
      if (!adminDid) {
        toast.error('Admin DID not found. Please try again.');
        return;
      }

      if (!member.dateOfBirth) {
        throw new Error('Birth date is required');
      }

      const newMemberDid = `did:ion:${Date.now()}-${Math.random().toString(36).substring(2)}`;

      await familyService.addFamilyMember({
        did: newMemberDid,
        role: member.relationship,
        firstName: member.firstName,
        lastName: member.lastName,
        dateOfBirth: member.dateOfBirth?.toISOString() || '',
        placeOfBirth: member.placeOfBirth,
        gender: member.gender,
        relations: {
          fromDid: adminDid,
          toDid: newMemberDid,
          type: member.relationship
        }
      });

      const newMember: FamilyMemberType = {
        did: newMemberDid,
        firstName: member.firstName,
        lastName: member.lastName,
        dateOfBirth: member.dateOfBirth?.toISOString() || '',
        gender: member.gender
      };

      const relationships: FamilyRelationship[] = [{
        fromDid: adminDid,
        toDid: newMemberDid,
        type: member.relationship
      }];

      // const txHash = await addFamilyMember(
      //   wallet,
      //   adminDid,
      //   address,
      //   newMember,
      //   relationships
      // );

      // Update the family NFT directly with new member data instead of trying to fetch it
      // This avoids calling getNFTMetadata which is not implemented
      if (familyNFT) {
        setFamilyNFT({
          ...familyNFT,
          familyInfo: {
            ...familyNFT.familyInfo,
            members: [...familyNFT.familyInfo.members, newMember],
            relationships: [...familyNFT.familyInfo.relationships, ...relationships]
          }
        });
      }

      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Error adding family member:', error);
      toast.error('Failed to add family member. Please try again.');
    }
  };

  // Handle different loading/auth states
  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
        <FiLoader className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-white/60">Authenticating...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
        <p className="text-white/60">Redirecting to login...</p>
      </div>
    );
  }

  if (isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
        <FiLoader className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-white/60">Loading your family tree...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Family Tree</h1>
            <p className="text-white/60">Visualize and manage your family connections</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdminNFTCreated && (
              <>
                <button
                  onClick={() => {/* TODO: Implement export */}}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <FiDownload className="w-4 h-4" />
                  <span>Export</span>
                </button>
                <button
                  onClick={() => {/* TODO: Implement share */}}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <FiShare2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                >
                  <FiPlus className="w-4 h-4" />
                  <span>Add Member</span>
                </button>
              </>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-white transition-colors ml-2"
            >
              <FiLogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
        <div className="w-full px-4 py-6">
          {!isAdminNFTCreated ? (
            <EmptyState
              isCreatingNFT={isCreatingNFT}
              nftLoading={nftLoading}
              onCreateAdmin={handleCreateAdminNFT}
            />
          ) : (
            <MembersTable
              familyName={familyNFT?.familyInfo.familyName || 'My Family'}
              members={familyNFT?.familyInfo.members || []}
              relationships={familyNFT?.familyInfo.relationships || []}
              onViewMember={(member) => {/* TODO: Implement view */}}
            />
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
