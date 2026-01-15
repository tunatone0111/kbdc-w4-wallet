# Setup Guide

## Building the Extension

1. Install dependencies:
```bash
yarn install
```

2. Build the project:
```bash
yarn build
```

This will create a `dist` folder with the compiled extension files.

## Creating Extension Icons

Before loading the extension in Chrome, you need to create icon files. You can use any PNG images for the icons:

- `public/icons/icon16.png` - 16x16 pixels
- `public/icons/icon48.png` - 48x48 pixels
- `public/icons/icon128.png` - 128x128 pixels

Or copy them to `dist/icons/` after building.

You can create simple placeholder icons or use a wallet/crypto-themed icon from a free icon service.

## Loading the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from this project
5. The extension should now appear in your extensions list

## Using the Extension

1. Click the extension icon in Chrome toolbar
2. Choose "Create New Wallet" or "Restore Existing Wallet"
3. Follow the on-screen instructions

### Creating a New Wallet
- The extension will generate a 12-word recovery phrase
- **IMPORTANT**: Write down and securely store your recovery phrase
- Create a strong password (min 8 characters)
- Your wallet will be encrypted and stored locally

### Restoring a Wallet
- Enter your 12-word recovery phrase
- Create a new password
- Your wallet will be restored

## Security Notes

⚠️ **This is an educational project. Do not store large amounts of funds.**

- Your private key is encrypted using Scrypt with salt and IV
- The encrypted data is stored in Chrome's local storage
- Never share your recovery phrase or password
- Always verify transaction details before confirming

## Development Mode

Run the development server:
```bash
yarn dev
```

This will start Vite's dev server, but note that for testing Chrome extension features, you'll need to build and load the extension as described above.

## Troubleshooting

### Extension won't load
- Make sure you've run `yarn build`
- Check that `manifest.json` exists in the `dist` folder
- Verify icon files exist in `dist/icons/`

### Can't see balances
- Ensure you're connected to the internet
- The extension uses public RPC endpoints which may have rate limits
- Try refreshing the balances using the refresh button

### Transaction fails
- Check you have enough ETH for the transaction + gas fees
- Verify the recipient address is correct
- Ensure your password is correct
