import { type BrowserWallet, type DataSignature } from '@meshsdk/core';
import { createDidProof } from '../utils/did-generator';

interface AuthSession {
  address: string;
  signature: DataSignature;
  timestamp: number;
  nonce: string;
  did?: string;
}

interface DidProof {
  address: string;
  signature: DataSignature;
  timestamp: number;
  nonce: string;
}

const SESSION_KEY = 'wallet_session';
const DID_KEY = 'user_did';

export const walletAuthService = {
  async createSession(wallet: BrowserWallet, did: string): Promise<AuthSession> {
    try {
      const proof = await createDidProof(wallet, did);

      const session: AuthSession = {
        address: proof.address,
        signature: proof.signature,
        timestamp: proof.timestamp,
        nonce: proof.nonce,
        did
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      if (did) {
        localStorage.setItem(DID_KEY, did);
      }

      return session;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  },

  createSessionWithExistingProof(proof: DidProof, did: string): AuthSession {
    try {
      const session: AuthSession = {
        address: proof.address,
        signature: proof.signature,
        timestamp: proof.timestamp,
        nonce: proof.nonce,
        did
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      if (did) {
        localStorage.setItem(DID_KEY, did);
      }

      return session;
    } catch (error) {
      console.error('Error creating session with existing proof:', error);
      throw error;
    }
  },

  async verifySession(): Promise<boolean> {
    try {
      const sessionData = localStorage.getItem(SESSION_KEY);
      if (!sessionData) return false;

      const session: AuthSession = JSON.parse(sessionData);

      const did = localStorage.getItem(DID_KEY);
      if (!did) return false;

      const now = Date.now();
      if (now - session.timestamp > 24 * 60 * 60 * 1000) {
        this.clearSession();
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error verifying session:', error);
      return false;
    }
  },

  getDID(): string | null {
    return localStorage.getItem(DID_KEY);
  },

  clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(DID_KEY);
  }
};