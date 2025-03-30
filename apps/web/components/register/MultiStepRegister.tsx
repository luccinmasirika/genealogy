"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format, subYears, isBefore } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FiCalendar, FiArrowLeft, FiArrowRight, FiUser, FiMail, FiMapPin, FiUsers, FiShield, FiChevronDown, FiCopy } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { useDidAuth, useCompleteProfile } from "@/lib/hooks";
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  registrationFormAtom,
  registrationErrorsAtom,
  datePickerAtom,
  clearErrorAtom,
  updateFormDataAtom,
  validateFieldAtom
} from '@/lib/atoms/registration';
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { walletAuthService } from '@/lib/services/wallet-auth.service';
import { useWalletAuth } from '@/lib/hooks/useWalletAuth';

// Define step types
const STEPS = {
  PERSONAL_INFO: 0,
  BIRTH_INFO: 1,
  FAMILY_INFO: 2,
  PRIVACY_SETTINGS: 3,
  COMPLETION: 4,
};

// DRC Regions
const DRC_REGIONS = [
  "Kinshasa",
  "North Kivu",
  "South Kivu",
  "Ituri",
  "Tshopo",
  "Bas-Uele",
  "Haut-Uele",
  "Maniema",
  "Sankuru",
  "Lomami",
  "Kasai",
  "Kasai Central",
  "Kasai Oriental",
  "Haut-Lomami",
  "Tanganyika",
  "Haut-Katanga",
  "Lualaba",
  "Kwilu",
  "Kwango",
  "Mai-Ndombe",
  "Equateur",
  "Tshuapa",
  "Mongala",
  "Nord-Ubangi",
  "Sud-Ubangi",
  "Kongo Central",
];

interface UserData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  motherName: string;
  fatherName: string;
  email: string;
  familyRole: 'parent' | 'child' | 'sibling' | 'spouse';
  privacySettings: {
    publicTree: boolean;
    shareData: boolean;
  };
}

interface FormErrors {
  [key: string]: string;
}

interface DidInfo {
  did: string;
  didProof: string;
}

interface MultiStepRegisterProps {
  walletAddress: string;
  onComplete: (userData: UserData) => Promise<DidInfo>;
}

