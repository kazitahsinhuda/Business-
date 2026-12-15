import { describe, expect, it } from "vitest";
import { buyBusiness } from "../src/economy";
import { cloneInitialState } from "../src/model";
import { claimContract, contractProgress, ensureContracts, headquartersBusinessBonus, headquartersUpgradeCost, refreshAchievements, upgradeHeadquarters } from "../src/progression";

describe("Project Empire contracts and headquarters", () => {
  it("creates a contract board and tracks business objectives", () => {
    const state = cloneInitialState();
    ensureContracts(state);
    expect(state.contracts).toHaveLength(3);
    expect(contractProgress(state, state.contracts[0])).toBe(0);
    expect(buyBusiness(state, "coffee-cart").ok).toBe(true);
    expect(contractProgress(state, state.contracts[0])).toBe(1);
  });

  it("pays a completed contract once and increases reputation", () => {
    const state = cloneInitialState();
    ensureContracts(state);
    buyBusiness(state, "coffee-cart");
    const before = state.cash;
    const result = claimContract(state, "first-company");
    expect(result.ok).toBe(true);
    expect(state.cash).toBe(before + 450);
    expect(state.reputation).toBe(5);
    expect(claimContract(state, "first-company").ok).toBe(false);
  });

  it("rotates the contract board after all three rewards are claimed", () => {
    const state = cloneInitialState();
    ensureContracts(state);
    buyBusiness(state, "coffee-cart");
    state.properties.push({ id: "one", name: "One", type: "Residential", purchaseCost: 1, rent: 1, maintenance: 0, purchasedOn: 1 });
    state.businesses[0].employees = 3;
    for (const contract of state.contracts) expect(claimContract(state, contract.id).ok).toBe(true);
    expect(state.contractCycle).toBe(1);
    expect(state.contracts.every((item) => !item.claimed)).toBe(true);
  });

  it("upgrades headquarters and applies company-wide profit bonuses", () => {
    const state = cloneInitialState();
    expect(headquartersUpgradeCost(0)).toBe(5000);
    expect(upgradeHeadquarters(state).ok).toBe(false);
    state.cash = 6000;
    expect(upgradeHeadquarters(state).ok).toBe(true);
    expect(state.headquartersLevel).toBe(1);
    expect(headquartersBusinessBonus(state.headquartersLevel)).toBe(1.05);
    expect(upgradeHeadquarters(state).ok).toBe(false);
  });

  it("unlocks achievements once", () => {
    const state = cloneInitialState();
    buyBusiness(state, "coffee-cart");
    refreshAchievements(state);
    expect(state.achievements).toContain("first-business");
    const reputation = state.reputation;
    refreshAchievements(state);
    expect(state.reputation).toBe(reputation);
  });
});
