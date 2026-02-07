export type Step = 'quiz' | 'rewards' | 'social' | 'vsl' | 'checkout';

export interface Question {
  id: number;
  text: string;
  icon?: string; // Minimalist icon related to cleaning/consumption
  context?: string; // Short contextual line explaining why the question matters
  options: string[];
  bonus: string;
}

export interface Plan {
  id: string;
  name: string;
  price: string;
  description: string; // Used as the main subtitle below title
  footerText: string;  // Used below the price
  benefits: string[];
  featured?: boolean;  // Used for Intermediate (Most Chosen)
  isPremium?: boolean; // Used for Complete (Most Complete)
  ctaText: string;
  seal?: string;
  sealSubtext?: string;
  checkoutUrl: string;
}