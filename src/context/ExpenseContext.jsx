import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { DEFAULT_PREFERENCES, DEFAULT_PROFILE } from '../utils/constants';
import { createDemoBudgets, createDemoTransactions } from '../utils/demoData';
import {
  generateId,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from '../utils/storage';
import { calculateBudgetMetrics, parseTransactionDate } from '../utils/calculations';

export const ExpenseContext = createContext(null);

function getInitialTransactions() {
  const { exists, data } = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, null);
  if (exists && Array.isArray(data)) {
    return data;
  }
  const demo = createDemoTransactions(new Date());
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, demo);
  return demo;
}

function getInitialBudgets() {
  const { exists, data } = loadFromStorage(STORAGE_KEYS.BUDGETS, null);
  if (exists && Array.isArray(data)) {
    return data;
  }
  const demo = createDemoBudgets(new Date());
  saveToStorage(STORAGE_KEYS.BUDGETS, demo);
  return demo;
}

function getInitialProfile() {
  const { exists, data } = loadFromStorage(STORAGE_KEYS.PROFILE, null);
  if (exists && data && typeof data === 'object') {
    return { ...DEFAULT_PROFILE, ...data };
  }
  saveToStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
  return DEFAULT_PROFILE;
}

function getInitialPreferences() {
  const { exists, data } = loadFromStorage(STORAGE_KEYS.PREFERENCES, null);
  if (exists && data && typeof data === 'object') {
    return { ...DEFAULT_PREFERENCES, ...data };
  }
  saveToStorage(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
  return DEFAULT_PREFERENCES;
}

export function ExpenseProvider({ children }) {
  const now = new Date();

  const [transactions, setTransactions] = useState(getInitialTransactions);
  const [budgets, setBudgets] = useState(getInitialBudgets);
  const [profile, setProfile] = useState(getInitialProfile);
  const [preferences, setPreferences] = useState(getInitialPreferences);
  const [selectedPeriod, setSelectedPeriod] = useState({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });

  // Sync theme class on document root
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Persist slices to localStorage automatically
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  }, [transactions]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BUDGETS, budgets);
  }, [budgets]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PREFERENCES, preferences);
  }, [preferences]);

  const addTransaction = useCallback(
    (payload) => {
      const newTx = {
        id: generateId('txn'),
        title: payload.title.trim(),
        amount: Number(payload.amount),
        type: payload.type,
        category: payload.category,
        date: payload.date,
        paymentMethod: payload.paymentMethod,
        description: (payload.description || '').trim(),
        createdAt: new Date().toISOString(),
      };

      const updatedTransactions = [newTx, ...transactions];
      setTransactions(updatedTransactions);

      // Trigger frontend budget alert if an expense pushes a category over 70% / 90% / 100%
      if (newTx.type === 'expense') {
        const txDate = parseTransactionDate(newTx.date);
        if (txDate) {
          const metrics = calculateBudgetMetrics(
            budgets,
            updatedTransactions,
            txDate.getMonth() + 1,
            txDate.getFullYear()
          );
          const matchedBudget = metrics.categoryBudgets.find(
            (b) => b.category === newTx.category
          );
          if (matchedBudget) {
            if (matchedBudget.utilization > 100) {
              toast.error(
                `${newTx.category} budget exceeded (${matchedBudget.utilization.toFixed(0)}%)!`,
                { duration: 4500 }
              );
            } else if (matchedBudget.utilization > 90) {
              toast(
                `Critical: ${newTx.category} budget at ${matchedBudget.utilization.toFixed(0)}%`,
                { icon: '⚠️', duration: 4000 }
              );
            }
          }
        }
      }

      toast.success('Transaction added successfully');
      return newTx;
    },
    [transactions, budgets]
  );

  const updateTransaction = useCallback((id, updates) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              ...updates,
              title: (updates.title ?? tx.title).trim(),
              amount: Number(updates.amount ?? tx.amount),
              description: (updates.description ?? tx.description ?? '').trim(),
            }
          : tx
      )
    );
    toast.success('Transaction updated');
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    toast.success('Transaction deleted');
  }, []);

  const addBudget = useCallback((payload) => {
    const newBudget = {
      id: generateId('bgt'),
      category: payload.category,
      amount: Number(payload.amount),
      month: Number(payload.month),
      year: Number(payload.year),
      createdAt: new Date().toISOString(),
    };

    setBudgets((prev) => {
      const duplicate = prev.find(
        (b) =>
          b.category === newBudget.category &&
          Number(b.month) === newBudget.month &&
          Number(b.year) === newBudget.year
      );
      if (duplicate) {
        return prev.map((b) =>
          b.id === duplicate.id ? { ...b, amount: newBudget.amount } : b
        );
      }
      return [...prev, newBudget];
    });

    toast.success(`Budget saved for ${payload.category}`);
    return newBudget;
  }, []);

  const updateBudget = useCallback((id, updates) => {
    setBudgets((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              ...updates,
              amount: Number(updates.amount ?? b.amount),
              month: Number(updates.month ?? b.month),
              year: Number(updates.year ?? b.year),
            }
          : b
      )
    );
    toast.success('Budget updated');
  }, []);

  const deleteBudget = useCallback((id) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    toast.success('Budget removed');
  }, []);

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      if (updates.name) {
        const parts = updates.name.trim().split(/\s+/).filter(Boolean);
        next.initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : (parts[0]?.slice(0, 2) || 'U').toUpperCase();
      }
      return next;
    });
    toast.success('Profile updated');
  }, []);

  const updatePreferences = useCallback((updates) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
    if (updates.theme) {
      toast.success(`Switched to ${updates.theme} mode`);
    } else {
      toast.success('Preferences saved');
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    toast.success('All transaction data cleared');
  }, []);

  const resetToDemoData = useCallback(() => {
    const demoTx = createDemoTransactions(new Date());
    const demoBudgets = createDemoBudgets(new Date());
    setTransactions(demoTx);
    setBudgets(demoBudgets);
    setSelectedPeriod({
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    });
    toast.success('Demo data restored');
  }, []);

  const importApplicationData = useCallback((rawData) => {
    if (!rawData || typeof rawData !== 'object') {
      toast.error('Invalid JSON backup structure');
      return false;
    }

    if (!Array.isArray(rawData.transactions)) {
      toast.error('Backup must contain a valid transactions array');
      return false;
    }

    const sanitizedTransactions = rawData.transactions
      .filter((tx) => tx && tx.title && Number(tx.amount) > 0 && tx.type && tx.date)
      .map((tx) => ({
        id: tx.id || generateId('txn'),
        title: String(tx.title).trim(),
        amount: Number(tx.amount),
        type: tx.type === 'income' ? 'income' : 'expense',
        category: tx.category || 'Others',
        date: tx.date,
        paymentMethod: tx.paymentMethod || 'UPI',
        description: tx.description ? String(tx.description) : '',
        createdAt: tx.createdAt || new Date().toISOString(),
      }));

    setTransactions(sanitizedTransactions);

    if (Array.isArray(rawData.budgets)) {
      const sanitizedBudgets = rawData.budgets
        .filter((b) => b && b.category && Number(b.amount) > 0)
        .map((b) => ({
          id: b.id || generateId('bgt'),
          category: b.category,
          amount: Number(b.amount),
          month: Number(b.month) || new Date().getMonth() + 1,
          year: Number(b.year) || new Date().getFullYear(),
          createdAt: b.createdAt || new Date().toISOString(),
        }));
      setBudgets(sanitizedBudgets);
    }

    if (rawData.profile && typeof rawData.profile === 'object') {
      setProfile((prev) => ({ ...prev, ...rawData.profile }));
    }

    if (rawData.preferences && typeof rawData.preferences === 'object') {
      setPreferences((prev) => ({ ...prev, ...rawData.preferences }));
    }

    toast.success(`Imported ${sanitizedTransactions.length} transactions`);
    return true;
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      budgets,
      profile,
      preferences,
      selectedPeriod,
      setSelectedPeriod,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      updateProfile,
      updatePreferences,
      toggleTheme,
      clearAllTransactions,
      resetToDemoData,
      importApplicationData,
    }),
    [
      transactions,
      budgets,
      profile,
      preferences,
      selectedPeriod,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      updateProfile,
      updatePreferences,
      toggleTheme,
      clearAllTransactions,
      resetToDemoData,
      importApplicationData,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}
