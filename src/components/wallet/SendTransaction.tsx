import { useState, useEffect } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useWallet } from '@/hooks/useWallet';
import { useBalance } from '@/hooks/useBalance';
import {
  sendTransaction,
  estimateGas,
  getGasPrice,
  parseEthValue,
  formatEthValue,
} from '@/lib/wallet';
import { decryptPrivateKey } from '@/lib/crypto';
import { getWallet } from '@/lib/storage';
import { NETWORKS } from '@/constants';
import { isAddress, type Address } from 'viem';

interface SendTransactionProps {
  onBack: () => void;
}

export function SendTransaction({ onBack }: SendTransactionProps) {
  const { wallet } = useWallet();
  const { balance } = useBalance();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [password, setPassword] = useState('');
  const [estimatedGas, setEstimatedGas] = useState<bigint | null>(null);
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState<string | null>(null);

  useEffect(() => {
    const fetchGasPrice = async () => {
      const price = await getGasPrice(wallet.network);
      setGasPrice(price);
    };
    fetchGasPrice();
  }, [wallet.network]);

  useEffect(() => {
    const updateGasEstimate = async () => {
      if (recipient && amount && isAddress(recipient)) {
        try {
          const value = parseEthValue(amount);
          const gas = await estimateGas(
            wallet.address as Address,
            recipient as Address,
            value,
            wallet.network
          );
          setEstimatedGas(gas);
        } catch {
          setEstimatedGas(BigInt(21000));
        }
      }
    };
    updateGasEstimate();
  }, [recipient, amount, wallet.address]);

  const handleMaxAmount = () => {
    const ethBalance = parseFloat(balance.eth);
    if (estimatedGas && gasPrice) {
      const gasCost = Number(estimatedGas * gasPrice) / 1e18;
      const maxAmount = Math.max(0, ethBalance - gasCost);
      setAmount(maxAmount.toFixed(6));
    } else {
      setAmount(balance.eth);
    }
  };

  const handleSend = async () => {
    setError('');

    if (!isAddress(recipient)) {
      setError('Invalid recipient address');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Invalid amount');
      return;
    }

    const ethBalance = parseFloat(balance.eth);
    if (amountNum > ethBalance) {
      setError('Insufficient balance');
      return;
    }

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

      const value = parseEthValue(amount);
      const hash = await sendTransaction(privateKey, {
        to: recipient,
        value,
        gasLimit: estimatedGas || undefined,
      }, wallet.network);

      setTxHash(hash);
      setRecipient('');
      setAmount('');
      setPassword('');
    } catch (err: any) {
      if (err.message.includes('password')) {
        setError('Incorrect password');
      } else {
        setError('Transaction failed. Please try again.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalCost =
    estimatedGas && gasPrice
      ? parseFloat(amount || '0') + Number(estimatedGas * gasPrice) / 1e18
      : null;

  if (txHash) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Transaction Sent!</CardTitle>
          <CardDescription>Your transaction has been broadcast to the network</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTitle>Transaction Hash</AlertTitle>
            <AlertDescription className="mt-2 break-all font-mono text-xs">
              {txHash}
            </AlertDescription>
          </Alert>

          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              onClick={() =>
                window.open(`${NETWORKS[wallet.network].explorerUrl}/tx/${txHash}`, '_blank')
              }
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              View on Explorer
            </Button>
            <Button onClick={onBack}>Back to Dashboard</Button>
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
            <CardTitle>Send ETH</CardTitle>
            <CardDescription>Send Ethereum to another address</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="recipient">Recipient Address</Label>
          <Input
            id="recipient"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="amount">Amount (ETH)</Label>
            <Button
              variant="link"
              size="sm"
              onClick={handleMaxAmount}
              className="h-auto p-0 text-xs"
            >
              Max
            </Button>
          </div>
          <Input
            id="amount"
            type="number"
            step="0.000001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
          />
          <div className="text-xs text-muted-foreground">
            Available: {parseFloat(balance.eth).toFixed(6)} ETH
          </div>
        </div>

        {estimatedGas !== null && gasPrice !== null && (
          <div className="bg-muted p-3 rounded-lg space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Estimated Gas Fee:</span>
              <span>{formatEthValue(estimatedGas * gasPrice)} ETH</span>
            </div>
            {totalCost !== null && (
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span>{totalCost.toFixed(6)} ETH</span>
              </div>
            )}
          </div>
        )}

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
            Double-check the recipient address. Transactions cannot be reversed.
          </AlertDescription>
        </Alert>

        <Button onClick={handleSend} disabled={loading} className="w-full">
          {loading ? 'Sending...' : 'Send Transaction'}
        </Button>
      </CardContent>
    </Card>
  );
}
