/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, ArrowUpDown, ChevronDown, Trash2 } from 'lucide-react';
import { Transaction } from '../lib/storage';
import { TransactionCategory, CATEGORIES } from '../lib/categorize';
import { CATEGORY_META } from './CategoryBadge';

interface TransactionTableProps {
  transactions: Transaction[];
  onUpdateCategory: (id: string, newCategory: TransactionCategory) => void;
  onDeleteTransaction: (id: string) => void;
}

type SortField = 'date' | 'amount';
type SortOrder = 'asc' | 'desc';

export default function TransactionTable({ 
  transactions, 
  onUpdateCategory, 
  onDeleteTransaction 
}: TransactionTableProps) {
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Handle Sort Toggle
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filter & Sort logic
  const filteredAndSortedTransactions = transactions
    .filter(tx => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        tx.description.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query) ||
        tx.date.includes(query) ||
        tx.amount.toString().includes(query);
      
      const matchesCategory = 
        selectedCategoryFilter === 'All' || 
        tx.category === selectedCategoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'amount') {
        comparison = a.amount - b.amount;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="transactions-view">
      {/* View Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-blue tracking-widest uppercase">History</span>
          <h2 className="font-display font-bold text-3xl text-brand-brown tracking-tight mt-1">Transactions</h2>
        </div>

        {/* Filters and search container */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {/* Search bar */}
          <div className="relative flex-grow sm:w-64">
            <input 
              type="text"
              placeholder="Search description, amount..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-brand-border rounded-full pl-10 pr-4 py-2 text-sm text-brand-brown placeholder-brand-blue font-medium focus:outline-none focus:border-brand-brown"
              aria-label="Search transactions"
            />
            <Search className="w-4 h-4 text-brand-blue absolute left-3.5 top-3" aria-hidden="true" />
          </div>

          {/* Category Quick Filter */}
          <div className="relative">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="appearance-none bg-white border border-brand-border rounded-full px-5 py-2 pr-10 text-sm font-semibold text-brand-brown focus:outline-none focus:border-brand-brown"
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-brand-blue absolute right-4 top-3 pointer-events-none" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Sorting buttons */}
      <div className="flex gap-2 justify-end text-xs font-semibold">
        <button 
          onClick={() => handleSort('date')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border ${sortField === 'date' ? 'bg-brand-brown text-white border-brand-brown' : 'bg-white text-brand-brown border-brand-border'}`}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Sort by Date ({sortField === 'date' && sortOrder === 'asc' ? 'Oldest' : 'Latest'})</span>
        </button>
        <button 
          onClick={() => handleSort('amount')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border ${sortField === 'amount' ? 'bg-brand-brown text-white border-brand-brown' : 'bg-white text-brand-brown border-brand-border'}`}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Sort by Amount ({sortField === 'amount' && sortOrder === 'asc' ? 'Low' : 'High'})</span>
        </button>
      </div>

      {/* List Container */}
      <div className="bg-brand-card rounded-2xl border border-brand-border overflow-hidden soft-shadow">
        
        {/* Table Header (Desktop only) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 border-b border-brand-border bg-brand-bg/50 font-semibold text-xs tracking-wider text-brand-blue uppercase">
          <div className="col-span-5">Description</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-3">Category (Click to Edit)</div>
          <div className="col-span-2 text-right">Amount</div>
        </div>

        {/* Transaction Rows */}
        {filteredAndSortedTransactions.length === 0 ? (
          <div className="p-12 text-center text-brand-blue font-medium">
            No matching transactions found.
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
            {filteredAndSortedTransactions.map((tx) => {
              const meta = CATEGORY_META[tx.category] || CATEGORY_META.Other;
              const IconComponent = meta.icon;

              return (
                <div 
                  key={tx.id}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 md:gap-4 px-6 py-4 hover:bg-brand-bg/20 transition-colors"
                >
                  {/* Left Side: Description / Icon */}
                  <div className="col-span-1 md:col-span-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-blue-soft/50 flex items-center justify-center text-brand-brown flex-shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-brand-brown truncate">{tx.description}</p>
                      {/* Mobile sub-label */}
                      <p className="md:hidden text-xs font-medium text-brand-blue mt-0.5">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {tx.category}
                      </p>
                    </div>
                  </div>

                  {/* Desktop Date */}
                  <div className="hidden md:block col-span-2 text-sm text-brand-blue font-medium">
                    {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>

                  {/* Category dropdown selector */}
                  <div className="col-span-1 md:col-span-3 flex items-center gap-2">
                    <div className="relative">
                      <select
                        value={tx.category}
                        onChange={(e) => onUpdateCategory(tx.id, e.target.value as TransactionCategory)}
                        className={`appearance-none font-semibold text-xs border rounded-full px-4 py-1.5 pr-8 transition-colors ${meta.bgClass} ${meta.textClass} ${meta.borderClass} hover:opacity-90 focus:outline-none cursor-pointer`}
                        aria-label={`Change category for ${tx.description}`}
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className={`w-3.5 h-3.5 absolute right-2.5 top-2 pointer-events-none ${meta.textClass}`} aria-hidden="true" />
                    </div>
                  </div>

                  {/* Right Side: Amount and Delete */}
                  <div className="col-span-1 md:col-span-2 flex items-center justify-between md:justify-end gap-4 mt-2 md:mt-0">
                    <div className="md:text-right">
                      <p className="font-display font-bold text-sm md:text-base text-brand-brown">
                        {formatCurrency(tx.amount)}
                      </p>
                    </div>
                    
                    {/* Delete action button */}
                    <button
                      onClick={() => onDeleteTransaction(tx.id)}
                      className="p-1.5 rounded-full hover:bg-red-50 text-brand-blue hover:text-brand-red transition-all cursor-pointer active:scale-90"
                      aria-label={`Delete transaction ${tx.description}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
