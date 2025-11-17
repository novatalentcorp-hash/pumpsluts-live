// Credit packages for purchase
export const CREDIT_PACKAGES = [
  {
    id: 'credits_100',
    name: '100 Credits',
    credits: 100,
    price: 1000, // $10.00 in cents
    priceDisplay: '$10',
    bonus: 0,
    popular: false,
  },
  {
    id: 'credits_275',
    name: '275 Credits',
    credits: 275,
    price: 2500, // $25.00 in cents
    priceDisplay: '$25',
    bonus: 25, // 10% bonus
    popular: true,
  },
  {
    id: 'credits_600',
    name: '600 Credits',
    credits: 600,
    price: 5000, // $50.00 in cents
    priceDisplay: '$50',
    bonus: 100, // 20% bonus
    popular: false,
  },
  {
    id: 'credits_1300',
    name: '1300 Credits',
    credits: 1300,
    price: 10000, // $100.00 in cents
    priceDisplay: '$100',
    bonus: 300, // 30% bonus
    popular: false,
  },
] as const;

export type CreditPackage = typeof CREDIT_PACKAGES[number];
