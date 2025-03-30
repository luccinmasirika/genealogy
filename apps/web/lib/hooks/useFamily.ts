import { useState, useCallback } from 'react';
import { familyService, AddFamilyMemberRequest, FamilyMemberResponse } from '@/lib/services/family.service';
import { toast } from 'react-hot-toast';

export function useFamily() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addMember = useCallback(async (request: AddFamilyMemberRequest) => {
        setLoading(true);
        setError(null);
        try {
            const newMember = await familyService.addFamilyMember(request);
            toast.success('Family member added successfully');
            return newMember;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to add family member';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const getMembers = useCallback(async (adminDid: string) => {
        setLoading(true);
        setError(null);
        try {
            const members = await familyService.getFamilyMembers(adminDid);
            return members;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch family members';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const getMember = useCallback(async (did: string) => {
        setLoading(true);
        setError(null);
        try {
            const member = await familyService.getFamilyMember(did);
            return member;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch family member';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const getFamilyTreeByTxHash = useCallback(async (txHash: string) => {
        setLoading(true);
        setError(null);
        try {
            const familyTree = await familyService.getFamilyTreeByTxHash(txHash);
            return familyTree;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch family tree by transaction hash';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const updateMember = useCallback(async (did: string, relations: any) => {
        setLoading(true);
        setError(null);
        try {
            const updatedMember = await familyService.updateFamilyMember(did, relations);
            toast.success('Family member updated successfully');
            return updatedMember;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update family member';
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
        addMember,
        getMembers,
        getMember,
        getFamilyTreeByTxHash,
        updateMember
    };
}