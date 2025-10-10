import {
  transact,
  Web3MobileWallet,
} from '@solana-mobile/mobile-wallet-adapter-protocol-web3js';
import { Buffer } from 'buffer';
import { createSolanaWalletChallenge } from './solana.service';
import bs58 from 'bs58';

export const APP_IDENTITY = {
  name: 'CryptoHighway',
  uri: 'https://cryptohighway.app',
};

export async function signChallenge() {
  return await transact(async (wallet: Web3MobileWallet) => {
    const auth = await wallet.authorize({
      chain: 'solana:devnet',
      identity: APP_IDENTITY,
    });

    const addrBase64 = auth.accounts[0].address;
    const publicKeyBase58 = bs58.encode(Buffer.from(addrBase64, 'base64'));

    const { data } = await createSolanaWalletChallenge({
      publicKey: publicKeyBase58,
    });

    console.log('createSolanaWalletChallenge response', data);

    const messageBuffer = Buffer.from(data.message, 'utf8');

    const signed = await wallet.signMessages({
      addresses: [auth.accounts[0].address],
      payloads: [messageBuffer],
    });

    return {
      challengeId: data.challengeId,
      publicKey: publicKeyBase58,
      signature: Buffer.from(signed[0]).toString('base64'),
    };
  });
}
