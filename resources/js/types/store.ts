import type { Availability, IsoInstant, Rupiah } from '@/types/domain';

export type Customer = {
    name: string;
    email: string;
    phone: string;
    address: string;
    areaId: string | null;
};

export type ShippingArea = { value: string; label: string };

export type CartItem = {
    slug: string;
    name: string;
    unit: string;
    price: Rupiah;
    quantity: number;
    /** Never negative here. */
    stock: number;
    imageUrl: string | null;
    /** Why it cannot be checked out as it is; shown to the buyer unchanged. */
    problem: string | null;
};

export type CourierRate = {
    value: string;
    courier: string;
    service: string;
    estimate: string;
    price: Rupiah;
};

export type StoreOrderStatus =
    | 'menunggu_bayar'
    | 'dibayar'
    | 'disiapkan'
    | 'siap_diambil'
    | 'dikirim'
    | 'selesai'
    | 'dibatalkan'
    | 'kedaluwarsa';

export type StoreOrder = {
    code: string;
    status: StoreOrderStatus;
    createdAt: IsoInstant;
    /** Payment deadline while waiting for payment. */
    expiresAt?: IsoInstant | null;
    refundedAt?: IsoInstant | null;
    method: 'pickup' | 'delivery';
    courier?: { name: string; service?: string } | null;
    trackingNumber?: string | null;
    recipient: { name: string; phone: string };
    address?: string | null;
    items: { name: string; quantity: number; price: Rupiah }[];
    shippingCost: Rupiah;
};

export type AdminStoreOrder = StoreOrder & {
    email: string;
    weightKg?: number;
    /** `recorded` is false for money that arrived after a cancellation. */
    payment: {
        reference: string;
        paidAt: IsoInstant;
        recorded: boolean;
    } | null;
    /** Set when an admin has to act outside the normal flow. */
    attentionNote?: string;
    note?: string;
};

export type StockMovement = {
    id: number;
    label: string;
    at: IsoInstant;
    actor: string;
    note?: string;
    delta: number;
    /** Stock after this movement. */
    balance: number;
};

export type StockItem = {
    id: number;
    name: string;
    unit: string;
    stock: number;
    availability: Availability;
    weightGrams: number | null;
    /** Newest first. */
    movements: StockMovement[];
};

export type StoreCustomerRow = {
    name: string;
    email: string;
    phone: string;
    /** Orders that have been paid. */
    paidOrders: number;
    registeredAt: IsoInstant;
};

export type Courier = { code: string; name: string; services: string };
