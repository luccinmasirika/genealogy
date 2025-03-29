'use client';

import useSWR, { SWRConfiguration } from 'swr';
import { userService } from './user-service';


export const useFamilyTrees = (config?: SWRConfiguration) => {
  const { data, error, isLoading, mutate } = useSWR(
    '/family-trees',
    async () => {
      if (typeof window === 'undefined') return null;
      return await userService.getFamilyTrees();
    },
    {
      ...config,
      revalidateOnFocus: false,
      dedupingInterval: 30000, 
    }
  );

  return {
    familyTrees: data,
    isLoading,
    isError: error,
    mutate,
  };
};


export const useCreateFamilyTree = () => {
  const { mutate } = useFamilyTrees();

  const createTree = async (name: string) => {
    try {
      const result = await userService.createFamilyTree({ name });
      
      await mutate();
      return result;
    } catch (error) {
      console.error('Failed to create family tree:', error);
      throw error;
    }
  };

  return {
    createTree,
  };
};