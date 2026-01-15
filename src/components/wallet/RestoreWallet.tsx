import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validateMnemonic, getAccountFromMnemonic } from '@/lib/wallet';
import { encryptPrivateKey } from '@/lib/crypto';
import { saveWallet, getWalletsData } from '@/lib/storage';

interface RestoreWalletProps {
  onWalletRestored: () => void;
}

export function RestoreWallet({ onWalletRestored }: RestoreWalletProps) {
  const [mnemonic, setMnemonic] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleRestore = async () => {
    setError('');

    const trimmedMnemonic = mnemonic.trim();

    if (!validateMnemonic(trimmedMnemonic)) {
      setError('Invalid recovery phrase. Please check and try again.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const account = getAccountFromMnemonic(trimmedMnemonic);
      const { encrypted, salt, iv } = await encryptPrivateKey(
        trimmedMnemonic,
        password
      );

      // Get current wallets to generate appropriate ID and name
      const walletsData = await getWalletsData();
      const walletNumber = walletsData.wallets.length + 1;

      await saveWallet({
        id: `wallet-${Date.now()}`,
        name: `Wallet ${walletNumber}`,
        encryptedPrivateKey: encrypted,
        salt,
        iv,
        address: account.address,
        createdAt: Date.now(),
      });

      onWalletRestored();
    } catch (err) {
      setError('Failed to restore wallet. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Restore Wallet</CardTitle>
        <CardDescription>
          Enter your 12-word recovery phrase to restore your wallet
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="mnemonic">Recovery Phrase</Label>
          <textarea
            id="mnemonic"
            value={mnemonic}
            onChange={(e) => setMnemonic(e.target.value)}
            placeholder="Enter your 12-word recovery phrase"
            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Create Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password (min 8 characters)"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleRestore}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Restoring Wallet...' : 'Restore Wallet'}
        </Button>
      </CardContent>
    </Card>
  );
}
