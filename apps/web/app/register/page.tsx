'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiCalendar, FiMap, FiUsers, FiArrowRight, FiArrowLeft, FiEyeOff, FiEye } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { ConnectWallet } from "@/components/wallet/connect-wallet";
import Image from 'next/image';
import Link from 'next/link';
import { FiUserPlus, FiKey } from 'react-icons/fi';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Logo } from "@/components/ui/logo";

interface FormData {
  walletAddress: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  motherName: string;
  fatherName: string;
  email: string;
  password: string;
  confirmPassword: string;
  idType: 'new' | 'existing';
  existingDID: string;
  familyRole: 'self' | 'parent' | 'child' | 'sibling' | 'spouse';
}

interface FormErrors {
  [key: string]: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    walletAddress: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    placeOfBirth: "",
    motherName: "",
    fatherName: "",
    email: "",
    password: "",
    confirmPassword: "",
    idType: 'new',
    existingDID: '',
    familyRole: 'self',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>();
  const [showPassword, setShowPassword] = useState(false);

  const handleWalletConnect = (address: string) => {
    setFormData(prev => ({ ...prev, walletAddress: address }));
    if (address) {
      // Si le wallet est connecté, on peut passer à l'étape suivante
      setCurrentStep(2);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};

    if (step === 1) {
      if (!formData.walletAddress) {
        newErrors.walletAddress = "Please connect your Cardano wallet";
      }
    } else if (step === 2) {
      if (!formData.firstName) newErrors.firstName = "First name is required";
      if (!formData.lastName) newErrors.lastName = "Last name is required";
      // if (!formData.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
      if (!formData.placeOfBirth) newErrors.placeOfBirth = "Place of birth is required";
      if (!formData.motherName) newErrors.motherName = "Mother's name is required";
      if (!formData.fatherName) newErrors.fatherName = "Father's name is required";
    } else if (step === 3) {
      if (!formData.email) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "Please enter a valid email";
      }
      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
      if (formData.idType === 'existing' && !formData.existingDID) {
        newErrors.existingDID = 'Existing DID is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(currentStep)) {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        console.log('Creating DID with data:', formData);
        router.push('/dashboard');
      } catch (error) {
        console.error('Registration failed:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Connect Your Wallet</h2>
        <p className="text-white/60">
          Connect your Cardano wallet to create your decentralized identity (DID)
        </p>
      </div>

      <div className="flex justify-center">
        <ConnectWallet onConnect={handleWalletConnect} />
      </div>

      {errors.walletAddress && (
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="block text-center text-sm text-red-400 mt-2"
        >
          {errors.walletAddress}
        </motion.span>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative group">
          <label className="block text-sm font-medium text-white/80 mb-1">
            First Name
            <span className="text-xs text-white/50 ml-1">(required)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              required
              className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                transition-all duration-300"
              placeholder="Enter your first name"
            />
          </div>
          {errors.firstName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.firstName}
            </motion.span>
          )}
        </div>

        <div className="relative group">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Last Name
            <span className="text-xs text-white/50 ml-1">(required)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              required
              className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                transition-all duration-300"
              placeholder="Enter your last name"
            />
          </div>
          {errors.lastName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.lastName}
            </motion.span>
          )}
        </div>
      </div>

      <div className="relative group">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Date of Birth
          <span className="text-xs text-white/50 ml-1">(required)</span>
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <div className="relative cursor-pointer">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiCalendar className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
              </div>
              <div className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300">
                {date ? (
                  format(date, 'PPP', { locale: fr })
                ) : (
                  <span className="text-white/50">Select a date</span>
                )}
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-white/10 backdrop-blur-lg border border-white/20">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              initialFocus
              locale={fr}
              defaultMonth={new Date("2000-03-29")}
              className="rounded-lg bg-transparent text-white"
            />
          </PopoverContent>
        </Popover>
        {errors.dateOfBirth && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {errors.dateOfBirth}
          </motion.span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative group">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Mother's Name
            <span className="text-xs text-white/50 ml-1">(required)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <input
              type="text"
              name="motherName"
              value={formData.motherName}
              onChange={handleInputChange}
              required
              className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                transition-all duration-300"
              placeholder="Enter your mother's name"
            />
          </div>
          {errors.motherName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.motherName}
            </motion.span>
          )}
        </div>

