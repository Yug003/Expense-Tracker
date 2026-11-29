import { format, subMonths } from 'date-fns';
import { generateId } from './storage';

function buildDate(baseDate, monthsAgo, day) {
  const target = subMonths(baseDate, monthsAgo);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(day, maxDay);
  return format(new Date(target.getFullYear(), target.getMonth(), safeDay), 'yyyy-MM-dd');
}

export function createDemoTransactions(referenceDate = new Date()) {
  const nowIso = referenceDate.toISOString();

  const rawItems = [
    // Current Month (0 months ago)
    { title: 'Monthly Salary', amount: 48000, type: 'income', category: 'Salary', mAgo: 0, day: 1, paymentMethod: 'Bank Transfer', description: 'Primary monthly salary credit' },
    { title: 'Freelance UI Dashboard', amount: 9500, type: 'income', category: 'Freelance', mAgo: 0, day: 12, paymentMethod: 'Bank Transfer', description: 'Client fintech dashboard milestone' },
    { title: 'Merit Scholarship Stipend', amount: 5000, type: 'income', category: 'Scholarship', mAgo: 0, day: 6, paymentMethod: 'Bank Transfer', description: 'Monthly academic stipend' },
    { title: 'Supermarket Groceries', amount: 3450, type: 'expense', category: 'Food', mAgo: 0, day: 3, paymentMethod: 'UPI', description: 'Fresh produce, staples & household pantry' },
    { title: 'Electricity & Fiber Bill', amount: 2150, type: 'expense', category: 'Bills', mAgo: 0, day: 5, paymentMethod: 'UPI', description: 'BESCOM power + Airtel broadband' },
    { title: 'Metro & Cab Commute', amount: 1380, type: 'expense', category: 'Transportation', mAgo: 0, day: 8, paymentMethod: 'UPI', description: 'Monthly metro pass and airport cab' },
    { title: 'Winter Jacket & Footwear', amount: 4200, type: 'expense', category: 'Shopping', mAgo: 0, day: 11, paymentMethod: 'Credit Card', description: 'Seasonal wardrobe refresh' },
    { title: 'Cafe & Weekend Dinner', amount: 1650, type: 'expense', category: 'Food', mAgo: 0, day: 15, paymentMethod: 'Debit Card', description: 'Dinner with friends at Indiranagar' },
    { title: 'Online System Design Course', amount: 2499, type: 'expense', category: 'Education', mAgo: 0, day: 18, paymentMethod: 'Credit Card', description: 'Annual engineering learning subscription' },
    { title: 'Dental Checkup & Pharmacy', amount: 1450, type: 'expense', category: 'Healthcare', mAgo: 0, day: 21, paymentMethod: 'UPI', description: 'Routine dental cleaning & vitamins' },
    { title: 'IMAX Movie & Streaming', amount: 1290, type: 'expense', category: 'Entertainment', mAgo: 0, day: 24, paymentMethod: 'Credit Card', description: 'Weekend cinema & OTT renewals' },
    { title: 'Organic Bakery & Coffee', amount: 680, type: 'expense', category: 'Food', mAgo: 0, day: 27, paymentMethod: 'Cash', description: 'Artisanal coffee beans and breakfast' },

    // 1 Month Ago
    { title: 'Monthly Salary', amount: 48000, type: 'income', category: 'Salary', mAgo: 1, day: 1, paymentMethod: 'Bank Transfer', description: 'Primary monthly salary credit' },
    { title: 'Freelance React Consulting', amount: 7500, type: 'income', category: 'Freelance', mAgo: 1, day: 19, paymentMethod: 'Bank Transfer', description: 'Frontend performance audit' },
    { title: 'Monthly Groceries', amount: 4100, type: 'expense', category: 'Food', mAgo: 1, day: 4, paymentMethod: 'UPI', description: 'Weekly supermarket runs' },
    { title: 'Utility & Mobile Postpaid', amount: 2350, type: 'expense', category: 'Bills', mAgo: 1, day: 7, paymentMethod: 'UPI', description: 'Electricity, water, and mobile plan' },
    { title: 'Noise-Canceling Headphones', amount: 5400, type: 'expense', category: 'Shopping', mAgo: 1, day: 13, paymentMethod: 'Credit Card', description: 'Work-from-home audio upgrade' },
    { title: 'Fuel & Ride Shares', amount: 1750, type: 'expense', category: 'Transportation', mAgo: 1, day: 16, paymentMethod: 'Debit Card', description: 'City commute & weekend trips' },
    { title: 'Technical Books Bundle', amount: 1850, type: 'expense', category: 'Education', mAgo: 1, day: 20, paymentMethod: 'Debit Card', description: 'Software architecture paperbacks' },
    { title: 'Concert Tickets', amount: 2200, type: 'expense', category: 'Entertainment', mAgo: 1, day: 25, paymentMethod: 'UPI', description: 'Live music festival pass' },

    // 2 Months Ago
    { title: 'Monthly Salary', amount: 45000, type: 'income', category: 'Salary', mAgo: 2, day: 1, paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
    { title: 'Dividend Payout', amount: 2800, type: 'income', category: 'Investments', mAgo: 2, day: 14, paymentMethod: 'Bank Transfer', description: 'Index fund quarterly dividend' },
    { title: 'Grocery & Dining', amount: 3800, type: 'expense', category: 'Food', mAgo: 2, day: 6, paymentMethod: 'UPI', description: 'Monthly groceries and team lunch' },
    { title: 'Apartment Maintenance & Power', amount: 2600, type: 'expense', category: 'Bills', mAgo: 2, day: 9, paymentMethod: 'Bank Transfer', description: 'Utilities and society dues' },
    { title: 'Running Shoes', amount: 3600, type: 'expense', category: 'Shopping', mAgo: 2, day: 17, paymentMethod: 'Credit Card', description: 'Marathon training footwear' },
    { title: 'Annual Health Panel', amount: 1900, type: 'expense', category: 'Healthcare', mAgo: 2, day: 22, paymentMethod: 'Debit Card', description: 'Preventive bloodwork screening' },

    // 3 Months Ago
    { title: 'Monthly Salary', amount: 45000, type: 'income', category: 'Salary', mAgo: 3, day: 1, paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
    { title: 'Freelance Landing Page', amount: 6000, type: 'income', category: 'Freelance', mAgo: 3, day: 18, paymentMethod: 'UPI', description: 'SaaS marketing page build' },
    { title: 'Groceries & Meal Prep', amount: 3600, type: 'expense', category: 'Food', mAgo: 3, day: 5, paymentMethod: 'UPI', description: 'Monthly food essentials' },
    { title: 'Electricity & Internet', amount: 2100, type: 'expense', category: 'Bills', mAgo: 3, day: 8, paymentMethod: 'UPI', description: 'Monthly utilities' },
    { title: 'Intercity Train & Metro', amount: 2150, type: 'expense', category: 'Transportation', mAgo: 3, day: 15, paymentMethod: 'Credit Card', description: 'Weekend family visit travel' },
    { title: 'Gift for Sister', amount: 2500, type: 'expense', category: 'Others', mAgo: 3, day: 24, paymentMethod: 'UPI', description: 'Birthday gift voucher' },

    // 4 Months Ago
    { title: 'Monthly Salary', amount: 45000, type: 'income', category: 'Salary', mAgo: 4, day: 1, paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
    { title: 'Food & Dining Out', amount: 4250, type: 'expense', category: 'Food', mAgo: 4, day: 9, paymentMethod: 'Debit Card', description: 'Groceries and weekend restaurants' },
    { title: 'Utility Bills', amount: 2250, type: 'expense', category: 'Bills', mAgo: 4, day: 11, paymentMethod: 'UPI', description: 'Power & broadband' },
    { title: 'Certification Exam Fee', amount: 3200, type: 'expense', category: 'Education', mAgo: 4, day: 19, paymentMethod: 'Credit Card', description: 'Cloud developer certification' },
    { title: 'Gaming & Cinema', amount: 1600, type: 'expense', category: 'Entertainment', mAgo: 4, day: 23, paymentMethod: 'UPI', description: 'Weekend leisure' },

    // 5 Months Ago
    { title: 'Monthly Salary', amount: 42000, type: 'income', category: 'Salary', mAgo: 5, day: 1, paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
    { title: 'Scholarship Grant', amount: 5000, type: 'income', category: 'Scholarship', mAgo: 5, day: 10, paymentMethod: 'Bank Transfer', description: 'Academic excellence grant' },
    { title: 'Groceries & Essentials', amount: 3500, type: 'expense', category: 'Food', mAgo: 5, day: 6, paymentMethod: 'UPI', description: 'Monthly kitchen groceries' },
    { title: 'Utilities & Bills', amount: 2050, type: 'expense', category: 'Bills', mAgo: 5, day: 12, paymentMethod: 'UPI', description: 'Electricity and mobile' },
    { title: 'Ergonomic Desk Lamp', amount: 2400, type: 'expense', category: 'Shopping', mAgo: 5, day: 20, paymentMethod: 'Debit Card', description: 'Study desk setup' },
    { title: 'Local Commute', amount: 1250, type: 'expense', category: 'Transportation', mAgo: 5, day: 26, paymentMethod: 'Cash', description: 'Metro and auto rides' },
  ];

  return rawItems.map((item) => ({
    id: generateId('txn'),
    title: item.title,
    amount: item.amount,
    type: item.type,
    category: item.category,
    date: buildDate(referenceDate, item.mAgo, item.day),
    paymentMethod: item.paymentMethod,
    description: item.description,
    createdAt: nowIso,
  }));
}

export function createDemoBudgets(referenceDate = new Date()) {
  const month = referenceDate.getMonth() + 1;
  const year = referenceDate.getFullYear();
  const nowIso = referenceDate.toISOString();

  const items = [
    { category: 'Food', amount: 8000 },
    { category: 'Shopping', amount: 5000 },
    { category: 'Bills', amount: 4000 },
    { category: 'Transportation', amount: 3000 },
    { category: 'Education', amount: 3500 },
    { category: 'Entertainment', amount: 2500 },
    { category: 'Healthcare', amount: 2500 },
  ];

  return items.map((item) => ({
    id: generateId('bgt'),
    category: item.category,
    amount: item.amount,
    month,
    year,
    createdAt: nowIso,
  }));
}
