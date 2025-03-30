import api from './api';


export const userService = {

  async getCurrentUser() {
    try {
      const response = await api.get('/users/me');
      return response.data;
    } catch (error) {
      console.error('Failed to get current user:', error);
      throw error;
    }
  },


  async updateProfile(data: any) {
    try {
      const response = await api.patch('/users/me', data);
      return response.data;
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },


  async getFamilyTrees() {
    try {
      const response = await api.get('/family-trees');
      return response.data;
    } catch (error) {
      console.error('Failed to get family trees:', error);
      throw error;
    }
  },


  async createFamilyTree(data: { name: string; creatorId: string; txHash: string }) {
    try {
      const response = await api.post('/family-trees', data);
      return response.data;
    } catch (error) {
      console.error('Failed to create family tree:', error);
      throw error;
    }
  },
};