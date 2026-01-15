import { useState } from 'react';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { signMessage } from '@/lib/wallet';
import { decryptPrivateKey } from '@/lib/crypto';
import { getWallet } from '@/lib/storage';
import { copyToClipboard } from '@/lib/utils';
import { TEST_SIGN_MESSAGE } from '@/constants';
import { useWallet } from '@/hooks/useWallet';

interface SignMessageProps {
  onBack: () => void;
}

export function SignMessage({ onBack }: SignMessageProps) {
  const { wallet } = useWallet();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signature, setSignature] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSign = async () => {
    setError('');

    if (!password) {
      setError('Password is required');
      return;
    }

    setLoading(true);

    try {
      const storedWallet = await getWallet();
      if (!storedWallet) {
        throw new Error('Wallet not found');
      }

      const privateKey = await decryptPrivateKey(
        storedWallet.encryptedPrivateKey,
        password,
        storedWallet.salt,
        storedWallet.iv
      );

      const sig = await signMessage(privateKey, TEST_SIGN_MESSAGE, wallet.network);
      setSignature(sig);
      setPassword('');
    } catch (err: any) {
      if (err.message.includes('password')) {
        setError('Incorrect password');
      } else {
        setError('Failed to sign message. Please try again.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (signature) {
      await copyToClipboard(signature);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (signature) {
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <CardTitle>Message Signed</CardTitle>
              <CardDescription>Your signature has been generated</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Original Message</Label>
            <div className="mt-2 p-3 bg-muted rounded-lg text-sm">
              {TEST_SIGN_MESSAGE}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium">Signature</Label>
            <div className="mt-2 p-3 bg-muted rounded-lg break-all font-mono text-xs">
              {signature}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCopy} className="flex-1">
              {copied ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Signature
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                setSignature(null);
                onBack();
              }}
              className="flex-1"
            >
              Done
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-8 w-8 p-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <CardTitle>Sign Message</CardTitle>
            <CardDescription>Test message signing functionality</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertTitle>Test Message</AlertTitle>
          <AlertDescription className="mt-2">
            {TEST_SIGN_MESSAGE}
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Alert>
          <AlertTitle>Warning</AlertTitle>
          <AlertDescription>
            Only sign messages from websites you trust. Malicious signatures can authorize access to your assets.
          </AlertDescription>
        </Alert>

        <Button onClick={handleSign} disabled={loading} className="w-full">
          {loading ? 'Signing...' : 'Sign Message'}
        </Button>
      </CardContent>
    </Card>
  );
}
