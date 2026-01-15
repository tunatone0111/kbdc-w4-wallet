import { useState } from 'react';
import { Plus, Check, Wallet as WalletIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useWallet } from '@/hooks/useWallet';
import { shortenAddress } from '@/lib/utils';

interface WalletSelectorProps {
  onAddWallet: () => void;
}

export function WalletSelector({ onAddWallet }: WalletSelectorProps) {
  const { wallet, switchWallet } = useWallet();
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState('');

  const handleSwitchWallet = async (walletId: string) => {
    if (walletId === wallet.activeWalletId) return;

    setSwitching(true);
    setError('');

    try {
      await switchWallet(walletId);
    } catch (err) {
      setError('Failed to switch wallet');
      console.error(err);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Select Wallet</CardTitle>
            <CardDescription>Choose which wallet to use</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onAddWallet}
            disabled={switching}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Wallet
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {wallet.wallets.map((w) => (
          <button
            key={w.id}
            onClick={() => handleSwitchWallet(w.id)}
            disabled={switching}
            className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
              w.id === wallet.activeWalletId
                ? 'bg-primary/10 border-primary'
                : 'hover:bg-muted border-border'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <WalletIcon className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <div className="font-medium">{w.name}</div>
                <div className="text-xs text-muted-foreground font-mono">
                  {shortenAddress(w.address)}
                </div>
              </div>
            </div>
            {w.id === wallet.activeWalletId && (
              <Check className="h-5 w-5 text-primary" />
            )}
          </button>
        ))}

        {wallet.wallets.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No wallets found. Create or restore a wallet to get started.
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
