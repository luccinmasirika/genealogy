"use client";

import { useAuthContext } from '@/contexts/AuthContext';
import { useUser } from '@/lib/hooks';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Logo } from '@/components/ui/logo';

export default function DashboardPage() {
  const { isAuthenticated, isLoading, user, logout } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900">
        <div className="text-white text-center">
          <div className="animate-spin h-12 w-12 border-4 border-white/20 border-t-white rounded-full mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900">
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Logo className="h-8 w-8" />
            <h1 className="text-xl font-bold text-white">Genealogy App</h1>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Welcome, {user?.firstName || 'User'}!</h2>
          <p className="text-white/70">
            Your family tree journey begins here. Start by exploring your ancestors or adding new family members.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
            <h3 className="text-xl font-semibold text-white mb-2">Family Tree</h3>
            <p className="text-white/70">View and manage your family tree</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
            <h3 className="text-xl font-semibold text-white mb-2">Add Relatives</h3>
            <p className="text-white/70">Add new family members to your tree</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
            <h3 className="text-xl font-semibold text-white mb-2">Profile</h3>
            <p className="text-white/70">View and update your personal information</p>
          </div>
        </div>
      </main>
    </div>
  );
}
