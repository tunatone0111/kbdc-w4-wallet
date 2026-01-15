import { Token } from '@/types';

export type NetworkType = 'mainnet' | 'sepolia';

export interface NetworkConfig {
  id: NetworkType;
  name: string;
  chainId: number;
  rpcUrls: string[];
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export const NETWORKS: Record<NetworkType, NetworkConfig> = {
  mainnet: {
    id: 'mainnet',
    name: 'Ethereum Mainnet',
    chainId: 1,
    rpcUrls: [
      'https://eth.llamarpc.com',
      'https://rpc.ankr.com/eth',
      'https://ethereum.publicnode.com',
    ],
    explorerUrl: 'https://etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  sepolia: {
    id: 'sepolia',
    name: 'Sepolia Testnet',
    chainId: 11155111,
    rpcUrls: [
      'https://ethereum-sepolia-rpc.publicnode.com'
    ],
    explorerUrl: 'https://sepolia.etherscan.io',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'SepoliaETH',
      decimals: 18,
    },
  },
};

export const DEFAULT_NETWORK: NetworkType = 'mainnet';

// Mainnet tokens
export const MAINNET_TOKENS: Token[] = [
  {
    symbol: 'USDT',
    name: 'Tether',
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    decimals: 6,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    decimals: 6,
  },
  {
    symbol: 'DAI',
    name: 'Dai',
    address: '0x6b175474e89094c44da98b954eedeac495271d0f',
    decimals: 18,
  },
];

// Sepolia testnet tokens (common test tokens)
export const SEPOLIA_TOKENS: Token[] = [
  // Add Sepolia test tokens here if needed
  // For now, empty as Sepolia mainly has SepoliaETH
];

export const NETWORK_TOKENS: Record<NetworkType, Token[]> = {
  mainnet: MAINNET_TOKENS,
  sepolia: SEPOLIA_TOKENS,
};

// Legacy export for backward compatibility
export const RPC_URLS = NETWORKS.mainnet.rpcUrls;
export const DEFAULT_TOKENS = MAINNET_TOKENS;

export const SCRYPT_PARAMS = {
  N: 16384,
  r: 8,
  p: 1,
  keyLength: 32,
} as const;

export const STORAGE_KEYS = {
  WALLET: 'crypto_wallet',
  NETWORK: 'selected_network',
} as const;

export const TEST_SIGN_MESSAGE =
  'Welcome to Crypto Wallet! This is a test message to verify signing functionality.';

export const ETHERSCAN_BASE_URL = 'https://etherscan.io';
