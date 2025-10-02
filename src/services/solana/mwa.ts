import {
  transact,
  Web3MobileWallet,
} from '@solana-mobile/mobile-wallet-adapter-protocol-web3js';
import { Buffer } from 'buffer';

export const APP_IDENTITY = {
  name: 'CryptoHighway',
  uri: 'https://cryptohighway.app',
};

export async function authorizeSolanaWallet() {
  return await transact(async (wallet: Web3MobileWallet) => {
    const authResult = await wallet.authorize({
      chain: 'solana:devnet',
      identity: APP_IDENTITY,
    });
    return authResult;
  });
}

export async function signChallenge(message: string) {
  return await transact(async (wallet: Web3MobileWallet) => {
    const auth = await wallet.authorize({
      chain: 'solana:devnet',
      identity: APP_IDENTITY,
    });

    const messageBuffer = Buffer.from(message, 'utf8');

    const signed = await wallet.signMessages({
      addresses: [auth.accounts[0].address],
      payloads: [messageBuffer],
    });

    return {
      publicKey: auth.accounts[0].address,
      signature: Buffer.from(signed[0]).toString('base64'),
    };
  });
}
