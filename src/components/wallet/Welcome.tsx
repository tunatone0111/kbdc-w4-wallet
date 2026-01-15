import { Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface WelcomeProps {
  onCreateNew: () => void;
  onRestore: () => void;
}

export function Welcome({ onCreateNew, onRestore }: WelcomeProps) {
  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Wallet className="h-8 w-8 text-primary" />
        </div>
        <CardTitle>Welcome to Crypto Wallet</CardTitle>
        <CardDescription>
          Create a new wallet or restore an existing one to get started
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button onClick={onCreateNew} className="w-full">
          Create New Wallet
        </Button>
        <Button onClick={onRestore} variant="outline" className="w-full">
          Restore Existing Wallet
        </Button>
      </CardContent>
    </Card>
  );
}
