import api from '../api';

const USER_KEY = 'user';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  did: string;
  didType?: string;
  dateOfBirth: string;
  motherName?: string;
  fatherName?: string;
  placeOfBirth: string;
  familyRole: string;
  publicTree?: boolean;
  shareData?: boolean;
}

export const userService = {
  async getUserByDid(did: string): Promise<User | null> {
    try {
      const response = await api.get(`/users/did/${did}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  },

  setUserData(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  getUserData(): User | null {
    const userData = localStorage.getItem(USER_KEY);
    if (!userData) return null;
    return JSON.parse(userData);
  },

  clearUserData(): void {
    localStorage.removeItem(USER_KEY);
  }
};