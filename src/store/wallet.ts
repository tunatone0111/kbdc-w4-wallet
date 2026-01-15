import { atom } from 'jotai';
import { WalletState, BalanceState, TransactionStatus } from '@/types';

export const walletAtom = atom<WalletState>({
  activeWalletId: null,
  address: null,
  isUnlocked: false,
  wallets: [],
  network: 'mainnet',
});

export const balanceAtom = atom<BalanceState>({
  eth: '0',
  tokens: [],
});

export const loadingAtom = atom<boolean>(false);

export const errorAtom = atom<string | null>(null);

export const transactionStatusAtom = atom<TransactionStatus>({
  status: 'idle',
});

export const privateKeyAtom = atom<string | null>(null);
