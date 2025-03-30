import api from './api';

export interface DidAuthResponse {
  accessToken: string;
  did: string;
  userId?: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  deathDate?: string;
  deathPlace?: string;
  placeOfBirth: string;
  motherName?: string;
  fatherName?: string;
  familyRole: string;
  privacySettings: {
    publicTree: boolean;
    shareData: boolean;
  };
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    placeOfBirth: string;
    did: string;
    didType: string;
    familyRole: string;
    publicTree: boolean;
    shareData: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  did: string;
}

export const authService = {

  async authenticateWithDid(did: string, didProof: string): Promise<DidAuthResponse> {
    try {
      const response = await api.post<DidAuthResponse>('/auth/did-auth', {
        did,
        didProof,
      });

      // Store temporary token
      if (typeof window !== 'undefined') {
        localStorage.setItem('tempToken', response.data.accessToken);
      }

      return response.data;
    } catch (error) {
      console.error('DID Authentication error:', error);
      throw error;
    }
  },


  async completeProfile(did: string, profile: UserProfile): Promise<AuthResponse> {
    try {
      // Get temporary token from localStorage
      const tempToken = localStorage.getItem('tempToken');

      if (!tempToken) {
        throw new Error('No temporary token found. Please authenticate with DID first.');
      }

      // Use the temporary token for this request
      const response = await api.post<AuthResponse>(
        `/auth/complete-profile/${did}`,
        profile,
        {
          headers: {
            Authorization: `Bearer ${tempToken}`,
          },
        }
      );

      // Store the permanent tokens
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.removeItem('tempToken'); // Remove temporary token
      }

      return response.data;
    } catch (error) {
      console.error('Profile completion error:', error);
      throw error;
    }
  },


  async register(registerData: any): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', registerData);

      // Store tokens and user data
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },


  async login(did: string, didProof: string): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        did,
        didProof,
      });

      console.log('response', response.data);

      // Store tokens and user data
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },


  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage regardless of API success
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        localStorage.removeItem('tempToken');
      }
    }
  },


  getCurrentUser() {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  },


  isAuthenticated(): boolean {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('accessToken');
    }
    return false;
  },
};