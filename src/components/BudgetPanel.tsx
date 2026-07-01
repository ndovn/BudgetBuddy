/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, ShieldAlert, CheckSquare, Sparkles } from 'lucide-react';
import { TransactionCategory, CATEGORIES } from '../lib/categorize';
import { CATEGORY_META } from './CategoryBadge';

interface BudgetPanelProps {
  budgets: Record<TransactionCategory, number>;
  transactions: Record<TransactionCategory, number>; // spent per category
  onUpdateBudget: (category: TransactionCategory, amount: number) => void;
}

export default function BudgetPanel({ budgets, transactions, onUpdateBudget }: BudgetPanelProps) {
  
  // Calculations
  const totalBudget = Object.values(budgets).reduce((sum, b) => sum + b, 0);
  const totalSpent = Object.values(transactions).reduce((sum, s) => sum + s, 0);
  const remainingBudget = Math.max(0, totalBudget - totalSpent);
  const totalUsedPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  // Helper to determine progress bar color and status text
  const getProgressStyles = (spent: number, budget: number) => {
    if (budget <= 0) return { color: 'bg-stone-400', text: 'text-stone-500', label: 'No Budget Set' };
    const ratio = spent / budget;
    if (ratio < 0.8) {
      return { 
        color: 'bg-brand-green', 
        text: 'text-brand-green', 
        label: 'Well within budget' 
      };
    } else if (ratio <= 1.0) {
      return { 
        color: 'bg-brand-amber', 
        text: 'text-brand-amber', 
        label: 'Warning: Close to limit' 
      };
    } else {
      return { 
        color: 'bg-brand-red', 
        text: 'text-brand-red', 
        label: 'Alert: Over budget limit' 
      };
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="budgets-view">
      
      {/* Header section */}
      <section>
        <span className="text-xs font-bold text-brand-blue tracking-widest uppercase">Your Goals</span>
        <h2 className="font-display font-bold text-3xl text-brand-brown tracking-tight mt-1">Budget Tracker</h2>
        <p className="text-brand-blue font-medium text-sm mt-1">
          Stay on track with your monthly spending. Adjust limits per category on-the-fly.
        </p>
      </section>

      {/* Bento Grid: Total Summary and Goals Check card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Combined Progress Indicator */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-semibold tracking-wider text-brand-blue uppercase">
              Total Monthly Budget
            </span>
            <h3 className="font-display font-bold text-3xl text-brand-brown mt-2">
              {formatCurrency(totalBudget)}
            </h3>
          </div>

          <div className="mt-6">
            <div className="flex justify-between items-end text-sm font-medium text-brand-blue mb-1.5">
              <span>{formatCurrency(totalSpent)} spent</span>
              <span>{Math.round(totalUsedPercent)}% used</span>
            </div>
            <div className="w-full bg-brand-blue-soft/30 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-brand-blue h-full rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100, totalUsedPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Encouragement widget */}
        <div className="bg-brand-brown p-6 rounded-2xl shadow-sm text-white flex flex-col justify-between">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <Star className="w-6 h-6 text-brand-blue-soft fill-brand-blue-soft" />
          </div>
          <div className="mt-4">
            <h4 className="font-display font-semibold text-lg leading-tight">You’re doing great!</h4>
            <p className="text-xs text-brand-blue-soft font-medium mt-1">
              You have {formatCurrency(remainingBudget)} left of your total budget for the rest of the period.
            </p>
          </div>
        </div>

      </div>

      {/* Category Budget Adjustment Rails */}
      <section className="space-y-6">
        <div className="flex justify-between items-center border-b border-brand-border pb-3">
          <h3 className="font-display font-bold text-lg text-brand-brown">Categories & Spending Controls</h3>
          <span className="text-xs font-semibold text-brand-blue tracking-wide uppercase">
            Adjust Budgets
          </span>
        </div>

        <div className="space-y-4">
          {CATEGORIES.map(cat => {
            const budget = budgets[cat];
            const spent = transactions[cat] || 0;
            const progressRatio = budget > 0 ? (spent / budget) * 100 : 0;
            const status = getProgressStyles(spent, budget);
            const meta = CATEGORY_META[cat] || CATEGORY_META.Other;
            const IconComponent = meta.icon;

            return (
              <div key={cat} className="bg-white p-5 rounded-2xl border border-brand-border shadow-sm flex flex-col gap-4">
                
                {/* Meta details & budget number control */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-bg flex items-center justify-center text-brand-brown flex-shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-brand-brown">{cat}</h4>
                      <p className="text-xs font-medium text-brand-blue">{meta.label}</p>
                    </div>
                  </div>

                  {/* Controller */}
                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    <div className="text-right">
                      <div className="text-xs font-medium text-brand-blue mb-0.5">Spent vs Budget Limit</div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-brand-brown">{formatCurrency(spent)}</span>
                        <span className="text-brand-blue text-xs font-semibold">of</span>
                        <input 
                          type="number"
                          min="0"
                          max="5000"
                          step="10"
                          value={budget}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            onUpdateBudget(cat, isNaN(val) ? 0 : Math.max(0, val));
                          }}
                          className="w-20 bg-brand-bg text-center text-brand-brown border border-brand-border rounded-lg py-1 text-sm font-bold focus:outline-none focus:border-brand-brown"
                          aria-label={`Budget limit for ${cat}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress status and slider control */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className={`${status.text}`}>{status.label}</span>
                    <span className="text-brand-blue">{Math.round(progressRatio)}% used</span>
                  </div>
                  <div className="w-full bg-brand-blue-soft/30 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${status.color}`}
                      style={{ width: `${Math.min(100, progressRatio)}%` }}
                    />
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* Static Advice Banner with mock assets */}
      <section className="bg-brand-blue-soft/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center border border-brand-border/60">
        <div className="md:w-1/3 flex-shrink-0">
          <img 
            className="rounded-xl shadow-md w-full aspect-square object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC19DaXTHGk1dxE4diI-fYef7nT2B0mJVy295fE9WSpcv3kHu5XXSasB08jDE8602196hqSXF2ulKuIUI7W8wai4OnRG-p6JQkTQKTEF3CLs02W6ic6dy6qWa_IGJR7J5k0AlPfJZkoAxqkiMoERmG5OOSrWSMmusbY0uDkfBwVStlQOFuefHkaEFZyh3rXDjzE1oMh7oY00dR9tUzzJ8MkRkWeCpZ_uHN3BR2fDh2oJbbklsBEa7cyfaFLKv7GuWPnTUQ7jLblhu_l"
            alt="Editorial finance planning"
          />
        </div>
        <div className="md:w-2/3 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-brown text-white text-xs font-semibold">
            <Sparkles className="w-3 h-3" />
            <span>Smart Living</span>
          </div>
          <h4 className="font-display font-bold text-xl text-brand-brown">
            Budgeting Tip of the Month
          </h4>
          <p className="text-sm font-medium text-brand-blue leading-relaxed">
            Consider trying the <strong className="text-brand-brown">"50/30/20" student rule</strong>: allocate 50% of your allowance for fixed needs (like Rent & bills), 30% for social desires (Food & Entertainment), and 20% for emergency funds. It keeps things balanced and stress-free!
          </p>
        </div>
      </section>

    </div>
  );
}
