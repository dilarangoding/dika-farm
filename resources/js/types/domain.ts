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
    page: {
        current: number;
        last: number;
        perPage: number;
        total: number;
        from: number | null;
        to: number | null;
    };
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

/** Admin · Katalog bibit list row (`admin/catalog`). */
export type CatalogListItem = {
    id: number;
    slug: string;
    name: string;
    category: string;
    price: Rupiah;
    availability: Availability;
    isListed: boolean;
    isFeatured: boolean;
    updatedAt: IsoInstant;
};

export type ProductImageData = {
    id: number;
    url: string;
    alt: string | null;
    position: number;
};

/** Product as served to the admin form (`admin/catalog-edit`); snake_case matches the save payload. */
export type AdminProduct = {
    id: number;
    slug: string;
    name: string;
    category: string;
    latin_name: string | null;
    age_text: string | null;
    height_text: string | null;
    polybag_size: string | null;
    short_description: string | null;
    description: string | null;
    benefit: string | null;
    traits: string | null;
    unit: string;
    base_price: Rupiah;
    availability: Availability;
    is_listed: boolean;
    is_featured: boolean;
    show_bulk_whatsapp: boolean;
    care_article_id: number | null;
    images: ProductImageData[];
};

export type ArticleOption = { id: number; title: string };
export type AvailabilityOption = { value: Availability; label: string };

/** Business settings as served by `admin/contact-settings` (snake_case, nullable text). */
export type AdminBusinessSettings = {
    tagline: string | null;
    description: string | null;
    location_name: string | null;
    address: string | null;
    hours_text: string | null;
    directions_url: string | null;
    instagram_handle: string | null;
    tiktok_handle: string | null;
    copyright: string | null;
    opening_message_template: string | null;
    order_message_template: string | null;
    order_min_quantity: number;
    /** `null` means unlimited. */
    order_max_quantity: number | null;
    order_quantity_step: number;
};

export type AdminContact = {
    id: number;
    name: string;
    role: string | null;
    description: string | null;
    /** Normalized international number, digits only; `null` until a number is entered. */
    whatsapp: string | null;
    display: string | null;
    isActive: boolean;
};

export type ProductDetailData = ProductCardData & {
    latinName: string | null;
    ageText: string | null;
    heightText: string | null;
    polybagSize: string | null;
    shortDescription: string | null;
    benefit: string | null;
    traits: string | null;
    /** Paragraphs, already split on the server. */
    description: string[];
    images: { url: string; alt: string }[];
    showBulkWhatsApp: boolean;
    careArticle: { slug: string; title: string } | null;
};

export type OrderProductOption = {
    id: number;
    slug: string;
    name: string;
    unit: string;
    price: Rupiah;
    availability: Availability;
};

export type OrderQuantityRules = {
    min: number;
    max: number | null;
    step: number;
};
