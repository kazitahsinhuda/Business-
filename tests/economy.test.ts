import { describe, expect, it } from "vitest";
import { advanceDay, branchCost, buyBusiness, hireEmployee, openBranch, upgradeBusiness } from "../src/economy";
import { cloneInitialState } from "../src/model";

describe("Project Empire economy", () => {
  it("starts with the intended first-day profile", () => {
    const state = cloneInitialState();
    expect(state.day).toBe(1);
    expect(state.cash).toBe(1200);
    expect(state.job.salary).toBe(180);
  });

  it("rejects a purchase the player cannot afford", () => {
    const state = cloneInitialState();
    state.cash = 899;
    expect(buyBusiness(state, "coffee-cart").ok).toBe(false);
    expect(state.businesses).toHaveLength(0);
  });

  it("purchases a business and deducts its cost", () => {
    const state = cloneInitialState();
    expect(buyBusiness(state, "coffee-cart").ok).toBe(true);
    expect(state.cash).toBe(300);
    expect(state.businesses).toHaveLength(1);
  });

  it("rejects duplicate business ownership", () => {
    const state = cloneInitialState();
    buyBusiness(state, "coffee-cart");
    expect(buyBusiness(state, "coffee-cart").ok).toBe(false);
    expect(state.businesses).toHaveLength(1);
  });

  it("advances a day and applies salary and living costs", () => {
    const state = cloneInitialState();
    advanceDay(state);
    expect(state.day).toBe(2);
    expect(state.cash).toBe(1301);
  });

  it("promotes the player after the required work days", () => {
    const state = cloneInitialState();
    for (let i = 0; i < 7; i++) advanceDay(state);
    expect(state.job.title).toBe("Office Coordinator");
    expect(state.job.salary).toBe(245);
    expect(state.day).toBe(8);
  });

  it("opens additional branches with unique locations and increasing costs", () => {
    const state = cloneInitialState();
    buyBusiness(state, "coffee-cart");
    const source = state.businesses[0];
    state.cash = 2000;
    const cost = branchCost(state, source);
    expect(openBranch(state, source.id).ok).toBe(true);
    expect(state.businesses).toHaveLength(2);
    expect(state.businesses[1].id).not.toBe(source.id);
    expect(state.businesses[1].name).toContain("Branch");
    expect(state.cash).toBe(2000 - cost);
  });

  it("hires staff and charges the signing cost", () => {
    const state = cloneInitialState();
    buyBusiness(state, "coffee-cart");
    expect(hireEmployee(state, "coffee-cart").ok).toBe(true);
    expect(state.cash).toBe(150);
    expect(state.businesses[0].employees).toBe(2);
  });

  it("requires cash before hiring or upgrading", () => {
    const state = cloneInitialState();
    buyBusiness(state, "coffee-cart");
    state.cash = 100;
    expect(hireEmployee(state, "coffee-cart").ok).toBe(false);
    expect(upgradeBusiness(state, "coffee-cart").ok).toBe(false);
  });
});
