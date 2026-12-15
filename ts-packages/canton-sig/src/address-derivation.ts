import { type Hex } from "viem";
import { publicKeyToAddress } from "viem/accounts";
import { utils, constants } from "@sig-net/signet.js";

const { derivePublicKeyByPurpose, deriveAttestationPublicKey } = utils.cryptography;
const KDF_CHAIN_ID = constants.KDF_CHAIN_IDS.CANTON;

export const KEY_VERSION = 2;

/**
 * Derive the uncompressed secp256k1 public key the MPC signs a Canton request with.
 * Every Canton request is bidirectional, so the key has the bidirectional purpose.
 */
export function deriveCantonPublicKey(
  rootPubKey: string, // "04..." uncompressed secp256k1 (no 0x)
  predecessorId: string,
  path: string,
  keyVersion = KEY_VERSION,
): string {
  return derivePublicKeyByPurpose({
    rootPublicKey: rootPubKey as `04${string}`,
    purpose: constants.KEY_PURPOSES.BIDIRECTIONAL,
    chainId: KDF_CHAIN_ID,
    keyVersion,
    sender: predecessorId,
    path,
  });
}

/**
 * Derive the public key that verifies RespondBidirectionalEvent outcome signatures:
 * the attestation key of predecessorId (operatorsHash).
 */
export function deriveResponseVerificationPublicKey(
  rootPubKey: string,
  predecessorId: string,
  keyVersion = KEY_VERSION,
): string {
  return deriveAttestationPublicKey(
    rootPubKey as `04${string}`,
    predecessorId,
    KDF_CHAIN_ID,
    keyVersion,
  );
}

/**
 * Derive an Ethereum deposit address from MPC root key + derivation params.
 * Uses canton:global for KDF (Canton source chain ID).
 */
export function deriveDepositAddress(
  rootPubKey: string, // "04..." uncompressed secp256k1 (no 0x)
  predecessorId: string,
  path: string,
  keyVersion = KEY_VERSION,
): Hex {
  const childPubKey = deriveCantonPublicKey(rootPubKey, predecessorId, path, keyVersion);
  return publicKeyToAddress(`0x${childPubKey}`);
}

/**
 * Convert chainId hex (with or without left padding) to CAIP-2 text.
 * Example: "000...aa36a7" -> "eip155:11155111".
 */
export function chainIdHexToCaip2(chainIdHex: string): string {
  const normalized = chainIdHex.replace(/^0+/, "") || "0";
  return `eip155:${BigInt(`0x${normalized}`).toString()}`;
}
