import { motion } from "framer-motion";
import { FiKey } from "react-icons/fi";

interface EmptyStateProps {
  isCreatingNFT: boolean;
  nftLoading: boolean;
  onCreateAdmin: () => void;
}

export function EmptyState({ isCreatingNFT, nftLoading, onCreateAdmin }: EmptyStateProps) {
  return (
    <div className="text-center max-w-md mx-auto px-4">
      <div className="space-y-4">
        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
          <h3 className="text-xl font-semibold text-white mb-2">Start Your Family Tree</h3>
          <p className="text-white/60 mb-4">
            To begin building your family tree, you need to create your administrator profile.
            This will allow you to add and manage family members in your tree.
          </p>
          <motion.button
            onClick={onCreateAdmin}
            disabled={isCreatingNFT || nftLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center w-full px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
              hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white transition-all duration-300
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiKey className="w-5 h-5 mr-2" />
            {isCreatingNFT || nftLoading ? 'Creating Profile...' : 'Create Administrator Profile'}
          </motion.button>
        </div>
        <p className="text-sm text-white/40">
          This will create your unique profile that represents your role as the family tree administrator.
        </p>
      </div>
    </div>
  );
}