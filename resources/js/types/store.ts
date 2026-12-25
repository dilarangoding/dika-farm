import type { Rupiah } from '@/types/domain';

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
    stock: number;
};

export type CourierRate = {
    value: string;
    courier: string;
    service: string;
    estimate: string;
    price: Rupiah;
};
