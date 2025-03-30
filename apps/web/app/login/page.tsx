'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ConnectWallet } from '@/components/wallet/connect-wallet';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Logo } from "@/components/ui/logo";
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { useWalletAuth } from '@/lib/hooks/useWalletAuth';
import { BrowserWallet } from '@meshsdk/core';

export default function LoginPage() {
  const router = useRouter();
  const { wallet, connected } = useWalletAtom();
  const { login, isAuthenticated, isLoading: authLoading, userDid, navigateToDashboard } = useWalletAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Auto-login when wallet is connected
  useEffect(() => {
    const handleAutoLogin = async () => {
      if (connected && wallet && !isAuthenticated && !isLoading) {
        try {
          setIsLoading(true);

          // 1. Get the user's DID from wallet
          const retrievedDid = await getUserDidFromWallet(wallet);

          if (!retrievedDid) {
            toast.error('No DID found for this wallet');
            return;
          }

          // 2. Login with our wallet auth service and DID
          await login(retrievedDid);

          toast.success('Authentication successful');
          setLoginSuccess(true);
          // Automatically navigate to dashboard after successful login
          navigateToDashboard();
        } catch (error: any) {
          console.error('Login error:', error);
          toast.error(error.message || 'Authentication failed');
        } finally {
          setIsLoading(false);
        }
      }
    };

    handleAutoLogin();
  }, [wallet, connected, isAuthenticated, isLoading, login]);

  // Helper function to get DID from wallet
  const getUserDidFromWallet = async (wallet: BrowserWallet): Promise<string | null> => {
    try {
      // This is a placeholder - in a real app, you'd have a way to
      // retrieve the user's DID associated with their wallet
      // For example, you might store DIDs in wallet metadata
      // or have a lookup service that maps wallet addresses to DIDs

      const addresses = await wallet.getUsedAddresses();
      const walletAddress = addresses[0];

      // You might call your backend to look up the DID by wallet address
      // For demo, we'll assume the DID is in local storage
      // In a real app, you would implement a secure way to retrieve the user's DID
      const did = localStorage.getItem('userDid');

      return did || `did:ion:${walletAddress.substring(0, 16)}`;
    } catch (error) {
      console.error('Error getting DID from wallet:', error);
      return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-grid-white/[0.02]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="mx-4 p-8 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <Logo className="w-16 h-16" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              Welcome to Genealogy App
            </h2>
            <p className="mt-2 text-white/60 max-w-md mx-auto">
              Connect your Cardano wallet to access your family tree with secure DID authentication
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur p-5 rounded-xl border border-white/10">
              <div className="text-center mb-4">
                <h3 className="text-xl font-semibold text-white mb-1">
                  Cardano Wallet Connection
                </h3>
                <p className="text-sm text-white/60">
                  Click below to select and connect your Cardano wallet
                </p>
              </div>

              {isLoading || authLoading ? (
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="flex flex-col items-center justify-center py-4">
                    <svg className="animate-spin h-10 w-10 text-indigo-400 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <div className="text-center space-y-2">
                      <p className="text-lg font-medium text-white">DID Authentication</p>
                      <p className="text-sm text-white/60">Verifying your wallet credentials...</p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {!isAuthenticated ? (
                    <ConnectWallet buttonText="Select Your Wallet" />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4">
                      <div className="flex items-center justify-center h-12 w-12 rounded-full bg-green-100 text-green-500 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium text-white">Successfully Authenticated</p>
                      <p className="text-sm text-white/60 mb-4">Your wallet is now connected</p>

                      <button
                        onClick={navigateToDashboard}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
                      >
                        Go to Dashboard
                      </button>
                    </div>
                  )}
                </>
              )}

              <div className="mt-3 text-center">
                <p className="text-xs text-white/40">
                  Your credentials are verified with decentralized identity technology
                </p>
              </div>
            </div>

            {connected && (isLoading || authLoading) && (
              <div className="bg-white/5 backdrop-blur p-4 rounded-xl border border-white/10">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="animate-pulse h-4 w-4 rounded-full bg-green-400"></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white/80">
                      <span className="font-medium">Status:</span> Authenticating with DID
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center border-t border-white/10 pt-4 px-1">
              <p className="text-sm text-white/60">
                First time here?
              </p>
              <a href="/register" className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors">
                Create an account
              </a>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-white/40">
            Secured by Cardano blockchain technology • Protect your family history with DID
          </p>
        </div>
      </motion.div>
    </div>
  );
}
