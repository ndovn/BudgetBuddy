/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Utensils, 
  Car, 
  Tv, 
  Home, 
  Ticket, 
  ShoppingBag, 
  HelpCircle,
  LucideProps
} from 'lucide-react';
import { TransactionCategory } from '../lib/categorize';

interface CategoryBadgeProps {
  category: TransactionCategory;
  className?: string;
  showIcon?: boolean;
}

export const CATEGORY_META: Record<
  TransactionCategory, 
  {
    label: string;
    icon: React.ComponentType<LucideProps>;
    bgClass: string;
    textClass: string;
    borderClass: string;
  }
> = {
  Food: {
    label: 'Food & Dining',
    icon: Utensils,
    bgClass: 'bg-amber-100/80',
    textClass: 'text-amber-900',
    borderClass: 'border-amber-200',
  },
  Transport: {
    label: 'Transport',
    icon: Car,
    bgClass: 'bg-purple-100/80',
    textClass: 'text-purple-900',
    borderClass: 'border-purple-200',
  },
  Subscriptions: {
    label: 'Subscriptions',
    icon: Tv,
    bgClass: 'bg-blue-100/80',
    textClass: 'text-blue-900',
    borderClass: 'border-blue-200',
  },
  Rent: {
    label: 'Rent & Housing',
    icon: Home,
    bgClass: 'bg-orange-100/80',
    textClass: 'text-orange-950',
    borderClass: 'border-orange-200',
  },
  Entertainment: {
    label: 'Entertainment',
    icon: Ticket,
    bgClass: 'bg-sky-100/80',
    textClass: 'text-sky-900',
    borderClass: 'border-sky-200',
  },
  Shopping: {
    label: 'Shopping',
    icon: ShoppingBag,
    bgClass: 'bg-rose-100/80',
    textClass: 'text-rose-900',
    borderClass: 'border-rose-200',
  },
  Other: {
    label: 'Other Spend',
    icon: HelpCircle,
    bgClass: 'bg-stone-200/80',
    textClass: 'text-stone-900',
    borderClass: 'border-stone-300',
  },
};

export default function CategoryBadge({ category, className = '', showIcon = true }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category] || CATEGORY_META.Other;
  const IconComponent = meta.icon;

  return (
    <span 
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${meta.bgClass} ${meta.textClass} ${meta.borderClass} ${className}`}
      aria-label={`Category: ${meta.label}`}
    >
      {showIcon && <IconComponent className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{category}</span>
    </span>
  );
}
