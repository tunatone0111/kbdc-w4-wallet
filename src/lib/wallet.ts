import {
  createPublicClient,
  createWalletClient,
  http,
  parseEther,
  formatEther,
  type Address,
  type Hash,
  type Chain,
} from 'viem';
import { mainnet, sepolia } from 'viem/chains';
import { mnemonicToAccount, english, generateMnemonic } from 'viem/accounts';
import { NETWORKS, NETWORK_TOKENS, type NetworkType } from '@/constants';
import { SendTransactionParams, TokenBalance } from '@/types';

const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    type: 'function',
  },
] as const;

const CHAIN_MAP: Record<NetworkType, Chain> = {
  mainnet: mainnet,
  sepolia: sepolia,
};

export function createClient(network: NetworkType = 'mainnet') {
  const networkConfig = NETWORKS[network];
  const chain = CHAIN_MAP[network];

  return createPublicClient({
    chain,
    transport: http(networkConfig.rpcUrls[0]),
  });
}

export function generateNewMnemonic(): string {
  return generateMnemonic(english);
}

export function validateMnemonic(mnemonic: string): boolean {
  try {
    const words = mnemonic.trim().split(/\s+/);
    if (words.length !== 12) return false;

    mnemonicToAccount(mnemonic);
    return true;
  } catch {
    return false;
  }
}

export function getAccountFromMnemonic(mnemonic: string) {
  return mnemonicToAccount(mnemonic);
}

export function getAddressFromPrivateKey(privateKey: `0x${string}`): Address {
  const account = mnemonicToAccount(privateKey as any);
  return account.address;
}

export async function getEthBalance(address: Address, network: NetworkType = 'mainnet'): Promise<string> {
  const client = createClient(network);
  const balance = await client.getBalance({ address });
  return formatEther(balance);
}

export async function getTokenBalance(
  tokenAddress: Address,
  walletAddress: Address,
  decimals: number,
  network: NetworkType = 'mainnet'
): Promise<string> {
  const client = createClient(network);

  try {
    const balance = await client.readContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [walletAddress],
    }) as bigint;

    const formatted = Number(balance) / Math.pow(10, decimals);
    return formatted.toString();
  } catch (error) {
    console.error('Error fetching token balance:', error);
    return '0';
  }
}

export async function getAllTokenBalances(
  address: Address,
  network: NetworkType = 'mainnet'
): Promise<TokenBalance[]> {
  const tokens = NETWORK_TOKENS[network];

  const balances = await Promise.all(
    tokens.map(async (token) => {
      const balance = await getTokenBalance(
        token.address as Address,
        address,
        token.decimals,
        network
      );
      return {
        symbol: token.symbol,
        balance,
      };
    })
  );

  return balances;
}

export async function sendTransaction(
  privateKey: string,
  params: SendTransactionParams,
  network: NetworkType = 'mainnet'
): Promise<Hash> {
  const account = mnemonicToAccount(privateKey as any);
  const networkConfig = NETWORKS[network];
  const chain = CHAIN_MAP[network];

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(networkConfig.rpcUrls[0]),
  });

  const hash = await walletClient.sendTransaction({
    to: params.to as Address,
    value: params.value,
    gas: params.gasLimit,
  });

  return hash;
}

export async function signMessage(
  privateKey: string,
  message: string,
  network: NetworkType = 'mainnet'
): Promise<string> {
  const account = mnemonicToAccount(privateKey as any);
  const networkConfig = NETWORKS[network];
  const chain = CHAIN_MAP[network];

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(networkConfig.rpcUrls[0]),
  });

  const signature = await walletClient.signMessage({
    message,
  });

  return signature;
}

export async function estimateGas(
  from: Address,
  to: Address,
  value: bigint,
  network: NetworkType = 'mainnet'
): Promise<bigint> {
  const client = createClient(network);

  try {
    const gas = await client.estimateGas({
      account: from,
      to,
      value,
    });
    return gas;
  } catch (error) {
    return BigInt(21000);
  }
}

export async function getGasPrice(network: NetworkType = 'mainnet'): Promise<bigint> {
  const client = createClient(network);
  return await client.getGasPrice();
}

export function parseEthValue(value: string): bigint {
  return parseEther(value);
}

export function formatEthValue(value: bigint): string {
  return formatEther(value);
}
