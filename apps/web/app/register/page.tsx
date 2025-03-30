'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiCalendar, FiMap, FiUsers, FiArrowRight, FiArrowLeft, FiEyeOff, FiEye, FiKey } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { ConnectWallet } from "@/components/wallet/connect-wallet";
import Image from 'next/image';
import Link from 'next/link';
import { FiUserPlus } from 'react-icons/fi';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Logo } from "@/components/ui/logo";
import { toast } from "react-hot-toast";
import { generateNewDid, createDidProof, createNFT } from '@/lib/utils/did-generator';
import { MultiStepRegister } from "@/components/register/MultiStepRegister";
import { useWalletAtom } from '@/lib/hooks/useWalletAtom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  registrationFormAtom,
  registrationStepAtom,
  registrationErrorsAtom,
  registrationLoadingAtom,
  datePickerAtom,
  showDiagnosticsAtom,
  updateWalletAddressAtom,
  updateFormDataAtom,
  RegistrationStep
} from '@/lib/atoms/registration';

interface UserDataFromForm {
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

interface DidInfo {
  did: string;
  didProof: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { connected, address, wallet } = useWalletAtom();

  // Use Jotai atoms instead of local state
  const [currentStep, setCurrentStep] = useAtom(registrationStepAtom);
  const [formData, setFormData] = useAtom(registrationFormAtom);
  const [loading, setLoading] = useAtom(registrationLoadingAtom);
  const [showDiagnostics, setShowDiagnostics] = useAtom(showDiagnosticsAtom);
  const [errors, setErrors] = useAtom(registrationErrorsAtom);
  const updateWalletAddress = useSetAtom(updateWalletAddressAtom);
  const updateFormData = useSetAtom(updateFormDataAtom);

  const handleWalletConnect = (address: string) => {
    updateWalletAddress(address);
  };

  const handleRegistrationComplete = async (userData: UserDataFromForm): Promise<DidInfo> => {
    setLoading(true);
    try {
      // Update form data with user input
      updateFormData(userData);

      let did = formData.did;
      let didType = formData.didType;

      if (!did) {
        const didData = await generateNewDid();
        did = didData.did;
        didType = didData.didType;

        updateFormData({
          did: didData.did,
          didType: didData.didType
        });
      }

      let didProof = formData.didProof;

      if (!didProof && connected && wallet) {
        try {
          // Verify the wallet has the right methods before proceeding
          if (typeof wallet.getUsedAddresses !== 'function' || typeof wallet.signData !== 'function') {
            toast.error('Wallet is not fully initialized. Please try reconnecting your wallet.');
            throw new Error('Wallet methods not available');
          }

          const proof = await createDidProof(wallet, did);


          // Store the complete proof with all metadata
          const proofString = JSON.stringify(proof);

          updateFormData({
            didProof: proofString
          });


          

          // Update the didProof for the return value
          didProof = proofString;
        } catch (proofError) {
          console.error('DID proof generation error:', proofError);
          toast.error('Failed to generate DID proof. Please ensure your wallet is properly connected.');
          throw new Error('Could not generate DID proof: ' + (proofError instanceof Error ? proofError.message : 'Unknown error'));
        }
      } else if (!connected || !wallet) {
        toast.error('Wallet not connected. Please connect your wallet before proceeding.');
        throw new Error('Wallet not connected');
      }

      // Ensure didProof is never undefined
      if (!didProof) {
        didProof = ""; // Default empty string if proof couldn't be generated
        console.warn("DID proof is missing. Returning empty proof.");
        toast("Could not generate cryptographic proof. Some features may be limited.", {
          icon: '⚠️'
        });
      }
      const nftResponse = await createNFT(
        wallet,
        did,
        address,
        formData.familyRole,
        formData.motherName,
        formData.fatherName
      );
      console.log('NFT response:', nftResponse);

      return {
        did,
        didProof,
      };
    } catch (error) {
      console.error('DID generation failed:', error);
      toast.error('Failed to generate DID information');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case RegistrationStep.CONNECT_WALLET:
        return (
          <div>
            <ConnectWallet onConnect={handleWalletConnect} buttonText="Connect Wallet to Register" />

            {connected && address && (
              <div className="mt-4 bg-white/5 backdrop-blur p-3 rounded-xl border border-white/10">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-green-400"></div>
                  <p className="text-sm text-white/80">
                    <span className="font-medium">Wallet Connected: </span>
                    {address.slice(0, 8)}...{address.slice(-6)}
                  </p>
                </div>
              </div>
            )}

            {connected && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowDiagnostics(!showDiagnostics)}
                  className="text-sm text-indigo-300 hover:text-indigo-200 underline"
                >
                  {showDiagnostics ? 'Hide' : 'Show'} Wallet Diagnostics
                </button>
              </div>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-white/60">
                Already have an account?{' '}
                <a href="/login" className="text-indigo-300 hover:text-indigo-200 font-medium">
                  Sign in here
                </a>
              </p>
            </div>
          </div>
        );

      case RegistrationStep.MULTI_STEP_REGISTER:
        return <MultiStepRegister walletAddress={address} onComplete={handleRegistrationComplete} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-grid-white/[0.02]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-2xl"
      >
        <div className="mx-4 p-8 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <Logo className="w-16 h-16" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              Create Your Account
            </h2>
            <p className="mt-2 text-white/60 max-w-md mx-auto">
              Start your genealogy journey with secure wallet authentication
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`step-${currentStep}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {renderCurrentStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-white/40">
            Secured by Cardano blockchain technology • Protect your family history with DID
          </p>
        </div>
      </motion.div>
    </div>
  );
}