export function MultiStepRegister({ walletAddress, onComplete }: MultiStepRegisterProps) {
  const router = useRouter();
  const { authenticateWithDid } = useDidAuth();
  const { completeProfile } = useCompleteProfile();
  const { wallet } = useWalletAtom();
  const { navigateToDashboard } = useWalletAuth();

  // Local component state
  const [currentStep, setCurrentStep] = useState(STEPS.PERSONAL_INFO);

  // Calculate default date (18 years ago)
  const defaultDate = subYears(new Date(), 18);

  // Jotai atoms for shared state
  const formData = useAtomValue(registrationFormAtom);
  const [errors, setErrors] = useAtom(registrationErrorsAtom);
  const [date, setDate] = useAtom(datePickerAtom);
  const updateFormData = useSetAtom(updateFormDataAtom);
  const clearError = useSetAtom(clearErrorAtom);
  const validateField = useSetAtom(validateFieldAtom);

  // State for place of birth dropdown
  const [placeOfBirthOpen, setPlaceOfBirthOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize date picker with default date if not already set
  useEffect(() => {
    if (!date) {
      // Always initialize with exactly 18 years ago to start at the lowest major age
      setDate(defaultDate);

      // Only update form data if there isn't already a dateOfBirth set
      if (!formData.dateOfBirth) {
        updateFormData({
          dateOfBirth: defaultDate.toISOString().split('T')[0]
        });
      }
    } else if (formData.dateOfBirth && !date) {
      try {
        const storedDate = new Date(formData.dateOfBirth);
        setDate(storedDate);
      } catch (e) {
        console.error('Error parsing stored date:', e);
      }
    }
  }, [date, setDate, formData.dateOfBirth, defaultDate, updateFormData]);

  // Function to check if a date makes someone at least 18 years old
  const isAtLeast18YearsOld = (dateToCheck: Date): boolean => {
    const eighteenYearsAgo = subYears(new Date(), 18);
    return isBefore(dateToCheck, eighteenYearsAgo) || dateToCheck.getTime() === eighteenYearsAgo.getTime();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      if (parent === 'privacySettings') {
        updateFormData({
          privacySettings: {
            ...formData.privacySettings,
            [child]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
          },
        });
      }
    } else {
      updateFormData({ [name]: value });
    }

    // Clear error when user starts typing
    if (errors[name]) {
      clearError(name);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};

    if (step === STEPS.PERSONAL_INFO) {
      if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
      if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "Please enter a valid email";
      }
      if (!formData.familyRole) newErrors.familyRole = "Family role is required";
    } else if (step === STEPS.BIRTH_INFO) {
      if (!formData.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
      if (!formData.placeOfBirth.trim()) newErrors.placeOfBirth = "Place of birth is required";
    } else if (step === STEPS.FAMILY_INFO) {
      if (!formData.motherName.trim()) newErrors.motherName = "Mother's name is required";
      if (!formData.fatherName.trim()) newErrors.fatherName = "Father's name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (validateStep(currentStep)) {
      setLoading(true);
      try {
        // Extract user data from form data
        const userData: UserData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          dateOfBirth: formData.dateOfBirth,
          placeOfBirth: formData.placeOfBirth,
          motherName: formData.motherName,
          fatherName: formData.fatherName,
          email: formData.email,
          familyRole: formData.familyRole,
          privacySettings: formData.privacySettings,
        };

        // Get DID info from onComplete callback
        const didInfo = await onComplete(userData);

        if (!didInfo || !didInfo.did || !didInfo.didProof) {
          toast.error('DID information is missing');
          return;
        }

        // Step 1: Authenticate with DID
        const authResult = await authenticateWithDid(didInfo.did, didInfo.didProof);

        if (!authResult) {
          toast.error('DID authentication failed');
          return;
        }

        // Step 2: Complete profile with user data
        await completeProfile(authResult.did, userData);

        // Step 3: Create wallet authentication session without signing again
        if (wallet) {
          try {
            // Parse the complete proof from the didProof string
            let proof;
            try {
              proof = JSON.parse(didInfo.didProof);

              // Create session with existing proof
              walletAuthService.createSessionWithExistingProof({
                address: proof.address,
                signature: proof.signature,
                timestamp: proof.timestamp,
                nonce: proof.nonce
              }, didInfo.did);

              console.log('Wallet session created successfully without re-signing');
            } catch (parseError) {
              console.error('Error parsing didProof:', parseError);
              // If parsing fails, we don't create a session but don't fail registration
            }
          } catch (sessionError) {
            console.error('Failed to create wallet session:', sessionError);
            // Don't fail the registration process, just log the error
          }
        }

        toast.success('Registration successful!');
        setCurrentStep(STEPS.COMPLETION);

        console.log('Registration successful!', authResult.did, userData);

        navigateToDashboard();

      } catch (error: any) {
        console.error('Registration error:', error);
        toast.error(error.message || 'Registration failed. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      // Only allow dates that make the user at least 18 years old
      if (isAtLeast18YearsOld(selectedDate)) {
        setDate(selectedDate);
        updateFormData({
          dateOfBirth: selectedDate.toISOString().split('T')[0]
        });

        // Clear any existing date of birth error
        if (errors.dateOfBirth) {
          clearError('dateOfBirth');
        }
      } else {
        // Show a helpful message if they select an invalid date (though this shouldn't happen due to disabled dates)
        toast.error('You must be at least 18 years old to register.');
      }
    }
  };

  // Filter regions based on search input
  const filteredRegions = searchValue
    ? DRC_REGIONS.filter(region =>
        region.toLowerCase().includes(searchValue.toLowerCase()))
    : DRC_REGIONS;

  const handleRegionSelect = (region: string) => {
    updateFormData({ placeOfBirth: region });
    setPlaceOfBirthOpen(false);

    // Clear error if any
    if (errors.placeOfBirth) {
      clearError('placeOfBirth');
    }
  };

  // Function to copy wallet address to clipboard
  const copyWalletAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
        .then(() => {
          toast.success('Wallet address copied to clipboard');
        })
        .catch(() => {
          toast.error('Failed to copy wallet address');
        });
    }
  };

  // Render steps
  const renderCurrentStep = () => {
    switch (currentStep) {
      case STEPS.PERSONAL_INFO:
        return (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white">Personal Information</h3>
              <p className="text-white/60 mt-1">
                Tell us a bit about yourself
              </p>
              <div className="h-px bg-white/10 w-full max-w-xs mx-auto mt-4"></div>
            </div>

            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label htmlFor="firstName" className="block text-sm font-medium text-white mb-1">
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUser className="h-5 w-5 text-white/40" />
                    </div>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-white/10 border ${errors.firstName ? 'border-red-500' : formData.firstName ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      placeholder="Enter your first name"
                    />
                  </div>
                  {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
                </div>

                <div className="flex-1">
                  <label htmlFor="lastName" className="block text-sm font-medium text-white mb-1">
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUser className="h-5 w-5 text-white/40" />
                    </div>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-white/10 border ${errors.lastName ? 'border-red-500' : formData.lastName ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      placeholder="Enter your last name"
                    />
                  </div>
                  {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-white/40" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 bg-white/10 border ${errors.email ? 'border-red-500' : formData.email ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    placeholder="Enter your email address"
                  />
                </div>
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
              </div>
            </div>

            <div className="flex justify-end pt-5">
              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg flex items-center
                  hover:bg-indigo-700 transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Continue
                <FiArrowRight className="ml-2" />
              </button>
            </div>
          </div>
        );

      case STEPS.BIRTH_INFO:
        return (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white">Birth Information</h3>
              <p className="text-white/60 mt-1">
                Tell us about when and where you were born
              </p>
              <div className="h-px bg-white/10 w-full max-w-xs mx-auto mt-4"></div>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-white mb-1">
                  Date of Birth <span className="text-white/60">(Must be at least 18 years old)</span>
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      id="dateOfBirth"
                      className={`w-full flex items-center px-4 py-3 bg-white/10 border ${errors.dateOfBirth ? 'border-red-500' : formData.dateOfBirth ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    >
                      <FiCalendar className="h-5 w-5 text-white/40 mr-2" />
                      <span className="flex-grow text-left">
                        {formData.dateOfBirth ? format(new Date(formData.dateOfBirth), 'PPP') : <span className="text-white/60">Select date</span>}
                      </span>
                      <FiCalendar className="h-4 w-4 opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={handleDateSelect}
                      defaultMonth={defaultDate}
                      fromYear={subYears(new Date(), 120).getFullYear()}
                      toYear={subYears(new Date(), 18).getFullYear()}
                      disabled={(date) => {
                        const today = new Date();
                        const eighteenYearsAgo = subYears(today, 18);

                        // Disable dates that would make the user under 18 or over 120 years old
                        return (
                          date > eighteenYearsAgo ||
                          date < subYears(today, 120)
                        );
                      }}
                      initialFocus
                      className="scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full"
                    />
                  </PopoverContent>
                </Popover>
                {errors.dateOfBirth && <p className="mt-1 text-sm text-red-500">{errors.dateOfBirth}</p>}
              </div>

              <div>
                <label htmlFor="placeOfBirth" className="block text-sm font-medium text-white mb-1">
                  Place of Birth <span className="text-white/60">(DRC Region)</span>
                </label>
                <Popover open={placeOfBirthOpen} onOpenChange={setPlaceOfBirthOpen}>
                  <PopoverTrigger asChild>
                    <button
                      id="placeOfBirth"
                      className={`w-full flex items-center justify-between px-4 py-3 bg-white/10 border ${errors.placeOfBirth ? 'border-red-500' : formData.placeOfBirth ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    >
                      <div className="flex items-center">
                        <FiMapPin className="h-5 w-5 text-white/40 mr-2" />
                        <span>
                          {formData.placeOfBirth || <span className="text-white/60">Select region</span>}
                        </span>
                      </div>
                      <FiChevronDown className={cn("h-4 w-4 text-white/40 transition-transform", placeOfBirthOpen && "rotate-180")} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 border-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 shadow-2xl border border-white/20 overflow-hidden rounded-xl backdrop-blur-md" side="bottom" align="start" alignOffset={0} sideOffset={8}>
                    <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-white/5 scrollbar-thumb-rounded-full">
                      <div className="p-3 border-b border-white/10">
                        <div className="relative">
                          <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-white/40" />
                          <input
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            placeholder="Search region..."
                            className="w-full py-2.5 pl-10 pr-4 text-white bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm placeholder:text-white/40"
                          />
                        </div>
                      </div>

                      <div className="p-2">
                        {filteredRegions.length === 0 ? (
                          <div className="py-6 text-center text-white/60">No region found</div>
                        ) : (
                          <div className="divide-y divide-white/5">
                            {filteredRegions.map((region) => (
                              <button
                                key={region}
                                onClick={() => handleRegionSelect(region)}
                                className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 transition-colors flex items-center"
                              >
                                <FiMapPin className="h-4 w-4 text-white/40 mr-2 flex-shrink-0" />
                                <span>{region}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                {errors.placeOfBirth && <p className="mt-1 text-sm text-red-500">{errors.placeOfBirth}</p>}
              </div>
            </div>

            <div className="flex justify-between pt-5">
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center"
              >
                <FiArrowLeft className="mr-2" />
                Back
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg flex items-center
                  hover:bg-indigo-700 transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Continue
                <FiArrowRight className="ml-2" />
              </button>
            </div>
          </div>
        );

      case STEPS.FAMILY_INFO:
        return (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white">Family Information</h3>
              <p className="text-white/60 mt-1">
                Tell us about your family
              </p>
              <div className="h-px bg-white/10 w-full max-w-xs mx-auto mt-4"></div>
            </div>

            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label htmlFor="motherName" className="block text-sm font-medium text-white mb-1">
                    Mother's Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUsers className="h-5 w-5 text-white/40" />
                    </div>
                    <input
                      type="text"
                      id="motherName"
                      name="motherName"
                      value={formData.motherName}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-white/10 border ${errors.motherName ? 'border-red-500' : formData.motherName ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      placeholder="Enter your mother's name"
                    />
                  </div>
                  {errors.motherName && <p className="mt-1 text-sm text-red-500">{errors.motherName}</p>}
                </div>

                <div className="flex-1">
                  <label htmlFor="fatherName" className="block text-sm font-medium text-white mb-1">
                    Father's Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUsers className="h-5 w-5 text-white/40" />
                    </div>
                    <input
                      type="text"
                      id="fatherName"
                      name="fatherName"
                      value={formData.fatherName}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-white/10 border ${errors.fatherName ? 'border-red-500' : formData.fatherName ? 'border-indigo-400/50' : 'border-white/20'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      placeholder="Enter your father's name"
                    />
                  </div>
                  {errors.fatherName && <p className="mt-1 text-sm text-red-500">{errors.fatherName}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="familyRole" className="block text-sm font-medium text-white mb-1">
                  Family Role
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUsers className="h-5 w-5 text-white/40" />
                  </div>
                  <select
                    id="familyRole"
                    name="familyRole"
                    value={formData.familyRole}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-indigo-400/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none`}
                  >
                    <option value="parent">Parent</option>
                    <option value="child">Child</option>
                    <option value="sibling">Sibling</option>
                    <option value="spouse">Spouse</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-white/40" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-5">
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center"
              >
                <FiArrowLeft className="mr-2" />
                Back
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg flex items-center
                  hover:bg-indigo-700 transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Continue
                <FiArrowRight className="ml-2" />
              </button>
            </div>
          </div>
        );

      case STEPS.PRIVACY_SETTINGS:
        return (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white">Privacy Settings</h3>
              <p className="text-white/60 mt-1">
                Control how your genealogy data is shared
              </p>
              <div className="h-px bg-white/10 w-full max-w-xs mx-auto mt-4"></div>
            </div>

            <div className="space-y-4">
              <div className={`bg-white/5 backdrop-blur p-4 rounded-xl border ${formData.privacySettings.publicTree ? 'border-indigo-400/50' : 'border-white/10'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <FiShield className="h-6 w-6 text-white/40 mt-0.5" />
                    <div>
                      <h4 className="text-md font-medium text-white flex items-center">
                        Public Family Tree
                      </h4>
                      <p className="text-sm text-white/60 mt-1">
                        Allow others to view your family tree
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="privacySettings.publicTree"
                      checked={formData.privacySettings.publicTree}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>

              <div className={`bg-white/5 backdrop-blur p-4 rounded-xl border ${formData.privacySettings.shareData ? 'border-indigo-400/50' : 'border-white/10'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <FiShield className="h-6 w-6 text-white/40 mt-0.5" />
                    <div>
                      <h4 className="text-md font-medium text-white flex items-center">
                        Data Contribution
                      </h4>
                      <p className="text-sm text-white/60 mt-1">
                        Share anonymized data to improve genealogy research
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="privacySettings.shareData"
                      checked={formData.privacySettings.shareData}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-white/40 text-center">
              You can change these settings at any time from your profile
            </div>

            <div className="flex justify-between pt-5">
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center"
              >
                <FiArrowLeft className="mr-2" />
                Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg
                  hover:bg-indigo-700 transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Complete Registration
              </button>
            </div>
          </div>
        );

      case STEPS.COMPLETION:
        return (
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg className="h-10 w-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Registration Complete!</h3>
              <p className="text-white/60">
                Welcome to Genealogy App, {formData.firstName}!
              </p>
              <p className="text-white/60 mt-2">
                Your account has been created and your wallet is connected.
              </p>
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="px-8 py-3 bg-indigo-600 text-white rounded-lg
                hover:bg-indigo-700 transition-all duration-300 mx-auto
                focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Go to Dashboard
            </button>
          </div>
        );
    }
  };

  // Progress indicator
  const renderProgressBar = () => {
    const steps = Object.keys(STEPS).length - 1; // Exclude COMPLETION
    const currentStepIndex = currentStep + 1;

    return (
      <div className="w-full h-2 bg-indigo-100/20 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-indigo-500"
          style={{ width: `${(currentStepIndex / steps) * 100}%` }}
        />
      </div>
    );
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {currentStep !== STEPS.COMPLETION && renderProgressBar()}
      <motion.div
        key={`step-${currentStep}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {renderCurrentStep()}
      </motion.div>

      <style jsx global>{`
        /* Custom scrollbar styles */
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }

        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.6);
          border-radius: 10px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.8);
        }

        .scrollbar-thumb-rounded-full::-webkit-scrollbar-thumb {
          border-radius: 9999px;
        }

        .scrollbar-track-white\/5::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }

        .scrollbar-thumb-indigo-500::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.6);
        }
      `}</style>

      {/* Connected wallet indicator */}
      {walletAddress && currentStep !== STEPS.COMPLETION && (
        <div className="mt-5 flex items-center justify-center">
          <button
            onClick={copyWalletAddress}
            className="flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors group"
          >
            <div className="h-2 w-2 bg-green-400 rounded-full"></div>
            <p className="text-xs text-white/70 flex items-center">
              <span>Wallet Connected: {walletAddress.slice(0, 8)}...{walletAddress.slice(-6)}</span>
              <FiCopy className="ml-2 h-3 w-3 text-white/40 group-hover:text-white/70 transition-colors" />
            </p>
          </button>
        </div>
      )}
    </div>
  );
}