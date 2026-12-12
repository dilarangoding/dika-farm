import { catalog, expenses, sales, transactions } from '@/routes/admin';

/** Destinations of the Dashboard actions. */
export const dashboardDestinations: {
    sales?: string;
    transactions?: string;
    expenses?: string;
    catalog?: string;
} = {
    sales: sales().url,
    transactions: transactions().url,
    expenses: expenses().url,
    catalog: catalog().url,
};
