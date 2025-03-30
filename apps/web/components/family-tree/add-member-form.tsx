"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiUser, FiMapPin, FiCalendar } from "react-icons/fi";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { createFamilyMember } from '@/lib/utils/family-relations';
import { useNFT } from '@/lib/hooks/useNFT';
import { toast } from "react-hot-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { familyService } from '@/lib/services/family.service';

export type Relationship = "parent" | "child" | "spouse" | "sibling";

export type FamilyMember = {
  id?: string;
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
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
};

export function AddMemberForm({ onSubmit, onCancel, open, onOpenChange, userId }: AddMemberFormProps) {
  const { connected, address, wallet } = useWalletAtom();
  const { createNFT } = useNFT();
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!connected || !wallet || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!userId) {
      toast.error('User ID is required. Please try again.');
      return;
    }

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

    setIsSubmitting(true);
    try {
      // Get the admin's DID from localStorage
      const adminDid = localStorage.getItem('user_did');
      if (!adminDid) {
        toast.error('Admin DID not found. Please try again.');
        return;
      }

      // Generate a unique DID for the new member
      const did = `did:ion:${Date.now()}-${Math.random().toString(36).substring(2)}`;

      // Create the family member on the blockchain
      const txHash = await createFamilyMember(
        wallet,
        did,
        address,
        {
          did,
          role: member.relationship,
          motherDid: undefined, // These will be updated later when relationships are established
          fatherDid: undefined,
          spouseDid: undefined,
          childrenDids: [],
          siblingsDids: [],
          familyRole: member.relationship
        },
        false // Not an admin NFT
      );

      // Create the new user in the database using the family service
      if (!member.birthDate) {
        throw new Error('Birth date is required');
      }

      await familyService.addFamilyMember({
        did,
        role: member.relationship,
        firstName: member.firstName,
        lastName: member.lastName,
        dateOfBirth: member.birthDate.toISOString(),
        placeOfBirth: member.birthPlace,
        gender: member.gender,
        relations: {
          // These will be updated later when relationships are established
          motherDid: undefined,
          fatherDid: undefined,
          spouseDid: undefined,
          childrenDids: [],
          siblingsDids: [],
          familyRole: member.relationship,
          did,
          role: member.relationship,
          isAdmin: false
        }
      });

      // create NFT for the new member to the database
      await createNFT(did, {
        policyId: did,
        assetName: did,
        txHash: txHash,
        isAdmin: false
      });

      onSubmit(member);
      onOpenChange(false);
      toast.success('Family member added successfully');
    } catch (error) {
      console.error('Error adding family member:', error);
      toast.error('Failed to add family member. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMember(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleDateChange = (date: Date | undefined, field: 'birthDate' | 'deathDate') => {
    setMember(prev => ({ ...prev, [field]: date }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const renderDatePicker = (date: Date | undefined, setDate: (date: Date | undefined) => void, label: string, required?: boolean, error?: string) => (
    <div className="relative">
      <label className="block text-sm font-medium text-white/80 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <Popover>
        <PopoverTrigger asChild>
          <button
            className={`w-full flex items-center px-4 py-3 bg-white/10 border ${error ? 'border-red-500' : date ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
          >
            <FiCalendar className="h-5 w-5 text-white/40 mr-2" />
            <span className="flex-grow text-left">
              {date ? format(date, 'PPP', { locale: fr }) : <span className="text-white/60">Select date</span>}
            </span>
            <FiCalendar className="h-4 w-4 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            initialFocus
            locale={fr}
            className="scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full"
            />
        </PopoverContent>
      </Popover>
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-6 left-0 text-sm text-red-400"
        >
          {error}
        </motion.span>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 border-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 text-white rounded-xl shadow-2xl border border-white/20 overflow-hidden relative">
        <DialogHeader className="px-6 py-4 border-b border-white/20">
          <div className="flex items-center justify-center w-full">
            <DialogTitle className="text-2xl font-bold text-white">Add Family Member</DialogTitle>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="p-6 space-y-8 max-h-[70vh] overflow-y-auto">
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
            {renderDatePicker(
              member.birthDate,
              (date) => handleDateChange(date, 'birthDate'),
              "Birth Date",
              true,
              errors.birthDate
            )}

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
            {renderDatePicker(
              member.deathDate,
              (date) => handleDateChange(date, 'deathDate'),
              "Death Date (Optional)"
            )}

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

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-4">
            <DialogClose asChild>
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-white/80 hover:text-white hover:bg-white/10
                  rounded-lg transition-all duration-300"
              >
                Cancel
              </button>
            </DialogClose>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
                hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white shadow-lg
                transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave className="w-5 h-5 mr-2" />
              {isSubmitting ? 'Adding Member...' : 'Add Member'}
            </motion.button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
