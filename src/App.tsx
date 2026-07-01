/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ReceiptText, Wallet, UploadCloud, RotateCcw, Bell } from 'lucide-react';
import { Storage, Transaction, DEFAULT_BUDGETS } from './lib/storage';
import { TransactionCategory } from './lib/categorize';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import TransactionTable from './components/TransactionTable';
import BudgetPanel from './components/BudgetPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('upload');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Record<TransactionCategory, number>>(DEFAULT_BUDGETS);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);

  // 1. Initial State Load on component mount
  useEffect(() => {
    const loadedTransactions = Storage.getTransactions();
    const loadedBudgets = Storage.getBudgets();
    
    setTransactions(loadedTransactions);
    setBudgets(loadedBudgets);

    // If transactions are loaded, start on the Dashboard. Otherwise, prompt upload.
    if (loadedTransactions.length > 0) {
      setActiveTab('dashboard');
    } else {
      setActiveTab('upload');
    }
  }, []);

  // 2. Data handlers
  const handleDataParsed = (newTransactions: Transaction[]) => {
    // Append or replace? Let's append to existing transactions to support cumulative files,
    // or let them start fresh if they cleared.
    const merged = [...transactions, ...newTransactions];
    setTransactions(merged);
    Storage.setTransactions(merged);
    setActiveTab('dashboard'); // Auto-switch to dashboard on successful upload
  };

  const handleUpdateCategory = (id: string, newCategory: TransactionCategory) => {
    const updated = transactions.map(tx => {
      if (tx.id === id) {
        return { ...tx, category: newCategory };
      }
      return tx;
    });
    setTransactions(updated);
    Storage.setTransactions(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    const filtered = transactions.filter(tx => tx.id !== id);
    setTransactions(filtered);
    Storage.setTransactions(filtered);
    
    // If we have deleted all transactions, route back to upload
    if (filtered.length === 0) {
      setActiveTab('upload');
    }
  };

  const handleUpdateBudget = (category: TransactionCategory, amount: number) => {
    const updatedBudgets = { ...budgets, [category]: amount };
    setBudgets(updatedBudgets);
    Storage.setBudgets(updatedBudgets);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all your transactions and reset budgets? This action cannot be undone.')) {
      Storage.clearAll();
      setTransactions([]);
      setBudgets(DEFAULT_BUDGETS);
      setActiveTab('upload');
    }
  };

  // 3. Compute actual spending per category for budgets progress calculation
  const getSpendingPerCategory = (): Record<TransactionCategory, number> => {
    const map: Record<TransactionCategory, number> = {} as any;
    transactions.forEach(tx => {
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    });
    return map;
  };

  const spendingPerCategory = getSpendingPerCategory();

  // 4. Compute warnings/alerts for active budgets
  const getNotifications = () => {
    const list: { id: string; category: TransactionCategory; type: 'warning' | 'alert'; message: string; ratio: number }[] = [];
    
    const categoriesList = Object.keys(budgets) as TransactionCategory[];
    categoriesList.forEach(cat => {
      const budget = budgets[cat];
      const spent = spendingPerCategory[cat] || 0;
      if (budget > 0) {
        const ratio = spent / budget;
        if (ratio > 1.0) {
          list.push({
            id: `alert-${cat}`,
            category: cat,
            type: 'alert',
            message: `Over limit! You spent $${spent.toFixed(2)} of your $${budget.toFixed(2)} limit.`,
            ratio
          });
        } else if (ratio >= 0.80) {
          list.push({
            id: `warning-${cat}`,
            category: cat,
            type: 'warning',
            message: `Approaching limit! You spent $${spent.toFixed(2)} (${Math.round(ratio * 100)}%) of your $${budget.toFixed(2)} limit.`,
            ratio
          });
        }
      }
    });

    return list;
  };

  const notifications = getNotifications();
  const alertCount = notifications.length;

  // Navigation Links array for header and mobile tabs
  const navTabs = [
    { id: 'upload', label: 'Upload', icon: UploadCloud },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    { id: 'budgets', label: 'Budgets', icon: Wallet },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-6" id="app-shell">
      
      {/* Editorial Header / Top Navigation Bar */}
      <header className="w-full sticky top-0 z-50 bg-brand-card/95 backdrop-blur-md border-b border-brand-border/80 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-brand-bg flex-shrink-0">
            <img 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-lzhhf5e3Jc-ZbkJfv-S81dAwqhxWHc364TQ869Sy0HO0ihWM6sWRLKGBSu01UjlYMgoFxrshFNdxxMKugfjfTPGNjMrD3YSfS2vy_WLydzGLfO7kwyxgPSZ_pi1Xue4JtmPtMOt-1mwA_tRCW5503SqEIJyDmsZXWjOfjdEQGHEFLZIKfEzVbjZTGLCeHmZVFf6G6L8VsgrvbYpmtnhYygXwVk7q6EswVIjlT9NVy8FjdiFmmrEXVU6TtQyi6Y56wKKrmaVZqk3I" 
              alt="Profile of university student"
            />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-brand-brown tracking-tight leading-tight">
              BudgetBuddy
            </h1>
            <span className="text-[10px] font-bold text-brand-blue tracking-widest uppercase block mt-0.5">
              University Budgeting
            </span>
          </div>
        </div>

        {/* Desktop tab links */}
        <nav className="hidden md:flex items-center gap-1 bg-brand-bg p-1 rounded-full border border-brand-border">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-brand-brown text-white shadow-sm' 
                    : 'text-brand-blue hover:text-brand-brown hover:bg-brand-card/60'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          {/* Reset button */}
          {transactions.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-brand-border hover:bg-red-50 text-xs font-bold text-brand-blue hover:text-brand-red transition-all cursor-pointer"
              title="Clear all stored data"
              aria-label="Clear all stored statement data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear Data</span>
            </button>
          )}

          {/* Alert notifications icon with working interactive dropdown */}
          <div className="relative" id="notifications-wrapper">
            <button 
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className={`w-10 h-10 flex items-center justify-center rounded-full border transition-all cursor-pointer relative ${
                isNotificationOpen ? 'bg-brand-brown border-brand-brown text-white' : 'bg-white border-brand-border text-brand-brown hover:bg-brand-bg'
              }`}
              aria-label={`${alertCount} active alerts`}
            >
              <Bell className={`w-4 h-4 ${isNotificationOpen ? 'text-white' : 'text-brand-brown'}`} />
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-red text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                  {alertCount}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <div 
                className="absolute right-0 top-12 mt-2 w-80 bg-white border border-brand-border rounded-2xl p-4 shadow-xl z-50 animate-fade-in text-brand-brown text-left"
                role="dialog"
                aria-label="Budget Notifications"
              >
                <div className="flex justify-between items-center border-b border-brand-border pb-2.5 mb-3">
                  <h3 className="font-display font-bold text-sm text-brand-brown">Budget Notifications</h3>
                  <span className="text-[10px] font-bold text-brand-blue uppercase tracking-wider">
                    {alertCount} active
                  </span>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs font-semibold text-brand-blue flex flex-col items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-50 text-brand-green flex items-center justify-center font-bold">
                        ✓
                      </div>
                      <p>All budgets are well under control (&lt; 80%)!</p>
                      <p className="text-[10px] text-brand-blue/60 font-medium">Upload statements to see real-time updates.</p>
                    </div>
                  ) : (
                    notifications.map(n => {
                      const isAlert = n.type === 'alert';
                      return (
                        <div 
                          key={n.id} 
                          className={`p-3 rounded-xl border text-xs leading-relaxed font-medium ${
                            isAlert 
                              ? 'bg-red-50/50 border-red-200 text-brand-red' 
                              : 'bg-amber-50/50 border-amber-200 text-amber-950'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1 font-bold uppercase tracking-wider text-[9px]">
                            <span>{n.category}</span>
                            <span className={isAlert ? 'text-brand-red' : 'text-brand-amber'}>
                              {isAlert ? 'Over Budget' : 'Warning'}
                            </span>
                          </div>
                          <p>{n.message}</p>
                          <div className="w-full bg-black/5 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${isAlert ? 'bg-brand-red' : 'bg-brand-amber'}`} 
                              style={{ width: `${Math.min(100, n.ratio * 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Canvas Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-8 flex-grow">
        {activeTab === 'upload' && (
          <FileUpload onDataParsed={handleDataParsed} />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard 
            transactions={transactions} 
            budgets={budgets} 
            onNavigateToTab={(tab) => setActiveTab(tab)} 
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionTable 
            transactions={transactions} 
            onUpdateCategory={handleUpdateCategory} 
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetPanel 
            budgets={budgets} 
            transactions={spendingPerCategory} 
            onUpdateBudget={handleUpdateBudget}
          />
        )}
      </main>

      {/* Mobile Sticky Tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-brand-card/95 backdrop-blur-md border-t border-brand-border px-6 py-2 shadow-lg rounded-t-2xl">
        <div className="flex justify-around items-center">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                  isActive 
                    ? 'text-brand-brown font-bold' 
                    : 'text-brand-blue opacity-60 hover:opacity-100'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] tracking-wide">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
