export type Customer = {
    name: string;
    email: string;
    phone: string;
    address: string;
    areaId: string | null;
};

export type ShippingArea = { value: string; label: string };
