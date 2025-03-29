import { type BrowserWallet, type DataSignature } from '@meshsdk/core';

interface AuthSession {
  address: string;
  signature: DataSignature;
  timestamp: number;
  nonce: string;
  did?: string;
}

class WalletAuthService {
  private static SESSION_KEY = 'wallet_session';
  private static DID_KEY = 'user_did';
  
  async createSession(wallet: BrowserWallet, did?: string): Promise<AuthSession> {
    try {
      // 1. Create random nonce
      const nonce = crypto.randomUUID();
      const timestamp = Date.now();
      
      // 2. Get wallet address
      const [address] = await wallet.getUsedAddresses();
      console.log('Address:', address);
      // 3. Message to sign
      const message = `Login to Genealogy App\nAddress: ${address}\nDID: ${did || 'none'}\nNonce: ${nonce}\nTimestamp: ${timestamp}`;
      
      // 4. Sign message with wallet
      const signature = await wallet.signData(address, Buffer.from(message).toString('hex'));
      
      // 5. Create session
      const session: AuthSession = {
        address,
        signature,
        timestamp,
        nonce,
        did
      };
      
      // 6. Save session and DID
      localStorage.setItem(WalletAuthService.SESSION_KEY, JSON.stringify(session));
      if (did) {
        localStorage.setItem(WalletAuthService.DID_KEY, did);
      }
      
      return session;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  async verifySession(): Promise<boolean> {
    try {
      // 1. Get session
      const sessionData = localStorage.getItem(WalletAuthService.SESSION_KEY);
      if (!sessionData) return false;
      
      // 2. Parse session
      const session: AuthSession = JSON.parse(sessionData);
      
      // 3. Check if DID exists for protected routes
      const did = localStorage.getItem(WalletAuthService.DID_KEY);
      if (!did) return false;
      
      // 4. Verify timestamp (24h expiration)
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
  }

  getDID(): string | null {
    return localStorage.getItem(WalletAuthService.DID_KEY);
  }

  clearSession(): void {
    localStorage.removeItem(WalletAuthService.SESSION_KEY);
    localStorage.removeItem(WalletAuthService.DID_KEY);
  }
}

export const walletAuthService = new WalletAuthService();
