import { useAtom } from 'jotai';
import { balanceAtom, loadingAtom, errorAtom } from '@/store/wallet';
import { getEthBalance, getAllTokenBalances } from '@/lib/wallet';
import { type Address } from 'viem';
import type { NetworkType } from '@/constants';

export function useBalance() {
  const [balance, setBalance] = useAtom(balanceAtom);
  const [loading, setLoading] = useAtom(loadingAtom);
  const [error, setError] = useAtom(errorAtom);

  const fetchBalances = async (address: string, network: NetworkType = 'mainnet') => {
    setLoading(true);
    setError(null);

    try {
      const ethBalance = await getEthBalance(address as Address, network);
      const tokenBalances = await getAllTokenBalances(address as Address, network);

      setBalance({
        eth: ethBalance,
        tokens: tokenBalances,
      });
    } catch (err) {
      setError('Failed to fetch balances');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    balance,
    loading,
    error,
    fetchBalances,
  };
}
