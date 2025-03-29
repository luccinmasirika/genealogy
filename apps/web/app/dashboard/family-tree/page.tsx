"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiPlus, FiDownload, FiShare2 } from "react-icons/fi";
import { Modal } from "@/components/ui/modal";
import { AddMemberForm } from "@/components/family-tree/add-member-form";
import type { FamilyMember } from "@/components/family-tree/add-member-form";
import Link from 'next/link';

export default function FamilyTreePage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddMember = (member: FamilyMember) => {
    console.log("Adding member:", member);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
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
            onClick={() => setIsAddModalOpen(true)}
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

      {/* Tree Visualization Placeholder */}
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 h-[600px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/60 mb-4">Family tree visualization will be implemented here</p>
          <motion.button
            onClick={() => setIsAddModalOpen(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center px-4 py-2 bg-white/10 border border-white/20 rounded-lg
              text-white hover:bg-white/20 transition-all duration-300"
          >
            <FiPlus className="w-5 h-5 mr-2" />
            Start Building
          </motion.button>
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Family Member"
        size="lg"
      >
        <AddMemberForm
          onSubmit={handleAddMember}
          onCancel={() => setIsAddModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
