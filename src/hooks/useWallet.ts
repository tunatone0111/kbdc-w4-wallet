import { useAtom } from 'jotai';
import { walletAtom, privateKeyAtom } from '@/store/wallet';
import {
  getWalletsData,
  getActiveWallet,
  setActiveWallet,
  getSelectedNetwork,
  setSelectedNetwork
} from '@/lib/storage';
import { decryptPrivateKey } from '@/lib/crypto';
import type { NetworkType } from '@/constants';

export function useWallet() {
  const [wallet, setWallet] = useAtom(walletAtom);
  const [privateKey, setPrivateKey] = useAtom(privateKeyAtom);

  const unlockWallet = async (password: string) => {
    const storedWallet = await getActiveWallet();
    if (!storedWallet) {
      throw new Error('No wallet found');
    }

    const decrypted = await decryptPrivateKey(
      storedWallet.encryptedPrivateKey,
      password,
      storedWallet.salt,
      storedWallet.iv
    );

    setPrivateKey(decrypted);
    setWallet({
      ...wallet,
      address: storedWallet.address,
      isUnlocked: true,
    });
  };

  const lockWallet = () => {
    setPrivateKey(null);
    setWallet({
      ...wallet,
      isUnlocked: false,
    });
  };

  const loadWallets = async () => {
    const data = await getWalletsData();
    const activeWallet = data.activeWalletId
      ? data.wallets.find(w => w.id === data.activeWalletId)
      : null;

    const network = await getSelectedNetwork();

    setWallet({
      activeWalletId: data.activeWalletId,
      address: activeWallet?.address || null,
      isUnlocked: false,
      wallets: data.wallets,
      network,
    });
  };

  const switchWallet = async (walletId: string) => {
    await setActiveWallet(walletId);
    setPrivateKey(null);
    await loadWallets();
  };

  const switchNetwork = async (network: NetworkType) => {
    await setSelectedNetwork(network);
    setWallet({
      ...wallet,
      network,
    });
  };

  // Backward compatibility
  const loadWallet = loadWallets;

  return {
    wallet,
    privateKey,
    unlockWallet,
    lockWallet,
    loadWallet,
    loadWallets,
    switchWallet,
    switchNetwork,
  };
}
