"use client";

import { motion } from "framer-motion";
import { FiUser, FiLock, FiGlobe, FiBell, FiSave } from "react-icons/fi";

type SettingsField = {
  label: string;
} & (
  | {
      type: "text" | "email" | "password" | "textarea";
      placeholder: string;
    }
  | {
      type: "select";
      options: string[];
    }
  | {
      type: "checkbox";
    }
);

type SettingsSection = {
  icon: React.ElementType;
  title: string;
  description: string;
  fields: SettingsField[];
};

const settingsSections: SettingsSection[] = [
  {
    icon: FiUser,
    title: "Profile Settings",
    description: "Manage your personal information",
    fields: [
      { label: "Full Name", type: "text", placeholder: "Your full name" },
      { label: "Email", type: "email", placeholder: "your.email@example.com" },
      { label: "Bio", type: "textarea", placeholder: "Tell us about yourself" },
    ],
  },
  {
    icon: FiLock,
    title: "Security",
    description: "Update your security preferences",
    fields: [
      { label: "Current Password", type: "password", placeholder: "Enter current password" },
      { label: "New Password", type: "password", placeholder: "Enter new password" },
      { label: "Confirm Password", type: "password", placeholder: "Confirm new password" },
    ],
  },
  {
    icon: FiGlobe,
    title: "Preferences",
    description: "Customize your experience",
    fields: [
      {
        label: "Language",
        type: "select",
        options: ["English", "French", "Spanish"],
      },
      {
        label: "Time Zone",
        type: "select",
        options: ["UTC", "UTC+1", "UTC+2"],
      },
    ],
  },
  {
    icon: FiBell,
    title: "Notifications",
    description: "Manage your notification settings",
    fields: [
      { label: "Email Notifications", type: "checkbox" },
      { label: "Push Notifications", type: "checkbox" },
      { label: "Event Reminders", type: "checkbox" },
    ],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-white/60 mt-1">Manage your account preferences</p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingsSections.map((section, index) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
          >
            <div className="flex items-center space-x-4 mb-6">
              <div className="p-3 bg-white/10 rounded-lg">
                <section.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">{section.title}</h2>
                <p className="text-white/60">{section.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.label} className="relative group">
                  <label className="block text-sm font-medium text-white/80 mb-1">
                    {field.label}
                  </label>
                  {field.type === "select" ? (
                    <select
                      className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
                        text-white focus:outline-none focus:ring-2 focus:ring-white/50
                        focus:border-transparent transition-all duration-300"
                    >
                      {field.options.map((option) => (
                        <option key={option} value={option} className="bg-gray-900">
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "checkbox" ? (
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-5 h-5 bg-white/10 border border-white/20 rounded
                          checked:bg-purple-600 checked:border-purple-600 focus:outline-none
                          focus:ring-2 focus:ring-white/50 transition-all duration-300"
                      />
                      <span className="text-white/80">Enable</span>
                    </label>
                  ) : field.type === "textarea" ? (
                    <textarea
                      placeholder={field.placeholder}
                      rows={4}
                      className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
                        text-white placeholder-white/60 focus:outline-none focus:ring-2
                        focus:ring-white/50 focus:border-transparent transition-all duration-300"
                    />
                  ) : (
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
                        text-white placeholder-white/60 focus:outline-none focus:ring-2
                        focus:ring-white/50 focus:border-transparent transition-all duration-300"
                    />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Save Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="fixed bottom-8 right-8 flex items-center px-6 py-3 bg-gradient-to-r
          from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700
          rounded-lg text-white shadow-lg transition-all duration-300"
      >
        <FiSave className="w-5 h-5 mr-2" />
        Save Changes
      </motion.button>
    </div>
  );
}
