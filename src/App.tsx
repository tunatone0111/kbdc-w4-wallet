import { useEffect, useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { hasWallet } from '@/lib/storage';
import { Welcome } from '@/components/wallet/Welcome';
import { CreateWallet } from '@/components/wallet/CreateWallet';
import { RestoreWallet } from '@/components/wallet/RestoreWallet';
import { UnlockWallet } from '@/components/wallet/UnlockWallet';
import { Dashboard } from '@/components/wallet/Dashboard';
import { WalletSelector } from '@/components/wallet/WalletSelector';
import { NetworkSelector } from '@/components/wallet/NetworkSelector';

type View = 'loading' | 'welcome' | 'create' | 'restore' | 'unlock' | 'dashboard' | 'selector' | 'network';

function App() {
  const [view, setView] = useState<View>('loading');
  const { wallet, loadWallet } = useWallet();

  useEffect(() => {
    const initialize = async () => {
      const walletExists = await hasWallet();
      if (walletExists) {
        await loadWallet();
        setView('unlock');
      } else {
        setView('welcome');
      }
    };

    initialize();
  }, []);

  const handleWalletCreated = async () => {
    await loadWallet();
    setView('unlock');
  };

  const handleWalletRestored = async () => {
    await loadWallet();
    setView('unlock');
  };

  const handleUnlock = () => {
    setView('dashboard');
  };

  const handleLogout = () => {
    setView('unlock');
  };

  const handleSwitchWallet = () => {
    setView('selector');
  };

  const handleSwitchNetwork = () => {
    setView('network');
  };

  if (view === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-lg font-semibold">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-md">
        {view === 'welcome' && (
          <Welcome
            onCreateNew={() => setView('create')}
            onRestore={() => setView('restore')}
          />
        )}

        {view === 'create' && (
          <CreateWallet onWalletCreated={handleWalletCreated} />
        )}

        {view === 'restore' && (
          <RestoreWallet onWalletRestored={handleWalletRestored} />
        )}

        {view === 'unlock' && <UnlockWallet onUnlock={handleUnlock} />}

        {view === 'selector' && (
          <WalletSelector onAddWallet={() => setView('welcome')} />
        )}

        {view === 'network' && <NetworkSelector />}

        {view === 'dashboard' && wallet.isUnlocked && (
          <Dashboard
            onLogout={handleLogout}
            onSwitchWallet={handleSwitchWallet}
            onSwitchNetwork={handleSwitchNetwork}
          />
        )}
      </div>
    </div>
  );
}

export default App;
