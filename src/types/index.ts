export interface StoredWallet {
  id: string;
  name: string;
  encryptedPrivateKey: string;
  salt: string;
  iv: string;
  address: string;
  createdAt: number;
}

export interface WalletsData {
  wallets: StoredWallet[];
  activeWalletId: string | null;
}

export interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  logo?: string;
}

export interface TokenBalance {
  symbol: string;
  balance: string;
  usdValue?: string;
}

export interface WalletState {
  activeWalletId: string | null;
  address: string | null;
  isUnlocked: boolean;
  wallets: StoredWallet[];
  network: 'mainnet' | 'sepolia';
}

export interface BalanceState {
  eth: string;
  tokens: TokenBalance[];
}

export interface SendTransactionParams {
  to: string;
  value: bigint;
  gasLimit?: bigint;
}

export interface TransactionStatus {
  hash?: string;
  status: 'idle' | 'pending' | 'success' | 'failed';
  error?: string;
}
