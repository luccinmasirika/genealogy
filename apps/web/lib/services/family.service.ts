import api from '../api';
import { FamilyRelationship } from '../utils/family-relations';

export interface AddFamilyMemberRequest {
  did: string;
  role: "parent" | "child" | "sibling" | "spouse";
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  gender: "male" | "female" | "other";
  relations: FamilyRelationship;
}

interface FamilyMember {
  userId: string;
  familyTreeId: string;
  role: "admin" | "member";
  user: {
    did: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    placeOfBirth: string;
    gender: "male" | "female" | "other";
  }
}
export interface FamilyMemberResponse {
  did: string;
  name: string;
  role: "parent" | "child" | "sibling" | "spouse";
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  gender: "male" | "female" | "other";
  relationships: FamilyRelationship[];
  members: FamilyMember[];
}

export const familyService = {
  async addFamilyMember(request: AddFamilyMemberRequest): Promise<FamilyMemberResponse> {
    try {
      const response = await api.post('/family-members', request);
      return response.data;
    } catch (error) {
      console.error('Failed to add family member:', error);
      throw error;
    }
  },

  async getFamilyMembers(adminDid: string): Promise<FamilyMemberResponse[]> {
    try {
      const response = await api.get(`/family-members?adminDid=${adminDid}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get family members:', error);
      throw error;
    }
  },

  async getFamilyMember(did: string): Promise<FamilyMemberResponse> {
    try {
      const response = await api.get(`/family-members/${did}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get family member:', error);
      throw error;
    }
  },

  async updateFamilyMember(did: string, relations: FamilyRelationship): Promise<FamilyMemberResponse> {
    try {
      const response = await api.patch(`/api/family/members/${did}`, { relations });
      return response.data;
    } catch (error) {
      console.error('Failed to update family member:', error);
      throw error;
    }
  },

  async getFamilyTreeByTxHash(txHash: string): Promise<FamilyMemberResponse> {
    try {
      const response = await api.get(`/family-trees/tx/${txHash}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get family tree by transaction hash:', error);
      throw error;
    }
  }
};

export const { addFamilyMember, getFamilyMembers, getFamilyMember, updateFamilyMember } = familyService;
