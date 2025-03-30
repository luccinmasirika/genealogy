import useSWR, { mutate, SWRConfiguration } from 'swr';
import api from './api';
import { authService, AuthResponse, UserProfile } from './auth';
import { userService } from './user-service';

const fetcher = async (url: string) => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const directFetcher = async (resource: string) => {
  const response = await fetch(resource);
  if (!response.ok) {
    throw new Error('An error occurred while fetching the data.');
  }
  return response.json();
};

export const formatErrorMessage = (error: any): string => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  return error?.message || 'An error occurred';
};

export const useDidAuth = () => {
  const authenticateWithDid = async (did: string, didProof: string) => {
    console.log('Authenticating with DID:', did, didProof);
    try {
      return await authService.authenticateWithDid(did, didProof);
    } catch (error: any) {
      throw new Error(formatErrorMessage(error));
    }
  };

  return {
    authenticateWithDid,
  };
};

export const useCompleteProfile = () => {
  const completeProfile = async (did: string, profile: UserProfile) => {
    try {
      const result = await authService.completeProfile(did, profile);
      console.log('Profile completed:', result);

      await mutate('/users/me');
      return result;
    } catch (error: any) {
      throw new Error(formatErrorMessage(error));
    }
  };

  return {
    completeProfile,
  };
};

export const useRegister = () => {
  const register = async (registerData: any) => {
    try {
      const result = await authService.register(registerData);

      await mutate('/users/me');
      return result;
    } catch (error: any) {
      throw new Error(formatErrorMessage(error));
    }
  };

  return {
    register,
  };
};

export const useLogin = () => {
  const login = async (did: string, didProof: string) => {
    try {
      const result = await authService.login(did, didProof);

      await mutate('/users/me');
      return result;
    } catch (error: any) {
      throw new Error(formatErrorMessage(error));
    }
  };

  return {
    login,
  };
};

export const useLogout = () => {
  const logout = async () => {
    try {
      await authService.logout();

      await mutate('/users/me', null, false);
    } catch (error: any) {
      throw new Error(formatErrorMessage(error));
    }
  };

  return {
    logout,
  };
};

export const useUser = (config?: SWRConfiguration) => {
  const { data, error, isLoading, mutate } = useSWR(
    authService.isAuthenticated() ? '/users/me' : null,
    async () => {
      if (typeof window === 'undefined') return null;
      if (!authService.isAuthenticated()) return null;
      return await userService.getCurrentUser();
    },
    {
      ...config,
      revalidateOnFocus: false,
      dedupingInterval: 10000,
      onErrorRetry: (error, key, config, revalidate, { retryCount }) => {

        if (error.status === 401 || retryCount >= 3) return;


        setTimeout(() => revalidate({ retryCount }), 5000);
      },
    }
  );

  return {
    user: data,
    isLoading,
    isError: error,
    mutate,
  };
};

export const useAuth = () => {
  const { user, isLoading } = useUser();

  return {
    isAuthenticated: !!user,
    isLoading,
    user,
  };
};
