import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;
const wallet3 = accounts.get("wallet_3")!;

describe("StackDrop Smart Contract", () => {
  it("should create a drop successfully", () => {
    const amountPerClaim = 1000000; // 1 STX
    const maxClaims = 10;
    const referralBonus = 5; // 5%
    const expiryBlocks = 100;

    const { result } = simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [
        Cl.uint(amountPerClaim),
        Cl.uint(maxClaims),
        Cl.uint(referralBonus),
        Cl.uint(expiryBlocks),
      ],
      deployer
    );

    expect(result).toBeOk(Cl.uint(0)); // First drop has ID 0
  });

  it("should prevent claiming from non-existent drop", () => {
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(999), Cl.none()],
      wallet1
    );

    expect(result).toBeErr(Cl.uint(101)); // err-not-found
  });

  it("should allow valid claim without referrer", () => {
    // Create drop
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(10), Cl.uint(5), Cl.uint(100)],
      deployer
    );

    // Claim from drop
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    expect(result).toBeOk(Cl.bool(true));
  });

  it("should prevent double claiming", () => {
    // Create drop
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(10), Cl.uint(5), Cl.uint(100)],
      deployer
    );

    // First claim
    simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    // Second claim (should fail)
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    expect(result).toBeErr(Cl.uint(102)); // err-already-claimed
  });

  it("should handle referral bonuses correctly", () => {
    // Create drop with 10% referral bonus
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(10), Cl.uint(10), Cl.uint(100)],
      deployer
    );

    // wallet2 claims with wallet1 as referrer
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.some(Cl.principal(wallet1))],
      wallet2
    );

    expect(result).toBeOk(Cl.bool(true));

    // Check referral stats
    const stats = simnet.callReadOnlyFn(
      "stackdrop",
      "get-referral-stats",
      [Cl.uint(0), Cl.principal(wallet1)],
      wallet1
    );

    expect(stats.result).toBeSome(
      Cl.tuple({
        "total-referrals": Cl.uint(1),
        "total-earned": Cl.uint(100000), // 10% of 1 STX
      })
    );
  });

  it("should prevent self-referral", () => {
    // Create drop
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(10), Cl.uint(5), Cl.uint(100)],
      deployer
    );

    // Try to claim with self as referrer
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.some(Cl.principal(wallet1))],
      wallet1
    );

    expect(result).toBeErr(Cl.uint(107)); // err-invalid-referrer
  });

  it("should allow refund of unclaimed tokens after expiry", () => {
    // Create drop with 2 max claims
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(2), Cl.uint(5), Cl.uint(10)],
      deployer
    );

    // Only 1 claim
    simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    // Advance blocks past expiry
    simnet.mineEmptyBlocks(11);

    // Refund unclaimed
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "refund-unclaimed",
      [Cl.uint(0)],
      deployer
    );

    expect(result).toBeOk(Cl.uint(1000000)); // 1 STX refunded
  });

  it("should allow cancellation if no claims", () => {
    // Create drop
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(5000000), Cl.uint(5), Cl.uint(0), Cl.uint(100)],
      deployer
    );

    // Cancel immediately
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "cancel-drop",
      [Cl.uint(0)],
      deployer
    );

    expect(result).toBeOk(Cl.uint(5000000)); // Full amount refunded
  });

  it("should prevent cancellation after claims", () => {
    // Create drop
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(5), Cl.uint(0), Cl.uint(100)],
      deployer
    );

    // Make a claim
    simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    // Try to cancel
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "cancel-drop",
      [Cl.uint(0)],
      deployer
    );

    expect(result).toBeErr(Cl.uint(108)); // err-cannot-cancel
  });

  it("should prevent claims after max reached", () => {
    // Create drop with max 2 claims
    simnet.callPublicFn(
      "stackdrop",
      "create-drop",
      [Cl.uint(1000000), Cl.uint(2), Cl.uint(0), Cl.uint(100)],
      deployer
    );

    // First claim
    simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet1
    );

    // Second claim
    simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet2
    );

    // Third claim (should fail)
    const { result } = simnet.callPublicFn(
      "stackdrop",
      "claim-from-drop",
      [Cl.uint(0), Cl.none()],
      wallet3
    );

    expect(result).toBeErr(Cl.uint(105)); // err-max-claims-reached
  });
});
