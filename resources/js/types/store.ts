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
    courierCode: string;
    serviceCode: string;
    courier: string;
    service: string;
    estimate: string;
    price: Rupiah;
};

export type ShippingRates = {
    options: CourierRate[];
    /** Why there is no option, in words for the buyer. */
    message: string | null;
};

export type DeliveryRecipient = {
    name: string;
    phone: string;
    address: string;
    areaLabel: string | null;
    /** Both the street address and a district inside Java. */
    isComplete: boolean;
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

export type AdminOrderRow = {
    code: string;
    status: StoreOrderStatus;
    createdAt: IsoInstant;
    method: StoreOrder['method'];
    buyer: string;
    phone: string | null;
    items: StoreOrder['items'];
    total: Rupiah;
    /** Set when an admin has to act outside the normal flow. */
    attentionNote: string | null;
};

export type AdminOrderFilter =
    | 'semua'
    | 'dibayar'
    | 'disiapkan'
    | 'menunggu'
    | 'perhatian';

export type AdminStoreOrder = StoreOrder & {
    id: number;
    email: string | null;
    /** As stored, for the WhatsApp link. */
    whatsappPhone: string | null;
    weightKg: number | null;
    note: string | null;
    attentionNote: string | null;
    /** `recorded` is false for money that arrived after a cancellation. */
    payment: {
        reference: string | null;
        paidAt: IsoInstant | null;
        recorded: boolean;
    } | null;
    /** What a cancellation has to return to the buyer. */
    refundAmount: Rupiah;
    canCancel: boolean;
    cancellation: {
        at: IsoInstant | null;
        by: string | null;
        reason: string | null;
    } | null;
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
    phone: string | null;
    /** As stored, for the WhatsApp link. */
    whatsappPhone: string;
    /** Orders that have been paid. */
    paidOrders: number;
    registeredAt: IsoInstant;
};

export type Courier = { code: string; name: string; services: string };
