import { Check } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { NETWORKS, type NetworkType } from '@/constants';
import { useWallet } from '@/hooks/useWallet';

export function NetworkSelector() {
  const { wallet, switchNetwork } = useWallet();

  const handleNetworkChange = async (network: NetworkType) => {
    if (network !== wallet.network) {
      await switchNetwork(network);
    }
  };

  const networks = Object.values(NETWORKS);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Select Network</CardTitle>
        <CardDescription>Choose which network to use</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {networks.map((network) => (
          <button
            key={network.id}
            onClick={() => handleNetworkChange(network.id)}
            className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
              network.id === wallet.network
                ? 'bg-primary/10 border-primary'
                : 'hover:bg-muted border-border'
            }`}
          >
            <div className="text-left">
              <div className="font-medium">{network.name}</div>
              <div className="text-xs text-muted-foreground">
                {network.nativeCurrency.symbol} • Chain ID: {network.chainId}
              </div>
            </div>
            {network.id === wallet.network && (
              <Check className="h-5 w-5 text-primary" />
            )}
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