        <div className="relative group">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Father's Name
            <span className="text-xs text-white/50 ml-1">(required)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiUser className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <input
              type="text"
              name="fatherName"
              value={formData.fatherName}
              onChange={handleInputChange}
              required
              className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                transition-all duration-300"
              placeholder="Enter your father's name"
            />
          </div>
          {errors.fatherName && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.fatherName}
            </motion.span>
          )}
        </div>
      </div>

      <div className="relative group">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Place of Birth
          <span className="text-xs text-white/50 ml-1">(required)</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiMap className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
          </div>
          <select
            name="placeOfBirth"
            value={formData.placeOfBirth}
            onChange={handleInputChange}
            required
            className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white
              focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
              transition-all duration-300 appearance-none"
          >
            <option value="Goma">Goma</option>
            <option value="Kinshasa">Kinshasa</option>
            <option value="Bukavu">Bukavu</option>
            <option value="Lubumbashi">Lubumbashi</option>
            <option value="Kisangani">Kisangani</option>
          </select>
        </div>
        {errors.placeOfBirth && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {errors.placeOfBirth}
          </motion.span>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="relative group">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Email Address
          <span className="text-xs text-white/50 ml-1">(required)</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiMail className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
          </div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
              focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
              transition-all duration-300"
            placeholder="your.email@example.com"
          />
        </div>
        {errors.email && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {errors.email}
          </motion.span>
        )}
      </div>

      <div className="relative group">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Type of Identity
          <span className="text-xs text-white/50 ml-1">(required)</span>
        </label>
        <div className="flex space-x-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => {
              setFormData({ ...formData, idType: 'new' });
              setErrors({ ...errors, idType: '' });
            }}
            className={`flex-1 py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all duration-300
              ${formData.idType === 'new'
                ? 'bg-white text-indigo-900 shadow-lg'
                : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
          >
            <FiUserPlus className="h-5 w-5" />
            <span>New Identity</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => {
              setFormData({ ...formData, idType: 'existing' });
              setErrors({ ...errors, idType: '' });
            }}
            className={`flex-1 py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all duration-300
              ${formData.idType === 'existing'
                ? 'bg-white text-indigo-900 shadow-lg'
                : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
          >
            <FiKey className="h-5 w-5" />
            <span>Existing DID</span>
          </motion.button>
        </div>
      </div>

      {formData.idType === 'existing' && (
        <div className="relative group">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Existing DID
            <span className="text-xs text-white/50 ml-1">(required)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiKey className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <input
              type="text"
              name="existingDID"
              value={formData.existingDID}
              onChange={handleInputChange}
              required
              className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                transition-all duration-300"
              placeholder="Enter your existing DID"
            />
          </div>
          {errors.existingDID && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.existingDID}
            </motion.span>
          )}
        </div>
      )}

      <div className="relative group">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Family Role
          <span className="text-xs text-white/50 ml-1">(required)</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiUser className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
          </div>
          <select
            name="familyRole"
            value={formData.familyRole}
            onChange={handleInputChange}
            required
            className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white
              focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
              transition-all duration-300 appearance-none"
          >
            <option value="self">Myself</option>
            <option value="parent">Parent</option>
            <option value="child">Child</option>
            <option value="sibling">Sibling</option>
            <option value="spouse">Spouse</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
            >
              <svg className="h-5 w-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </motion.div>
          </div>
        </div>
        {errors.familyRole && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {errors.familyRole}
          </motion.span>
        )}
      </div>

      {formData.idType === 'new' && (
        <>
          <div className="relative group">
            <label className="block text-sm font-medium text-white/80 mb-1">
              Password
              <span className="text-xs text-white/50 ml-1">(required)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiLock className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="block w-full pl-10 pr-10 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                  focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                  transition-all duration-300"
                placeholder="Choose a strong password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/60 hover:text-white transition-colors duration-300"
              >
                {showPassword ? (
                  <FiEyeOff className="h-5 w-5" />
                ) : (
                  <FiEye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <motion.span
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -bottom-6 left-0 text-sm text-red-400"
              >
                {errors.password}
              </motion.span>
            )}
          </div>

          <div className="relative group">
            <label className="block text-sm font-medium text-white/80 mb-1">
              Confirm Password
              <span className="text-xs text-white/50 ml-1">(required)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiLock className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                className="block w-full pl-10 pr-10 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
                  focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent
                  transition-all duration-300"
                placeholder="Confirm your password"
              />
            </div>
            {errors.confirmPassword && (
              <motion.span
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -bottom-6 left-0 text-sm text-red-400"
              >
                {errors.confirmPassword}
              </motion.span>
            )}
          </div>
        </>
      )}
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-950 to-purple-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl space-y-8 relative"
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <Logo className="mb-4" />
          <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Create Your Account
          </h2>
          <p className="text-white/60 text-center max-w-sm">
            Start building your family tree today
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`step-${currentStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white/10 backdrop-blur-lg p-8 rounded-xl shadow-2xl border border-white/20"
          >
            {renderCurrentStep()}

            <div className="mt-8 flex items-center justify-between gap-4">
              {currentStep > 1 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleBack}
                  className="flex-1 py-3 px-4 border border-white/20 rounded-lg text-white bg-white/10
                    hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2
                    transition-all duration-300"
                >
                  Previous
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={currentStep === 3 ? handleSubmit : handleNext}
                disabled={loading}
                className="flex-1 py-3 px-4 rounded-lg text-white bg-gradient-to-r from-indigo-500 to-purple-600
                  hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-white/50
                  focus:ring-offset-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full mx-auto"
                  />
                ) : (
                  currentStep === 3 ? "Create My Account" : "Next"
                )}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="text-center">
          <Link
            href="/login"
            className="text-sm text-white/80 hover:text-white transition-colors duration-300"
          >
            Already have an account? Sign in here
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
