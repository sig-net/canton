import { describe, it, expect } from "vitest";
import {
  deriveCantonPublicKey,
  deriveDepositAddress,
  deriveResponseVerificationPublicKey,
} from "canton-sig";

const MPC_ROOT_PUBLIC_KEY =
  "04bb50e2d89a4ed70663d080659fe0ad4b9bc3e06c17a227433966cb59ceee020decddbf6e00192011648d13b1c00af770c0c1bb609d4d3a5c98a43772e0e18ef4";

const PREDECESSOR_ID = "Issuer::1220abcdef";
const PATH = "m/44/60/0/0";

describe("deriveDepositAddress", () => {
  it("is deterministic", () => {
    const a = deriveDepositAddress(MPC_ROOT_PUBLIC_KEY, PREDECESSOR_ID, PATH);
    const b = deriveDepositAddress(MPC_ROOT_PUBLIC_KEY, PREDECESSOR_ID, PATH);
    expect(a).toBe(b);
  });

  it("produces different addresses for different paths", () => {
    const addr1 = deriveDepositAddress(MPC_ROOT_PUBLIC_KEY, PREDECESSOR_ID, "m/44/60/0/0");
    const addr2 = deriveDepositAddress(MPC_ROOT_PUBLIC_KEY, PREDECESSOR_ID, "m/44/60/0/1");
    expect(addr1).not.toBe(addr2);
  });

  it("produces valid 20-byte address", () => {
    const address = deriveDepositAddress(MPC_ROOT_PUBLIC_KEY, PREDECESSOR_ID, PATH);
    expect(address).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });
});

describe("key version 2 derivation", () => {
  const OPERATORS_HASH = "ab".repeat(32);
  const REQUEST_PATH = "vault-1,Issuer::1220abcdef,m/44/60/0/0";

  // keccak256("sig.network derivation:2:bidirectional:canton:global:{sender}:{path}")
  it("pins the bidirectional request key", () => {
    expect(deriveCantonPublicKey(MPC_ROOT_PUBLIC_KEY, OPERATORS_HASH, REQUEST_PATH)).toBe(
      "045a96f2f878f20d8285a9c893692fb515d0064080a584d950af9b21e65ad0aa0eeec7faaaf8e165257b71544fae027fbba0b3b91b7dd564dae073d7b5df0f1913",
    );
  });

  // keccak256("sig.network derivation:2:attestation:canton:global:{sender}")
  it("pins the attestation (response) key", () => {
    expect(deriveResponseVerificationPublicKey(MPC_ROOT_PUBLIC_KEY, OPERATORS_HASH)).toBe(
      "044706a690e877dabaa632c4e73125c8234973b6ba42af81a3f7e5a5926721667599249ea0f89d75427ee05e715c7c06f382937b2bd968a015961a6960462d89c3",
    );
  });
});
