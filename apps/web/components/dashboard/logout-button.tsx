"use client";

import { FiLogOut } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useWalletAuth } from "@/lib/hooks/useWalletAuth";
import toast from "react-hot-toast";

export function LogoutButton() {
  const router = useRouter();
  const { logout } = useWalletAuth();


  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleLogout}
      className="flex items-center w-full px-4 py-3 text-white/80 hover:text-white
        hover:bg-white/10 rounded-lg transition-all duration-300"
    >
      <FiLogOut className="w-5 h-5" />
      <span className="ml-2">Logout</span>
    </motion.button>
  );
}
