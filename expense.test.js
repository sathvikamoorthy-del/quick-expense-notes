import { describe, it, expect } from "vitest";
import { canAddExpense } from "./expense.js";

describe("Block double expense", () => {
  it("should block duplicate expense", () => {
    const expenses = [{ title: "Tea", amount: 20, date: "2026-12-06" }];
    const result = canAddExpense(expenses, { title: "Tea", amount: 20, date: "2026-12-06" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("Expense already added");
  });

  it("should allow new expense", () => {
    const expenses = [{ title: "Tea", amount: 20, date: "2026-12-06" }];
    const result = canAddExpense(expenses, { title: "Coffee", amount: 30, date: "2026-12-06" });
    expect(result.allowed).toBe(true);
  });

  it("should block empty amount", () => {
    const result = canAddExpense([], { title: "Tea", amount: 0, date: "2026-12-06" });
    expect(result.allowed).toBe(false);
  });
});