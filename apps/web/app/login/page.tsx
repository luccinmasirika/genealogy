'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useWallet } from '@meshsdk/react';
import { type BrowserWallet } from '@meshsdk/core';
import { ConnectWallet } from '@/components/wallet/connect-wallet';
import { walletAuthService } from '@/services/did-auth';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Logo } from "@/components/ui/logo";
import { generateKeyPair, DID } from '@decentralized-identity/ion-tools';

export default function LoginPage() {
  const router = useRouter();
  const { wallet, connected } = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [did, setDid] = useState('');

  useEffect(() => {
    const generateDID = async () => {
      try {
        // Generate key pair
        const authnKeys = await generateKeyPair();
        
        // Create new DID instance
        const newDid = new DID({
          content: {
            publicKeys: [
              {
                id: 'key-1',
                type: 'EcdsaSecp256k1VerificationKey2019',
                publicKeyJwk: authnKeys.publicJwk,
                purposes: ['authentication']
              }
            ]
          }
        });

        // Get the DID URI
        const didUri = await newDid.getURI();
        console.log('Generated DID:', didUri);
        
        // Set the DID in the form
        setDid(didUri);
      } catch (error) {
        console.error('Error generating DID:', error);
      }
    };
    generateDID();
  }, []);

  // Check if user is already logged in
  useEffect(() => {
    const checkSession = async () => {
      const isValid = await walletAuthService.verifySession();
      if (isValid) {
        router.replace('/dashboard');
      }
    };
    checkSession();
  }, [router]);

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      
      if (!connected || !wallet) {
        toast.error('Please connect your wallet');
        return;
      }

      if (!did) {
        toast.error('Please enter your DID');
        return;
      }

      // Create authenticated session
      await walletAuthService.createSession(wallet as BrowserWallet, did);
      
      // Redirect to dashboard
      router.replace('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 ">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-grid-white/[0.02]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mx-4 p-8 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <Logo className="w-16 h-16" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              Welcome
            </h2>
            <p className="mt-3 text-white/60">
              Connect your Cardano wallet and enter your DID to access your family tree
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur p-4 rounded-xl border border-white/20">
              <h3 className="text-sm font-medium text-white/80 mb-2">
                Cardano Wallet
              </h3>
              <ConnectWallet />
            </div>

            {connected && (
              <div className="bg-white/10 backdrop-blur p-4 rounded-xl border border-white/20">
                <h3 className="text-sm font-medium text-white/80 mb-2">
                  Your DID
                </h3>
                <input
                  type="text"
                  value={did}
                  onChange={(e) => setDid(e.target.value)}
                  placeholder="Enter your DID"
                  className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50
                    focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                />
              </div>
            )}
            
            {connected && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  onClick={handleLogin}
                  disabled={isLoading || !did}
                  className={`w-full flex items-center justify-center py-3 px-4 rounded-xl 
                    ${isLoading ? 'bg-white/10 text-white' : 'bg-white text-indigo-900 shadow-lg'}
                    hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]`}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Connecting...
                    </>
                  ) : (
                    'Connect'
                  )}
                </button>
              </motion.div>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-white/60">
                First time here?{' '}
                <a href="/register" className="font-medium text-white hover:text-white/80">
                  Create an account
                </a>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
