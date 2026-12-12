/** Shared data contracts between the Laravel backend and the Inertia pages (docs/requirements/INERTIA_CONTRACTS.md). */

/** Whole Rupiah, always an integer. */
export type Rupiah = number;
/** Asia/Jakarta calendar date, `YYYY-MM-DD`. */
export type IsoDate = string;
/** ISO-8601 UTC instant. */
export type IsoInstant = string;

export type Availability = 'tersedia' | 'terbatas' | 'masa_semai' | 'habis';
export type OrderStatus = 'disiapkan' | 'selesai' | 'dibatalkan';
/** Derived on the server; `null` for cancelled transactions. */
export type PaymentStatus = 'belum' | 'sebagian' | 'lunas';

export type Paginated<T> = {
    data: T[];
    page: { current: number; last: number; perPage: number; total: number; from: number | null; to: number | null };
};

export type AuthUser = { id: number; name: string; email: string };
export type Flash = { success?: string | null; error?: string | null };

export type PublicContact = {
    id: number;
    name: string;
    role: string | null;
    description: string | null;
    /** Normalized international number, digits only. */
    whatsapp: string;
    display: string;
};

export type SharedSite = {
    tagline: string | null;
    description: string | null;
    locationName: string | null;
    address: string | null;
    hours: string | null;
    directionsUrl: string | null;
    instagram: { handle: string; url: string } | null;
    tiktok: { handle: string; url: string } | null;
    copyright: string | null;
    contacts: PublicContact[];
};

export type ProductCardData = {
    id: number;
    slug: string;
    name: string;
    category: string;
    unit: string;
    price: Rupiah;
    availability: Availability;
    imageUrl: string | null;
};
