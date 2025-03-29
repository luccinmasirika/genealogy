"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiX, FiChevronDown } from "react-icons/fi";
import { BrowserWallet } from "@meshsdk/core";
import * as Select from "@radix-ui/react-select";

type WalletStatus = "disconnected" | "connecting" | "connected" | "error";

const WALLET_OPTIONS = [
  { id: "eternl", name: "Eternl", icon: "🌟" },
  { id: "nami", name: "Nami", icon: "🌊" },
  { id: "flint", name: "Flint", icon: "🔥" },
  { id: "gero", name: "Gero", icon: "⚡" },
  { id: "ccvault", name: "CCVault", icon: "💰" },
] as const;

type WalletOption = typeof WALLET_OPTIONS[number];

interface ConnectWalletProps {
  onConnect?: (address: string) => void;
  showDisconnect?: boolean;
}

export function ConnectWallet({ onConnect, showDisconnect = true }: ConnectWalletProps) {
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [selectedWallet, setSelectedWallet] = useState<WalletOption>(WALLET_OPTIONS[0]);

  const connectWallet = async () => {
    try {
      setStatus("connecting");
      setErrorMessage("");

      const wallet = await BrowserWallet.enable(selectedWallet.id);

      const address = await wallet.getUsedAddresses();
      if (address && address[0]) {
        setWalletAddress(address[0]);
        setStatus("connected");
        onConnect?.(address[0]);
      } else {
        throw new Error("No address found");
      }
    } catch (error) {
      console.error("Wallet connection error:", error);
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Failed to connect wallet");
    }
  };

  const disconnectWallet = () => {
    setWalletAddress("");
    setStatus("disconnected");
    setErrorMessage("");
    onConnect?.("");
  };

  return (
    <div className="relative">
      {status === "disconnected" && (
        <div className="flex flex-col space-y-2">
          <Select.Root value={selectedWallet.id} onValueChange={(value) => {
            const wallet = WALLET_OPTIONS.find(w => w.id === value);
            if (wallet) setSelectedWallet(wallet);
          }}>
            <Select.Trigger className="flex items-center justify-between w-full px-4 py-2 bg-white/10
              hover:bg-white/20 rounded-lg text-white transition-colors">
              <div className="flex items-center">
                <span className="mr-2">{selectedWallet.icon}</span>
                <span>{selectedWallet.name}</span>
              </div>
              <Select.Icon>
                <FiChevronDown className="w-4 h-4" />
              </Select.Icon>
            </Select.Trigger>

            <Select.Portal>
              <Select.Content className="bg-gray-900/95 backdrop-blur-sm border border-white/20 rounded-lg overflow-hidden shadow-xl">
                <Select.Viewport>
                  {WALLET_OPTIONS.map((wallet) => (
                    <Select.Item
                      key={wallet.id}
                      value={wallet.id}
                      className="flex items-center px-4 py-2 text-white hover:bg-white/10 cursor-pointer
                        data-[highlighted]:bg-white/10 outline-none"
                    >
                      <Select.ItemText>
                        <div className="flex items-center">
                          <span className="mr-2">{wallet.icon}</span>
                          <span>{wallet.name}</span>
                        </div>
                      </Select.ItemText>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={connectWallet}
            className="flex items-center justify-center w-full px-4 py-2 bg-gradient-to-r
              from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700
              rounded-lg text-white shadow-lg transition-all duration-300"
          >
            Connect {selectedWallet.name}
          </motion.button>
        </div>
      )}

      {status === "connecting" && (
        <div className="flex items-center px-4 py-2 bg-white/10 rounded-lg text-white">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          Connecting to {selectedWallet.name}...
        </div>
      )}

      {status === "connected" && (
        <div className="flex items-center space-x-4">
          <div className="flex items-center px-4 py-2 bg-white/10 rounded-lg text-white">
            <FiCheck className="w-4 h-4 text-green-400 mr-2" />
            <span className="truncate max-w-[150px]">{walletAddress}</span>
          </div>
          {showDisconnect && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={disconnectWallet}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/80 hover:text-white"
            >
              <FiX className="w-5 h-5" />
            </motion.button>
          )}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-start space-y-2">
          <div className="flex items-center px-4 py-2 bg-red-500/10 rounded-lg text-red-400">
            <FiX className="w-4 h-4 mr-2" />
            {errorMessage || "Connection failed"}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={connectWallet}
            className="text-sm text-white/60 hover:text-white"
          >
            Try again
          </motion.button>
        </div>
      )}
    </div>
  );
}
