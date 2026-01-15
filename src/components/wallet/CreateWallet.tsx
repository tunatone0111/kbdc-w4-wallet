import { useState } from 'react';
import { Copy, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { generateNewMnemonic, getAccountFromMnemonic } from '@/lib/wallet';
import { encryptPrivateKey } from '@/lib/crypto';
import { saveWallet, getWalletsData } from '@/lib/storage';
import { copyToClipboard } from '@/lib/utils';

interface CreateWalletProps {
  onWalletCreated: () => void;
}

export function CreateWallet({ onWalletCreated }: CreateWalletProps) {
  const [step, setStep] = useState<'generate' | 'confirm'>('generate');
  const [mnemonic, setMnemonic] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleGenerate = () => {
    const newMnemonic = generateNewMnemonic();
    setMnemonic(newMnemonic);
    setStep('confirm');
  };

  const handleCopy = async () => {
    await copyToClipboard(mnemonic);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreate = async () => {
    if (!saved) {
      setError('Please confirm you have saved your recovery phrase');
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
    setError('');

    try {
      const account = getAccountFromMnemonic(mnemonic);
      const { encrypted, salt, iv } = await encryptPrivateKey(
        mnemonic,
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

      onWalletCreated();
    } catch (err) {
      setError('Failed to create wallet. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'generate') {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Create New Wallet</CardTitle>
          <CardDescription>
            Generate a new wallet with a 12-word recovery phrase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Important</AlertTitle>
            <AlertDescription>
              Your recovery phrase is the only way to restore your wallet. Keep it safe and never share it with anyone.
            </AlertDescription>
          </Alert>
          <Button onClick={handleGenerate} className="w-full">
            Generate Wallet
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Save Recovery Phrase</CardTitle>
        <CardDescription>
          Write down these 12 words in order and store them safely
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Warning</AlertTitle>
          <AlertDescription>
            Never share your recovery phrase. Anyone with this phrase can access your funds.
          </AlertDescription>
        </Alert>

        <div className="bg-muted p-4 rounded-lg">
          <div className="grid grid-cols-3 gap-2 mb-4">
            {mnemonic.split(' ').map((word, i) => (
              <div key={i} className="text-sm">
                <span className="text-muted-foreground mr-1">{i + 1}.</span>
                <span className="font-medium">{word}</span>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy to Clipboard
              </>
            )}
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="saved"
            checked={saved}
            onChange={(e) => setSaved(e.target.checked)}
            className="h-4 w-4"
          />
          <Label htmlFor="saved" className="text-sm cursor-pointer">
            I have safely saved my recovery phrase
          </Label>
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
          onClick={handleCreate}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Creating Wallet...' : 'Create Wallet'}
        </Button>
      </CardContent>
    </Card>
  );
}
