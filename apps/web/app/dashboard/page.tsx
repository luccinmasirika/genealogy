"use client";

import { motion } from "framer-motion";
import { FiUsers, FiActivity, FiCalendar, FiSearch } from "react-icons/fi";

const stats = [
  {
    icon: FiUsers,
    label: "Family Members",
    value: "24",
  },
  {
    icon: FiActivity,
    label: "Recent Updates",
    value: "12",
  },
  {
    icon: FiCalendar,
    label: "Upcoming Events",
    value: "3",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-white/60 mt-1">Welcome back, User</p>
        </div>

        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-white/60" />
          </div>
          <input
            type="text"
            placeholder="Search family members..."
            className="pl-10 pr-4 py-2 w-64 bg-white/10 border border-white/20 rounded-lg text-white
              placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50
              focus:border-transparent transition-all duration-300"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-white/60">{stat.label}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((_, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center space-x-4 p-4 bg-white/5 rounded-lg"
            >
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <div>
                <div className="text-white">New family member added</div>
                <div className="text-white/60 text-sm">2 hours ago</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20
            hover:bg-white/20 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold text-white">Add Family Member</h3>
          <p className="text-white/60 mt-1">Create a new family member profile</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20
            hover:bg-white/20 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold text-white">View Family Tree</h3>
          <p className="text-white/60 mt-1">Explore your family connections</p>
        </motion.button>
      </div>
    </div>
  );
}
