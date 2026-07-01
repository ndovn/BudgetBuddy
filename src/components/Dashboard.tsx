/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';
import { ArrowDownRight, TrendingDown, CheckCircle, Clock } from 'lucide-react';
import { Transaction } from '../lib/storage';
import { TransactionCategory, CATEGORIES } from '../lib/categorize';
import CategoryBadge, { CATEGORY_META } from './CategoryBadge';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Record<TransactionCategory, number>;
  onNavigateToTab: (tab: string) => void;
}

// Custom hex colors matching our badge system for charts
const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  Food: '#D97706',          // Amber
  Transport: '#7C3AED',     // Violet
  Subscriptions: '#2563EB', // Blue
  Rent: '#C2410C',          // Rust / Orange-brown
  Entertainment: '#0284C7', // Sky-blue
  Shopping: '#DB2777',      // Rose-pink
  Other: '#57534E',         // Stone-gray
};

export default function Dashboard({ transactions, budgets, onNavigateToTab }: DashboardProps) {
  
  // 1. Calculate overall totals
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const totalBudget = Object.values(budgets).reduce((sum, b) => sum + b, 0);
  const remainingBudget = Math.max(0, totalBudget - totalSpent);
  const budgetProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // 2. Spent this week (relative to latest transaction date in statement)
  const getSpentThisWeek = () => {
    if (transactions.length === 0) return 0;
    
    // Find latest transaction date
    const dates = transactions.map(tx => new Date(tx.date).getTime()).filter(t => !isNaN(t));
    if (dates.length === 0) return 0;
    
    const maxTime = Math.max(...dates);
    const sevenDaysAgo = maxTime - 7 * 24 * 60 * 60 * 1000;
    
    return transactions.reduce((sum, tx) => {
      const txTime = new Date(tx.date).getTime();
      if (!isNaN(txTime) && txTime >= sevenDaysAgo && txTime <= maxTime) {
        return sum + tx.amount;
      }
      return sum;
    }, 0);
  };

  const spentThisWeek = getSpentThisWeek();

  // 3. Prepare Category Pie/Donut Data
  const getCategoryChartData = () => {
    const dataMap: Record<TransactionCategory, number> = {} as any;
    CATEGORIES.forEach(c => {
      dataMap[c] = 0;
    });

    transactions.forEach(tx => {
      if (dataMap[tx.category] !== undefined) {
        dataMap[tx.category] += tx.amount;
      } else {
        dataMap.Other += tx.amount;
      }
    });

    return CATEGORIES.map(category => ({
      name: category,
      value: Math.round(dataMap[category] * 100) / 100,
      color: CATEGORY_COLORS[category]
    })).filter(item => item.value > 0);
  };

  const categoryChartData = getCategoryChartData();

  // 4. Prepare Monthly Bar Chart Data
  const getMonthlyChartData = () => {
    const monthlyMap: Record<string, number> = {};
    
    transactions.forEach(tx => {
      let monthLabel = 'Other';
      try {
        const d = new Date(tx.date);
        if (!isNaN(d.getTime())) {
          // Format as "MMM YY" e.g., "Jun 26"
          monthLabel = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
        }
      } catch (e) {
        // Fallback
      }
      monthlyMap[monthLabel] = (monthlyMap[monthLabel] || 0) + tx.amount;
    });

    // Sort months chronologically
    const sortedMonths = Object.keys(monthlyMap).sort((a, b) => {
      if (a === 'Other') return 1;
      if (b === 'Other') return -1;
      return new Date(a).getTime() - new Date(b).getTime();
    });

    return sortedMonths.map(month => ({
      month,
      amount: Math.round(monthlyMap[month] * 100) / 100,
    }));
  };

  const monthlyChartData = getMonthlyChartData();

  // 5. Get 3 most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  // Formatting currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-brand-border p-8 max-w-xl mx-auto my-10 shadow-sm animate-fade-in" id="empty-dashboard">
        <Clock className="w-12 h-12 text-brand-blue mx-auto mb-4" />
        <h3 className="font-display font-bold text-xl text-brand-brown mb-2">No Transactions Loaded</h3>
        <p className="text-brand-blue font-medium mb-6">
          Upload your bank statement CSV to populate your financial dashboard with insights.
        </p>
        <button 
          onClick={() => onNavigateToTab('upload')}
          className="px-6 py-2.5 bg-brand-brown text-white hover:bg-brand-brown/90 transition-all rounded-full font-semibold text-sm shadow-sm"
        >
          Go to Upload
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-view">
      {/* Welcome banner */}
      <div className="mb-4">
        <h2 className="font-display font-bold text-3xl text-brand-brown tracking-tight mb-1">
          Good morning, student.
        </h2>
        <p className="text-brand-blue font-medium text-sm">
          Here is how your study and living budgets are looking this period.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Spent this week */}
        <div className="bg-white p-6 rounded-2xl border border-brand-border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between min-h-[180px]">
          <div>
            <span className="text-xs font-semibold tracking-wider text-brand-blue uppercase">
              Spent this week
            </span>
            <h3 className="font-display font-bold text-3xl text-brand-brown mt-3">
              {formatCurrency(spentThisWeek)}
            </h3>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-brand-blue bg-brand-blue-soft/40 w-fit px-3 py-1.5 rounded-full">
            <TrendingDown className="w-4 h-4 text-brand-blue" aria-hidden="true" />
            <span>Refreshed from statement dates</span>
          </div>
        </div>

        {/* Card 2: Remaining budget progress */}
        <div className="bg-brand-brown p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between min-h-[180px] text-white">
          <div>
            <span className="text-xs font-semibold tracking-wider text-brand-blue-soft uppercase">
              Remaining budget
            </span>
            <h3 className="font-display font-bold text-3xl text-white mt-3">
              {formatCurrency(remainingBudget)}
            </h3>
          </div>
          <div className="mt-4 w-full">
            <div className="flex justify-between items-center text-xs font-medium text-brand-blue-soft mb-1.5">
              <span>{Math.round(budgetProgress)}% used</span>
              <span>of {formatCurrency(totalBudget)}</span>
            </div>
            <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-brand-blue-soft h-full rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100, budgetProgress)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Donut chart */}
        <div className="bg-white p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col justify-between md:col-span-2 lg:col-span-1 row-span-2">
          <div>
            <span className="text-xs font-semibold tracking-wider text-brand-blue uppercase">
              Top Categories
            </span>
          </div>

          <div className="relative flex justify-center items-center py-6 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#FDF9F2', border: '1px solid #E8DED1', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display font-bold text-2xl text-brand-brown">
                {formatCurrency(totalSpent)}
              </span>
              <span className="text-xs font-medium text-brand-blue">
                Total Period
              </span>
            </div>
          </div>

          <div className="space-y-2 mt-2 max-h-48 overflow-y-auto pr-1">
            {categoryChartData.map((item, index) => {
              const pct = totalSpent > 0 ? (item.value / totalSpent) * 100 : 0;
              return (
                <div key={index} className="flex items-center justify-between text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-brand-brown">{item.name}</span>
                  </div>
                  <span className="text-brand-blue font-semibold">{formatCurrency(item.value)} ({Math.round(pct)}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 4: Monthly comparison */}
        <div className="bg-white p-6 rounded-2xl border border-brand-border shadow-sm md:col-span-2 flex flex-col justify-between min-h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-semibold tracking-wider text-brand-blue uppercase">
              Monthly comparison
            </span>
            <button 
              onClick={() => onNavigateToTab('transactions')}
              className="text-xs font-bold text-brand-brown hover:underline flex items-center gap-1"
            >
              View all transactions
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis 
                  dataKey="month" 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#4E616C', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#4E616C', fontSize: 11, fontWeight: 500 }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  cursor={{ fill: 'rgba(78, 97, 108, 0.05)' }}
                  contentStyle={{ backgroundColor: '#FDF9F2', border: '1px solid #E8DED1', borderRadius: '12px' }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {monthlyChartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === monthlyChartData.length - 1 ? '#322214' : '#D1E6F2'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Recent Transactions list */}
      <section className="bg-white rounded-2xl border border-brand-border p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display font-bold text-lg text-brand-brown">Recent Spending</h3>
          <button 
            onClick={() => onNavigateToTab('transactions')}
            className="text-xs font-semibold text-brand-blue hover:text-brand-brown uppercase tracking-wider"
          >
            History
          </button>
        </div>

        <div className="divide-y divide-brand-border">
          {recentTransactions.map((tx) => (
            <div key={tx.id} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-bg flex items-center justify-center text-brand-brown">
                  {React.createElement(CATEGORY_META[tx.category]?.icon || CATEGORY_META.Other.icon, { className: "w-5 h-5" })}
                </div>
                <div>
                  <p className="font-semibold text-sm text-brand-brown">{tx.description}</p>
                  <p className="text-xs font-medium text-brand-blue">
                    {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CategoryBadge category={tx.category} showIcon={false} />
                <span className="font-display font-bold text-brand-brown text-sm">
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
