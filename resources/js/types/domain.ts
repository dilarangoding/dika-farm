

export type Rupiah = number;

export type IsoDate = string;

export type IsoInstant = string;

export type Availability = 'tersedia' | 'terbatas' | 'masa_semai' | 'habis';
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

    whatsapp: string;
    display: string;
};

export type SharedSite = {
    /** Checkout can quote shipping by itself. */
    onlineDelivery: boolean;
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
    /** Read-only in the product form: it changes on the Stok page or through transactions. */
    stock: number;
    weight_grams: number | null;
    length_cm: number | null;
    width_cm: number | null;
    height_cm: number | null;
    images: ProductImageData[];
};

export type ArticleOption = { id: number; title: string };
export type AvailabilityOption = { value: Availability; label: string };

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

    order_max_quantity: number | null;
    order_quantity_step: number;
};

export type AdminContact = {
    id: number;
    name: string;
    role: string | null;
    description: string | null;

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
