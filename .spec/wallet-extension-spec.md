# Crypto Wallet Chrome Extension - Specification

## Project Overview

A basic Ethereum wallet Chrome extension that allows users to create/restore wallets, view balances, and send transactions on Ethereum mainnet.

## Technical Stack

### Core Technologies
- **Package Manager**: Yarn
- **Blockchain Library**: viem (Ethereum interaction)
- **Network**: Ethereum Mainnet
- **UI Framework**: React
- **Styling**: TailwindCSS + shadcn/ui
- **State Management**: Jotai
- **Storage**: Chrome Extension Local Storage API
- **Cryptography**: Scrypt (key derivation), with salt and IV for encryption

### Development Tools
- TypeScript
- Vite (for building Chrome extension)
- ESLint + Prettier

## Architecture

### Project Structure
```
kbdc-w4-wallet/
├── .spec/                      # Specification documents
├── public/                     # Static assets
│   ├── manifest.json          # Chrome extension manifest
│   └── icons/                 # Extension icons
├── src/
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── wallet/           # Wallet-specific components
│   │   │   ├── CreateWallet.tsx
│   │   │   ├── RestoreWallet.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── SendTransaction.tsx
│   │   │   └── SignMessage.tsx
│   │   └── layout/           # Layout components
│   ├── lib/                   # Utility libraries
│   │   ├── crypto.ts         # Scrypt encryption/decryption
│   │   ├── wallet.ts         # Wallet operations (viem)
│   │   ├── storage.ts        # Chrome storage wrapper
│   │   └── utils.ts          # General utilities
│   ├── hooks/                 # Custom React hooks
│   │   ├── useWallet.ts
│   │   ├── useBalance.ts
│   │   └── useTokens.ts
│   ├── store/                 # Jotai atoms
│   │   └── wallet.ts
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   ├── constants/             # Constants
│   │   └── index.ts
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## Features Specification

### 1. Mnemonic Creation

**User Flow:**
1. User opens extension for the first time
2. System generates a 12-word BIP-39 mnemonic phrase
3. Display mnemonic to user with "Copy" and "I've saved it" options
4. User confirms they've saved the mnemonic
5. User creates a password for local encryption
6. System derives private key from mnemonic
7. Encrypt private key using Scrypt + password + salt + IV
8. Store encrypted data in Chrome local storage

**Data to Store:**
```typescript
interface StoredWallet {
  encryptedPrivateKey: string;  // Encrypted with Scrypt
  salt: string;                  // For Scrypt
  iv: string;                    // Initialization vector
  address: string;               // Ethereum address (0x...)
  createdAt: number;             // Timestamp
}
```

**Security Requirements:**
- Generate cryptographically secure random mnemonic
- Use Scrypt parameters: N=16384, r=8, p=1, keyLength=32
- Generate random salt (32 bytes)
- Generate random IV (16 bytes)
- Never store mnemonic or password in plain text
- Never store unencrypted private key

### 2. Register Mnemonic & Restore Account

**Register Flow:**
1. User enters existing 12-word mnemonic
2. Validate mnemonic is valid BIP-39
3. User creates password
4. Derive private key from mnemonic
5. Encrypt and store as in creation flow

**Restore Flow:**
1. User enters password
2. Retrieve encrypted data from storage
3. Decrypt private key using Scrypt + password + salt + IV
4. Initialize wallet instance with viem
5. Load wallet into application state

**Validation:**
- Mnemonic must be valid BIP-39 format
- Password minimum 8 characters
- Show appropriate error messages

### 3. View Address

**User Flow:**
1. Display current Ethereum address prominently
2. Provide "Copy Address" button
3. Display address in shortened format: `0x1234...5678`
4. Show full address on hover/click

**UI Elements:**
- Address display with copy functionality
- QR code generation (optional enhancement)

### 4. Show Balances

**ETH Balance:**
- Use viem's `getBalance` to fetch ETH balance
- Display in ETH units (not wei)
- Auto-refresh every 30 seconds or on user request
- Show USD value (using price API like CoinGecko)

**ERC20 Token Balance:**
- Support common ERC20 tokens (USDT, USDC, DAI, etc.)
- Use ERC20 ABI with viem to call `balanceOf`
- Display token symbol and balance
- Show USD value for each token

**Token List:**
```typescript
interface Token {
  symbol: string;
  name: string;
  address: string;  // Contract address
  decimals: number;
  logo?: string;
}

