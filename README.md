# Crypto Wallet Chrome Extension

A basic Ethereum wallet Chrome extension built with React, TypeScript, Viem, and TailwindCSS.

## Features

- **Mnemonic Creation**: Generate a secure 12-word BIP-39 recovery phrase
- **Wallet Restoration**: Restore wallet from existing mnemonic
- **Multi-Wallet Support**: Create and manage multiple wallets, switch between them easily
- **Network Switching**: Switch between Ethereum Mainnet and Sepolia Testnet
- **Address Management**: View and copy your Ethereum address
- **Balance Display**: Show ETH and ERC20 token balances (USDT, USDC, DAI)
- **Send ETH**: Send Ethereum transactions with gas estimation
- **Sign Messages**: Test message signing functionality with EIP-191
- **Wallet Locking**: Lock wallet to clear private key from memory

## Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: TailwindCSS, shadcn/ui
- **State Management**: Jotai
- **Blockchain**: Viem (Ethereum Mainnet and Sepolia Testnet)
- **Encryption**: Scrypt with AES-256-GCM (salt + IV)
- **Storage**: Chrome Extension Local Storage API

## Security

- Private keys are encrypted using Scrypt key derivation (N=16384, r=8, p=1)
- AES-256-GCM encryption with random salt and IV
- Password-protected wallet unlock
- Never stores mnemonic or password
- All sensitive operations require password confirmation

## Installation

1. Install dependencies:
```bash
yarn install
```

2. Build the extension:
```bash
yarn build
```

3. Load in Chrome:
   - Open Chrome and navigate to `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Development

Run in development mode:
```bash
yarn dev
```

Build for production:
```bash
yarn build
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   └── wallet/          # Wallet-specific components
├── lib/                 # Utility libraries
│   ├── crypto.ts       # Scrypt encryption/decryption
│   ├── wallet.ts       # Viem wallet operations
│   ├── storage.ts      # Chrome storage wrapper
│   └── utils.ts        # General utilities
├── hooks/              # Custom React hooks
├── store/              # Jotai atoms
├── types/              # TypeScript types
├── constants/          # Constants
└── App.tsx            # Main app component
```

## Usage

### Creating a New Wallet
1. Click "Create New Wallet"
2. Save the 12-word recovery phrase securely
3. Create a password (min 8 characters)
4. Wallet is created and encrypted

### Restoring a Wallet
1. Click "Restore Existing Wallet"
2. Enter your 12-word recovery phrase
3. Create a password
4. Wallet is restored and encrypted

### Sending ETH
1. Unlock wallet with password
2. Click "Send ETH"
3. Enter recipient address and amount
4. Review gas fees
5. Confirm with password

### Signing Messages
1. Unlock wallet
2. Click "Sign Message"
3. Review the test message
4. Confirm with password
5. Copy signature

### Managing Multiple Wallets
1. **Add Another Wallet**:
   - From the wallet selector screen, click "Add Wallet"
   - Choose to create new or restore existing wallet
   - Each wallet is stored with its own encryption

2. **Switch Between Wallets**:
   - Click the wallet icon in the Dashboard header (visible when you have multiple wallets)
   - Select the wallet you want to use
   - Unlock the selected wallet with its password

3. **Wallet Organization**:
   - Each wallet has a unique name (Wallet 1, Wallet 2, etc.)
   - Each wallet has its own address and private key
   - All wallets are encrypted separately with their own password

### Switching Networks
1. **Select Network**:
   - Click the network icon in the Dashboard header
   - Choose between Ethereum Mainnet or Sepolia Testnet
   - Your balance and transactions will update for the selected network

2. **Network Details**:
   - **Ethereum Mainnet**: Chain ID 1 - For real transactions with real ETH
   - **Sepolia Testnet**: Chain ID 11155111 - For testing with test ETH (no real value)

3. **Network-Specific Features**:
   - Each network has its own block explorer (Etherscan for mainnet, Sepolia Etherscan for testnet)
   - Balances are network-specific
   - Transactions are sent to the selected network

### Locking Your Wallet
- Click the lock icon in the Dashboard header
- This clears the private key from memory
- You'll need to enter your password again to unlock

## Security Warnings

⚠️ **This wallet is for educational purposes and basic usage only.**

- Never share your recovery phrase
- Store recovery phrase offline securely
- Do not store large amounts of funds
- Double-check recipient addresses before sending
- Only sign messages from trusted sources

## Configuration

### Networks

**Ethereum Mainnet** (Chain ID: 1)
- RPC endpoints:
  - https://eth.llamarpc.com
  - https://rpc.ankr.com/eth
  - https://ethereum.publicnode.com
- Block Explorer: https://etherscan.io

**Sepolia Testnet** (Chain ID: 11155111)
- RPC endpoints:
  - https://rpc.sepolia.org
  - https://rpc2.sepolia.org
  - https://ethereum-sepolia.publicnode.com
- Block Explorer: https://sepolia.etherscan.io

### ERC20 Tokens

Default tokens tracked (on supported networks):
- USDT (Tether)
- USDC (USD Coin)
- DAI (Dai Stablecoin)

## License

MIT

## Disclaimer

This software is provided "as is" without warranty. Use at your own risk. Always verify transactions and never share your private keys or recovery phrase.
