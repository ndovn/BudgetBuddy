/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TransactionCategory } from './categorize';

export interface Transaction {
  id: string;
  date: string;       // YYYY-MM-DD or standard string representation
  description: string;
  amount: number;      // positive indicates spending
  category: TransactionCategory;
}

// Default monthly budgets for university students
export const DEFAULT_BUDGETS: Record<TransactionCategory, number> = {
  Food: 300,
  Transport: 100,
  Subscriptions: 50,
  Rent: 600,
  Entertainment: 150,
  Shopping: 100,
  Other: 100,
};

const STORAGE_KEYS = {
  TRANSACTIONS: 'budget_buddy_transactions',
  BUDGETS: 'budget_buddy_budgets',
};

/**
 * Storage utility wrapper for BudgetBuddy.
 */
export const Storage = {
  /**
   * Retrieves all stored transactions.
   */
  getTransactions(): Transaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse transactions from localStorage:', e);
      return [];
    }
  },

  /**
   * Saves transactions list to storage.
   */
  setTransactions(transactions: Transaction[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save transactions to localStorage:', e);
    }
  },

  /**
   * Retrieves category budgets. Defaults to student-friendly fallback values.
   */
  getBudgets(): Record<TransactionCategory, number> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BUDGETS);
      if (data) {
        const parsed = JSON.parse(data);
        // Ensure all categories are present in the loaded object
        return { ...DEFAULT_BUDGETS, ...parsed };
      }
      return { ...DEFAULT_BUDGETS };
    } catch (e) {
      console.error('Failed to parse budgets from localStorage:', e);
      return { ...DEFAULT_BUDGETS };
    }
  },

  /**
   * Saves category budgets.
   */
  setBudgets(budgets: Record<TransactionCategory, number>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
    } catch (e) {
      console.error('Failed to save budgets to localStorage:', e);
    }
  },

  /**
   * Clears all BudgetBuddy data from storage.
   */
  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.BUDGETS);
  },
};
