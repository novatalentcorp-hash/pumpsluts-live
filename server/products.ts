// Credit packages for purchase
export const CREDIT_PACKAGES = [
  {
    id: 'credits_100',
    name: '100 Credits',
    credits: 100,
    price: 100, // $1.00 in cents
    priceDisplay: '$1',
    bonus: 0,
    popular: false,
  },
  {
    id: 'credits_1000',
    name: '1000 Credits',
    credits: 1000,
    price: 900, // $9.00 in cents
    priceDisplay: '$9',
    bonus: 0,
    popular: true,
  },
  {
    id: 'credits_5000',
    name: '5000 Credits',
    credits: 5000,
    price: 4000, // $40.00 in cents
    priceDisplay: '$40',
    bonus: 1000, // 20% bonus
    popular: false,
  },
  {
    id: 'credits_10000',
    name: '10000 Credits',
    credits: 10000,
    price: 7500, // $75.00 in cents
    priceDisplay: '$75',
    bonus: 2500, // 25% bonus
    popular: false,
  },
] as const;

export type CreditPackage = typeof CREDIT_PACKAGES[number];
