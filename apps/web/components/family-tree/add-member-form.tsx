"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiUser, FiMapPin } from "react-icons/fi";
import { DatePicker } from "@/components/family-tree/date-picker";

export type Relationship = "parent" | "child" | "spouse" | "sibling";

export type FamilyMember = {
  firstName: string;
  lastName: string;
  birthDate: Date | undefined;
  birthPlace: string;
  deathDate?: Date;
  deathPlace?: string;
  relationship: Relationship;
  gender: "male" | "female" | "other";
  notes: string;
};

type AddMemberFormProps = {
  onSubmit: (member: FamilyMember) => void;
  onCancel: () => void;
};

export function AddMemberForm({ onSubmit, onCancel }: AddMemberFormProps) {
  const [member, setMember] = useState<FamilyMember>({
    firstName: "",
    lastName: "",
    birthDate: undefined,
    birthPlace: "",
    relationship: "child",
    gender: "other",
    notes: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FamilyMember, string>>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: Partial<Record<keyof FamilyMember, string>> = {};
    
    if (!member.firstName) newErrors.firstName = "First name is required";
    if (!member.lastName) newErrors.lastName = "Last name is required";
    if (!member.birthDate) newErrors.birthDate = "Birth date is required";
    if (!member.birthPlace) newErrors.birthPlace = "Birth place is required";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(member);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMember(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="grid grid-cols-2 gap-6">
        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1 ">
            First Name <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="firstName"
              value={member.firstName}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="John"
            />
          </div>
          {errors.firstName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.firstName}
            </motion.span>
          )}
        </div>

        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Last Name <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="lastName"
              value={member.lastName}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="Doe"
            />
          </div>
          {errors.lastName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.lastName}
            </motion.span>
          )}
        </div>
      </div>

      {/* Birth Information */}
      <div className="grid grid-cols-2 gap-6">
        <DatePicker
          date={member.birthDate}
          setDate={(date) => {
            setMember(prev => ({ ...prev, birthDate: date }));
            setErrors(prev => ({ ...prev, birthDate: "" }));
          }}
          label="Birth Date"
          required
          error={errors.birthDate}
        />

        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Birth Place <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiMapPin className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="birthPlace"
              value={member.birthPlace}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="City, Country"
            />
          </div>
          {errors.birthPlace && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.birthPlace}
            </motion.span>
          )}
        </div>
      </div>

      {/* Death Information */}
      <div className="grid grid-cols-2 gap-6">
        <DatePicker
          date={member.deathDate}
          setDate={(date) => setMember(prev => ({ ...prev, deathDate: date }))}
          label="Death Date (Optional)"
        />

        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Death Place (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiMapPin className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="deathPlace"
              value={member.deathPlace || ""}
              onChange={handleChange}
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="City, Country"
            />
          </div>
        </div>
      </div>

      {/* Relationship and Gender */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-white/80 mb-1">
            Relationship <span className="text-red-400">*</span>
          </label>
          <select
            name="relationship"
            value={member.relationship}
            onChange={handleChange}
            required
            className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
              text-white focus:outline-none focus:ring-2 focus:ring-white/50
              focus:border-transparent hover:bg-white/20 transition-all duration-300"
          >
            <option value="parent" className="bg-gray-900">Parent</option>
            <option value="child" className="bg-gray-900">Child</option>
            <option value="spouse" className="bg-gray-900">Spouse</option>
            <option value="sibling" className="bg-gray-900">Sibling</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-1">
            Gender <span className="text-red-400">*</span>
          </label>
          <select
            name="gender"
            value={member.gender}
            onChange={handleChange}
            required
            className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
              text-white focus:outline-none focus:ring-2 focus:ring-white/50
              focus:border-transparent hover:bg-white/20 transition-all duration-300"
          >
            <option value="male" className="bg-gray-900">Male</option>
            <option value="female" className="bg-gray-900">Female</option>
            <option value="other" className="bg-gray-900">Other</option>
          </select>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-white/80 mb-1">
          Notes
        </label>
        <textarea
          name="notes"
          value={member.notes}
          onChange={handleChange}
          rows={4}
          className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
            text-white placeholder-white/60 focus:outline-none focus:ring-2
            focus:ring-white/50 focus:border-transparent hover:bg-white/20
            transition-all duration-300"
          placeholder="Add any additional information..."
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-white/80 hover:text-white hover:bg-white/10
            rounded-lg transition-all duration-300"
        >
          Cancel
        </button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
            hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white shadow-lg
            transition-all duration-300"
        >
          <FiSave className="w-5 h-5 mr-2" />
          Add Member
        </motion.button>
      </div>
    </form>
  );
}
