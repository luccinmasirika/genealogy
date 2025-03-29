declare module '@decentralized-identity/ion-tools' {
  export interface PublicKeyJwk {
    kty: string;
    crv: string;
    x: string;
    y: string;
  }

  export interface KeyPair {
    publicJwk: PublicKeyJwk;
    privateJwk: {
      kty: string;
      crv: string;
      x: string;
      y: string;
      d: string;
    };
  }

  export interface DidContent {
    publicKeys: Array<{
      id: string;
      type: string;
      publicKeyJwk: PublicKeyJwk;
      purposes: string[];
    }>;
    services?: Array<{
      id: string;
      type: string;
      serviceEndpoint: string;
    }>;
  }

  export class DID {
    constructor(options: { content: DidContent });
    getURI(): Promise<string>;
    generateRequest(operation: number | any): Promise<any>;
    getAllOperations(): Promise<any[]>;
  }

  export function generateKeyPair(): Promise<KeyPair>;
  export function anchor(request: any): Promise<any>;
}
