import { StoredWallet, WalletsData } from '@/types';
import { STORAGE_KEYS, DEFAULT_NETWORK, type NetworkType } from '@/constants';

// Get all wallets data
export async function getWalletsData(): Promise<WalletsData> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([STORAGE_KEYS.WALLET], (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        const data = result[STORAGE_KEYS.WALLET];

        // Handle backward compatibility - if old single wallet format exists
        if (data && !Array.isArray(data.wallets) && data.address) {
          const oldWallet: StoredWallet = {
            id: 'wallet-1',
            name: 'Wallet 1',
            ...data,
          };
          const newData: WalletsData = {
            wallets: [oldWallet],
            activeWalletId: oldWallet.id,
          };
          resolve(newData);
        } else {
          resolve(data || { wallets: [], activeWalletId: null });
        }
      }
    });
  });
}

// Save all wallets data
export async function saveWalletsData(data: WalletsData): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [STORAGE_KEYS.WALLET]: data }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

// Add a new wallet
export async function addWallet(wallet: StoredWallet): Promise<void> {
  const data = await getWalletsData();
  data.wallets.push(wallet);
  if (!data.activeWalletId) {
    data.activeWalletId = wallet.id;
  }
  await saveWalletsData(data);
}

// Get active wallet
export async function getActiveWallet(): Promise<StoredWallet | null> {
  const data = await getWalletsData();
  if (!data.activeWalletId) return null;
  return data.wallets.find(w => w.id === data.activeWalletId) || null;
}

// Set active wallet
export async function setActiveWallet(walletId: string): Promise<void> {
  const data = await getWalletsData();
  const wallet = data.wallets.find(w => w.id === walletId);
  if (wallet) {
    data.activeWalletId = walletId;
    await saveWalletsData(data);
  }
}

// Delete a wallet
export async function deleteWallet(walletId: string): Promise<void> {
  const data = await getWalletsData();
  data.wallets = data.wallets.filter(w => w.id !== walletId);

  // If we deleted the active wallet, set a new active wallet
  if (data.activeWalletId === walletId) {
    data.activeWalletId = data.wallets.length > 0 ? data.wallets[0].id : null;
  }

  await saveWalletsData(data);
}

// Update wallet name
export async function updateWalletName(walletId: string, name: string): Promise<void> {
  const data = await getWalletsData();
  const wallet = data.wallets.find(w => w.id === walletId);
  if (wallet) {
    wallet.name = name;
    await saveWalletsData(data);
  }
}

// Legacy functions for backward compatibility
export async function saveWallet(wallet: StoredWallet): Promise<void> {
  await addWallet(wallet);
}

export async function getWallet(): Promise<StoredWallet | null> {
  return await getActiveWallet();
}

export async function clearWallet(): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.remove([STORAGE_KEYS.WALLET], () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

export async function hasWallet(): Promise<boolean> {
  const data = await getWalletsData();
  return data.wallets.length > 0;
}

// Network storage functions
export async function getSelectedNetwork(): Promise<NetworkType> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([STORAGE_KEYS.NETWORK], (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result[STORAGE_KEYS.NETWORK] || DEFAULT_NETWORK);
      }
    });
  });
}

export async function setSelectedNetwork(network: NetworkType): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [STORAGE_KEYS.NETWORK]: network }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}
