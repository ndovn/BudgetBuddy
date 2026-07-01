/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Valid categories for transactions in BudgetBuddy.
 */
export type TransactionCategory =
  | 'Food'
  | 'Transport'
  | 'Subscriptions'
  | 'Rent'
  | 'Entertainment'
  | 'Shopping'
  | 'Other';

export const CATEGORIES: TransactionCategory[] = [
  'Food',
  'Transport',
  'Subscriptions',
  'Rent',
  'Entertainment',
  'Shopping',
  'Other',
];

// Map of categories to lists of keywords (case-insensitive)
const KEYWORD_RULES: Record<Exclude<TransactionCategory, 'Other'>, string[]> = {
  Food: [
    'tesco', 'sainsbury', 'asda', 'aldi', 'lidl', 'co-op', 'coop', 'morrisons', 'grocer', 'supermarket',
    'starbucks', 'costa', 'pret', 'cafe', 'coffee', 'mcdonald', 'burger', 'pizza', 'nando', 'kfc',
    'subway', 'uber eats', 'ubereats', 'deliveroo', 'just eat', 'justeat', 'canteen', 'dining', 'bakery',
    'pub', 'bar', 'grill', 'bistro', 'restaurant', 'sweet', 'candy', 'greggs', 'wasabi', 'itsu'
  ],
  Transport: [
    'bus', 'train', 'tube', 'tfl', 'underground', 'subway', 'metro', 'uber', 'lyft', 'taxi', 'cab',
    'rail', 'railcard', 'coach', 'transit', 'petrol', 'fuel', 'shell', 'bp', 'national express',
    'scooter', 'lime', 'tier', 'bolt', 'oyster'
  ],
  Subscriptions: [
    'spotify', 'netflix', 'prime', 'amazon prime', 'disney', 'apple', 'youtube', 'github', 'notion',
    'chegg', 'canva', 'gym', 'puregym', 'zoom', 'microsoft', 'office', 'adobe', 'icloud', 'medium',
    'sub', 'patreon', 'duolingo', 'membership'
  ],
  Rent: [
    'rent', 'accommodation', 'landlord', 'deposit', 'housing', 'hall', 'halls', 'unite students',
    'tenancy', 'flat', 'room', 'utility', 'bill', 'gas', 'electric', 'water', 'internet', 'broadband'
  ],
  Entertainment: [
    'cinema', 'theatre', 'theater', 'ticket', 'ticketmaster', 'gig', 'club', 'event', 'museum',
    'concert', 'bowl', 'bowling', 'arcade', 'beer', 'wine', 'liquor', 'drinks', 'board game',
    'steam', 'playstation', 'psn', 'xbox', 'nintendo', 'gaming', 'festival', 'odeon', 'vue',
    'show', 'exhibition', 'karaoke', 'party'
  ],
  Shopping: [
    'amazon', 'asos', 'zara', 'h&m', 'nike', 'adidas', 'boots', 'superdrug', 'bookstore',
    'waterstones', 'stationery', 'clothing', 'shoes', 'fashion', 'ikea', 'argos', 'ebay', 'etsy',
    'target', 'walmart', 'uniqlo', 'shein', 'temu', 'makeup', 'electronics', 'hardware', 'mall'
  ]
};

/**
 * Automatically categorizes a transaction based on its description text.
 * Matches keywords defined in rules.
 * 
 * @param description The transaction description text from bank statement
 * @returns The matched TransactionCategory, defaulting to 'Other'
 */
export function categorizeTransaction(description: string): TransactionCategory {
  if (!description) return 'Other';
  
  const text = description.toLowerCase();
  
  // Check each category's rules
  for (const category of Object.keys(KEYWORD_RULES) as Exclude<TransactionCategory, 'Other'>[]) {
    const keywords = KEYWORD_RULES[category];
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return category;
      }
    }
  }
  
  return 'Other';
}
