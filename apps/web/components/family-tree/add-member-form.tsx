"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSave, FiUser, FiMapPin, FiCalendar, FiX } from "react-icons/fi";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { useNFT } from '@/lib/hooks/useNFT';
import { toast } from "react-hot-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { familyService } from '@/lib/services/family.service';
import api from '@/lib/api';
import { generateNewDid } from "@/lib/utils/did-generator";
import { userService } from '@/lib/services/user.service';
import { useFamilyTrees } from "@/lib/user-hooks";

export type Relationship = "parent" | "child" | "spouse" | "sibling";

export type FamilyMember = {
  id?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date | undefined;
  placeOfBirth: string;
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
  const { familyTrees } = useFamilyTrees();

  const defaultBirthDate = new Date();
  defaultBirthDate.setFullYear(defaultBirthDate.getFullYear() - 30);

  const [member, setMember] = useState<FamilyMember>({
    firstName: "",
    lastName: "",
    dateOfBirth: defaultBirthDate,
    placeOfBirth: "",
    relationship: "child",
    gender: "male",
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
    if (!member.dateOfBirth) newErrors.dateOfBirth = "Birth date is required";
    if (!member.placeOfBirth) newErrors.placeOfBirth = "Birth place is required";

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
      let didResult;
      let didExists = true;
      let retryCount = 0;
      const maxRetries = 3;
      let newMemberDid;
      const randomId = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");

      // Create a DID using the ION method
      const did = `did:ion:${randomId}`;

      // Try to create a user with a unique DID, retrying up to maxRetries times
      while (didExists && retryCount < maxRetries) {
        try {
          const newMember = await familyService.addFamilyMember({
            did: did,
            role: member.relationship,
            firstName: member.firstName,
            lastName: member.lastName,
            dateOfBirth: member.dateOfBirth!.toISOString(),
            placeOfBirth: member.placeOfBirth,
            gender: member.gender,
            relations: {
              fromDid: adminDid,
              toDid: did,
              type: member.relationship
            }
          });

          // If we get here, the DID was accepted
          didExists = false;

          // Get new user's ID - first check if it was returned directly in the response
          let newUserId = (newMember as any)?.userId || null;

          // If not, query the user service to get it
          if (!newUserId) {
            const newUser = await userService.getUserByDid(did);
            if (newUser) {
              newUserId = newUser.id;
            }
          }

          // Get admin's real user ID from DID
          const adminUser = await userService.getUserByDid(adminDid);
          if (!adminUser || !newUserId) {
            console.error('Could not retrieve user IDs');
            throw new Error('Failed to get valid user IDs for relationship creation');
          }

          // Add the relationship to the family tree using actual user IDs (not DIDs)
          await api.post(`/family-trees/${familyTrees[0].id}/relationships`, {
            fromUserId: adminUser.id, // Use actual user ID, not DID
            toUserId: newUserId, // Use actual user ID, not DID
            type: member.relationship,
          });

          // Add the user to the family tree if we have the ID
          if (newUserId) {
            // Explicitly add the user to the family tree as well
            await api.post(`/family-trees/${familyTrees[0].id}/members`, {
              userId: newUserId,
              role: 'member'
            });
          } else {
            console.warn('User created but ID could not be determined. Family tree association may be incomplete.');
          }

        } catch (error: any) {
          if (error.response && error.response.status === 409) {
            // DID already exists, try again with a new DID
            console.log(`DID ${did} already exists, retrying...`);
            retryCount++;

            if (retryCount >= maxRetries) {
              throw new Error('Failed to generate a unique DID after multiple attempts');
            }
          } else {
            // Different error, rethrow it
            throw error;
          }
        }
      }

      onSubmit(member);
      onOpenChange(false);
      toast.success('Family member added successfully');
    } catch (error: any) {
      console.error('Error adding family member:', error);

      // Provide more specific error messages based on the error type
      if (error.response) {
        if (error.response.status === 409) {
          toast.error('A user with this identifier already exists. Please try again.');
        } else if (error.response.status === 400) {
          toast.error('Invalid data provided. Please check your inputs and try again.');
        } else if (error.response.status === 401 || error.response.status === 403) {
          toast.error('Not authorized. Please reconnect your wallet and try again.');
        } else {
          toast.error(`Server error: ${error.response.data?.message || 'Unknown server error'}`);
        }
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error('Failed to add family member. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMember(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleDateChange = (date: Date | undefined, field: 'dateOfBirth' | 'deathDate') => {
    console.log(`Updating ${field} with date:`, date);
    if (date) {
      setMember(prev => {
        const newState = { ...prev, [field]: date };
        console.log(`New member state for ${field}:`, newState);
        return newState;
      });
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const renderDatePicker = (date: Date | undefined, setDate: (date: Date | undefined) => void, label: string, required?: boolean, error?: string) => {
    // Use the date if it exists, otherwise use a date from 30 years ago as default display month
    const defaultMonth = date || (() => {
      const d = new Date();
      d.setFullYear(d.getFullYear() - 30);
      return d;
    })();

    return (
      <div className="relative">
        <label className="block text-sm font-medium text-white/80 mb-1">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={`w-full flex items-center px-4 py-3 bg-white/10 border ${error ? 'border-red-500' : date ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
            >
              <FiCalendar className="h-5 w-5 text-white/40 mr-2" />
              <span className="flex-grow text-left">
                {date ? format(date, 'PPP', { locale: fr }) : <span className="text-white/60">Select date</span>}
              </span>
              <FiCalendar className="h-4 w-4 opacity-50" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full">
            <Calendar
              mode="single"
              selected={date}
              defaultMonth={defaultMonth}
              onSelect={(selectedDate) => {
                console.log("Calendar selected date:", selectedDate);
                setDate(selectedDate);
              }}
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
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />

          {/* Modal */}
          <div className="relative z-50 w-full max-w-md bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 text-white rounded-xl shadow-2xl border border-white/20 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/20">
              <div className="flex items-center justify-center w-full">
                <h2 className="text-2xl font-bold text-white">Add Family Member</h2>
              </div>
              <button
                className="absolute right-3 top-3 z-50 rounded-full p-2 bg-white/20 text-white opacity-90 hover:opacity-100 hover:bg-white/30 transition-all"
                onClick={() => onOpenChange(false)}
              >
                <FiX className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            {/* Form */}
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
                  member.dateOfBirth,
                  (date) => {
                    console.log("Birth date picker selected:", date);
                    handleDateChange(date, 'dateOfBirth');
                  },
                  "Birth Date",
                  true,
                  errors.dateOfBirth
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
                      name="placeOfBirth"
                      value={member.placeOfBirth}
                      onChange={handleChange}
                      required
                      className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                        text-white placeholder-white/60 focus:outline-none focus:ring-2
                        focus:ring-white/50 focus:border-transparent hover:bg-white/20
                        transition-all duration-300"
                      placeholder="City, Country"
                    />
                  </div>
                  {errors.placeOfBirth && (
                    <motion.span
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -bottom-6 left-0 text-sm text-red-400"
                    >
                      {errors.placeOfBirth}
                    </motion.span>
                  )}
                </div>
              </div>

              {/* Death Information */}
              <div className="grid grid-cols-2 gap-6">
                {renderDatePicker(
                  member.deathDate,
                  (date) => {
                    console.log("Death date picker selected:", date);
                    handleDateChange(date, 'deathDate');
                  },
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
                <button
                  type="button"
                  onClick={() => {
                    onCancel();
                    onOpenChange(false);
                  }}
                  className="px-4 py-2 text-white/80 hover:text-white hover:bg-white/10
                    rounded-lg transition-all duration-300"
                >
                  Cancel
                </button>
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
          </div>
        </div>
      )}
    </>
  );
}
