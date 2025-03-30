"use client";

import { useState, useEffect } from 'react';
import { useWalletAuth } from '@/lib/hooks/useWalletAuth';
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { Logo } from '@/components/ui/logo';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { isAuthenticated, isLoading, userDid, logout, protectRoute } = useWalletAuth();
  const { address, walletName } = useWalletAtom();
  const [walletSessionInfo, setWalletSessionInfo] = useState<any>(null);


  protectRoute();

  useEffect(() => {
    // Get session info from localStorage for display
    const sessionData = localStorage.getItem('wallet_session');
    if (sessionData) {
      try {
        const parsedData = JSON.parse(sessionData);
        // Remove sensitive data
        const { signature, ...rest } = parsedData;
        setWalletSessionInfo(rest);
      } catch (e) {
        console.error('Error parsing session data:', e);
      }
    }
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl border border-white/20 text-white text-center">
          <div className="animate-spin h-12 w-12 mb-4 border-4 border-t-transparent border-white rounded-full mx-auto"></div>
          <h2 className="text-xl font-medium">Verifying your authentication...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 text-white">
      <div className="container mx-auto pt-8 px-4">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <Logo className="w-10 h-10" />
            <h1 className="text-2xl font-bold">Genealogy Dashboard</h1>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
          >
            Logout
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white/5 backdrop-blur p-6 rounded-xl border border-white/10">
              <h2 className="text-xl font-semibold mb-4">Welcome to Your Genealogy Dashboard</h2>
              <p className="text-white/80 mb-4">
                This is a protected page that requires wallet authentication.
                You're seeing this because you've successfully connected your wallet and authenticated with your DID.
              </p>

              <div className="flex space-x-4 mt-6">
                <Link href="/" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
                  Home Page
                </Link>
              </div>
            </div>

            {walletSessionInfo && (
              <div className="bg-white/5 backdrop-blur p-6 rounded-xl border border-white/10">
                <h2 className="text-xl font-semibold mb-4">Authentication Session Info</h2>
                <div className="bg-black/20 p-4 rounded-lg overflow-auto max-h-60">
                  <pre className="text-sm whitespace-pre-wrap break-all text-white/80">
                    {JSON.stringify(walletSessionInfo, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur p-6 rounded-xl border border-white/10">
              <h2 className="text-xl font-semibold mb-4">Wallet Connection</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">Wallet Address</h3>
                  <div className="bg-white/10 p-3 rounded-lg overflow-x-auto">
                    <code className="text-sm break-all">{address}</code>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-2">Wallet Type</h3>
                  <div className="bg-white/10 p-3 rounded-lg">
                    <code>{walletName}</code>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-2">Your DID</h3>
                  <div className="bg-white/10 p-3 rounded-lg overflow-x-auto">
                    <code className="text-sm break-all">{userDid || 'No DID available'}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
