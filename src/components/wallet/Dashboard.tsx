import { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, Send, FileSignature, LogOut, Wallet as WalletIcon, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from '@/hooks/useWallet';
import { useBalance } from '@/hooks/useBalance';
import { shortenAddress, copyToClipboard, formatBalance } from '@/lib/utils';
import { SendTransaction } from './SendTransaction';
import { SignMessage } from './SignMessage';
import { NETWORKS } from '@/constants';

interface DashboardProps {
  onLogout: () => void;
  onSwitchWallet: () => void;
  onSwitchNetwork: () => void;
}

export function Dashboard({ onLogout, onSwitchWallet, onSwitchNetwork }: DashboardProps) {
  const { wallet, lockWallet } = useWallet();
  const { balance, loading, fetchBalances } = useBalance();
  const [copied, setCopied] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [showSign, setShowSign] = useState(false);

  useEffect(() => {
    if (wallet.address) {
      fetchBalances(wallet.address, wallet.network);
      const interval = setInterval(() => {
        fetchBalances(wallet.address!, wallet.network);
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [wallet.address, wallet.network]);

  const handleCopyAddress = async () => {
    if (wallet.address) {
      await copyToClipboard(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRefresh = () => {
    if (wallet.address) {
      fetchBalances(wallet.address, wallet.network);
    }
  };

  const handleLogout = () => {
    lockWallet();
    onLogout();
  };

  if (showSend) {
    return <SendTransaction onBack={() => setShowSend(false)} />;
  }

  if (showSign) {
    return <SignMessage onBack={() => setShowSign(false)} />;
  }

  return (
    <div className="w-full space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">
                {wallet.wallets.find(w => w.id === wallet.activeWalletId)?.name || 'Wallet'}
              </CardTitle>
              <div className="text-xs text-muted-foreground mt-1">
                {NETWORKS[wallet.network].name}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={onSwitchNetwork}
                className="h-8 w-8 p-0"
                title="Switch Network"
              >
                <Network className="h-4 w-4" />
              </Button>
              {wallet.wallets.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSwitchWallet}
                  className="h-8 w-8 p-0"
                  title="Switch Wallet"
                >
                  <WalletIcon className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="h-8 w-8 p-0"
                title="Lock Wallet"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between bg-muted px-3 py-2 rounded-md">
            <span className="text-sm font-mono">
              {wallet.address ? shortenAddress(wallet.address) : ''}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyAddress}
              className="h-8 w-8 p-0"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Balances</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div>
              <div className="text-sm font-medium">ETH</div>
              <div className="text-xs text-muted-foreground">Ethereum</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">
                {formatBalance(balance.eth)} ETH
              </div>
            </div>
          </div>

          {balance.tokens.map((token) => (
            <div
              key={token.symbol}
              className="flex items-center justify-between p-3 border rounded-lg"
            >
              <div>
                <div className="text-sm font-medium">{token.symbol}</div>
              </div>
              <div className="text-right">
                <div className="text-sm">{formatBalance(token.balance)}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button onClick={() => setShowSend(true)} className="w-full">
          <Send className="mr-2 h-4 w-4" />
          Send ETH
        </Button>
        <Button variant="outline" onClick={() => setShowSign(true)} className="w-full">
          <FileSignature className="mr-2 h-4 w-4" />
          Sign Message
        </Button>
      </div>
    </div>
  );
}
