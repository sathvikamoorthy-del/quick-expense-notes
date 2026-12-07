// Logic: Same expense rendu sarlu add avvakudadu

export function canAddExpense(expenses, newExpense) {
  // Empty check
  if (!newExpense.amount || newExpense.amount <= 0) {
    return { allowed: false, reason: "Empty amount" };
  }

  // Duplicate check - same title + same amount + same date
  const isDuplicate = expenses.some(
    (e) => e.title === newExpense.title &&
           e.amount === newExpense.amount &&
           e.date === newExpense.date
  );

  if (isDuplicate) {
    return { allowed: false, reason: "Expense already added" };
  }

  return { allowed: true, reason: "OK" };
}