// Default tokens to track
const DEFAULT_TOKENS = [
  { symbol: 'USDT', name: 'Tether', address: '0xdac17f958d2ee523a2206206994597c13d831ec7', decimals: 6 },
  { symbol: 'USDC', name: 'USD Coin', address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', decimals: 6 },
  { symbol: 'DAI', name: 'Dai', address: '0x6b175474e89094c44da98b954eedeac495271d0f', decimals: 18 },
];
```

**UI Requirements:**
- Total portfolio value at top
- ETH balance prominently displayed
- Token list with individual balances
- Refresh button
- Loading states

### 5. Send ETH

**User Flow:**
1. Click "Send" button
2. Enter recipient address (validate checksum)
3. Enter amount in ETH
4. Show estimated gas fee
5. Display total (amount + gas)
6. User confirms transaction
7. Enter password to decrypt private key
8. Sign and broadcast transaction with viem
9. Show transaction hash and link to Etherscan
10. Update balance after confirmation

**Validation:**
- Recipient address must be valid Ethereum address
- Amount must be > 0 and <= available balance
- Must have enough ETH for amount + gas
- Password must be correct

**Transaction Flow:**
```typescript
interface SendTransactionParams {
  to: string;          // Recipient address
  value: bigint;       // Amount in wei
  gasLimit?: bigint;   // Optional gas limit
}
```

**UI Elements:**
- Recipient input with validation
- Amount input with "Max" button
- Gas estimation display
- Confirmation modal
- Password input
- Transaction status (pending, success, failed)
- Link to Etherscan

### 6. Sign Message

**User Flow:**
1. Click "Test Sign Message" button
2. Display predefined message to sign
3. User confirms signing
4. Enter password to decrypt private key
5. Sign message using viem's `signMessage`
6. Display signature result

**Predefined Test Message:**
```
"Welcome to Crypto Wallet! This is a test message to verify signing functionality."
```

**Implementation:**
- Use EIP-191 standard for message signing
- Display message clearly before signing
- Show signature in hex format
- Provide copy functionality for signature

**UI Elements:**
- "Test Sign Message" button
- Message preview modal
- Password input
- Signature result display
- Copy signature button

## Security Considerations

### Encryption Specification

**Scrypt Parameters:**
```typescript
const SCRYPT_PARAMS = {
  N: 16384,      // CPU/memory cost parameter
  r: 8,          // Block size parameter
  p: 1,          // Parallelization parameter
  keyLength: 32, // Output key length in bytes
};
```

**Encryption Process:**
1. Generate random salt (32 bytes)
2. Generate random IV (16 bytes)
3. Derive encryption key from password using Scrypt
4. Encrypt private key using AES-256-GCM
5. Store: encrypted data, salt, IV

**Decryption Process:**
1. Retrieve encrypted data, salt, IV from storage
2. Derive encryption key from password using same Scrypt params
3. Decrypt using AES-256-GCM
4. Use decrypted private key in memory only
5. Clear from memory after use

### Best Practices
- Never log sensitive data
- Clear sensitive data from memory after use
- Validate all user inputs
- Use Content Security Policy in manifest
- Implement rate limiting for password attempts
- Show warning about phishing on external sites

## UI/UX Flow

### Initial Setup Flow
```
[Extension First Open]
    ↓
[Welcome Screen]
    ↓
[Create New / Restore Existing]
    ↓
Create New:                    Restore:
  → Generate Mnemonic            → Enter Mnemonic
  → Show Mnemonic                → Validate
  → Confirm Saved                ↓
  → Create Password            Create Password
    ↓                             ↓
[Wallet Dashboard]            [Wallet Dashboard]
```

### Main Dashboard Flow
```
[Dashboard]
├── Header
│   ├── Wallet Address (with copy)
│   └── Network Indicator (Ethereum Mainnet)
├── Balance Section
│   ├── Total Portfolio Value (USD)
│   ├── ETH Balance
│   └── Token Balances List
├── Action Buttons
│   ├── Send ETH
│   ├── Test Sign Message
│   └── Refresh Balances
└── Footer
    └── Settings (optional)
```

## API & External Services

### Ethereum RPC
- Use public Ethereum mainnet RPC or Infura/Alchemy
- Configure in constants with fallback options

```typescript
const RPC_URLS = [
  'https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY',
  'https://mainnet.infura.io/v3/YOUR_KEY',
  'https://eth.llamarpc.com', // Public fallback
];
```

### Price API (Optional)
- CoinGecko API for ETH and token prices
- Update every 5 minutes
- Graceful fallback if API unavailable

## Chrome Extension Manifest

```json
{
  "manifest_version": 3,
  "name": "Crypto Wallet",
  "version": "1.0.0",
  "description": "Basic Ethereum wallet for managing ETH and ERC20 tokens",
  "permissions": [
    "storage"
  ],
  "action": {
    "default_popup": "index.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

## State Management (Jotai)

### Atoms Structure
```typescript
// Wallet state
export const walletAtom = atom<{
  address: string | null;
  isUnlocked: boolean;
}>({
  address: null,
  isUnlocked: false,
});

// Balance state
export const balanceAtom = atom<{
  eth: string;
  tokens: { symbol: string; balance: string; usdValue: string }[];
}>({
  eth: '0',
  tokens: [],
});

// UI state
export const loadingAtom = atom<boolean>(false);
export const errorAtom = atom<string | null>(null);
```

## Testing Requirements

### Unit Tests
- Encryption/decryption functions
- Mnemonic generation and validation
- Address derivation
- Balance formatting utilities

### Integration Tests
- Wallet creation flow
- Wallet restoration flow
- Transaction sending flow
- Message signing flow

### Manual Testing Checklist
- [ ] Create new wallet and save mnemonic
- [ ] Restore wallet from mnemonic
- [ ] View correct address
- [ ] Display ETH balance accurately
- [ ] Display ERC20 token balances
- [ ] Send ETH transaction successfully
- [ ] Sign message and verify signature
- [ ] Lock/unlock wallet with password
- [ ] Handle incorrect password
- [ ] Handle network errors gracefully

## Development Phases

### Phase 1: Setup & Infrastructure
- Initialize project with Vite + React + TypeScript
- Setup TailwindCSS and shadcn/ui
- Configure Chrome extension manifest
- Implement storage layer
- Implement encryption/decryption utilities

### Phase 2: Core Wallet Functionality
- Mnemonic generation and validation
- Wallet creation and restoration
- Private key encryption/decryption
- Address derivation with viem

### Phase 3: UI Components
- Create welcome/onboarding screens
- Build wallet dashboard
- Implement balance display
- Create send transaction form
- Build sign message interface

### Phase 4: Blockchain Integration
- Setup viem client
- Implement balance fetching (ETH + ERC20)
- Implement transaction sending
- Implement message signing
- Add transaction status tracking

### Phase 5: Polish & Security
- Add error handling
- Implement loading states
- Add input validation
- Security audit
- Testing

## Dependencies

### Production Dependencies
```json
{
  "viem": "^2.x",
  "jotai": "^2.x",
  "react": "^18.x",
  "react-dom": "^18.x",
  "scrypt-js": "^3.x",
  "@noble/hashes": "^1.x" // For additional crypto utilities
}
```

### Development Dependencies
```json
{
  "vite": "^5.x",
  "@vitejs/plugin-react": "^4.x",
  "typescript": "^5.x",
  "tailwindcss": "^3.x",
  "postcss": "^8.x",
  "autoprefixer": "^10.x",
  "@types/chrome": "^0.0.x"
}
```

## Configuration Files

### vite.config.ts
- Configure build for Chrome extension
- Set output directory to `dist`
- Configure manifest.json copying
- Setup proper code splitting

### tailwind.config.js
- Include shadcn/ui configuration
- Setup custom colors for wallet theme
- Configure dark mode (optional)

## Future Enhancements (Out of Scope)

- Multiple account support
- Hardware wallet integration
- Token swap functionality
- NFT display
- Transaction history
- Address book
- Multi-language support
- Dark mode toggle
- Custom RPC endpoint configuration
- Export private key feature

## Security Warnings to Display

1. **On Mnemonic Display**: "Never share your recovery phrase. Anyone with this phrase can access your funds. Write it down and store it safely offline."

2. **On Send Transaction**: "Double-check the recipient address. Transactions cannot be reversed."

3. **On Message Signing**: "Only sign messages from websites you trust. Malicious signatures can authorize access to your assets."

## Notes

- This wallet is for educational purposes and basic usage
- Users should be warned to not store large amounts of funds
- Consider adding a disclaimer on first use
- All sensitive operations require password confirmation
- Network fees (gas) are paid by the user
- Extension works offline for viewing addresses, but requires internet for balance checks and transactions
