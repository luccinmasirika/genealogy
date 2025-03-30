import { motion } from "framer-motion";
import { FiPlus, FiDownload, FiShare2 } from "react-icons/fi";
import { toast } from "react-hot-toast";

interface HeaderProps {
  isAdminNFTCreated: boolean;
  onAddMember: () => void;
}

export function Header({ isAdminNFTCreated, onAddMember }: HeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-white">Family Tree</h1>
        <p className="text-white/60 mt-1">Visualize and manage your family connections</p>
      </div>

      <div className="flex space-x-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
            text-white hover:bg-white/20 transition-all duration-300"
        >
          <FiDownload className="w-5 h-5 mr-2" />
          Export
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
            text-white hover:bg-white/20 transition-all duration-300"
        >
          <FiShare2 className="w-5 h-5 mr-2" />
          Share
        </motion.button>

        <motion.button
          onClick={() => {
            if (!isAdminNFTCreated) {
              toast.error('Please create your administrator profile before adding members.');
              return;
            }
            onAddMember();
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
            hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white transition-all duration-300"
        >
          <FiPlus className="w-5 h-5 mr-2" />
          Add Member
        </motion.button>
      </div>
    </div>
  );
}