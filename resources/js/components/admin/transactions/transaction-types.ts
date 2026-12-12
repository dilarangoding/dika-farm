import type {
    Availability,
    IsoDate,
    IsoInstant,
    OrderStatus,
    Paginated,
    PaymentStatus,
    Rupiah,
} from '@/types/domain';

/** Contracts of the sales / transactions pages (docs/requirements/INERTIA_CONTRACTS.md §3; props of `TransactionController` and `SaleController`). */
export type ReceivingMethod = 'pickup' | 'delivery';

/** Product choice of the sale form (`SaleController::create`, `TransactionController::edit`). */
export type SaleProductOption = {
    id: number;
    name: string;
    unit: string;
    price: Rupiah;
    availability: Availability;
    /** Only sent to the edit page: archived products stay selectable for existing lines. */
    archived?: boolean;
};

export type TransactionRowItem = {
    product: string;
    quantity: number;
    unit: string;
};

/** One row of Riwayat transaksi (`TransactionController::row()`). */
export type TransactionRow = {
    id: number;
    date: IsoDate;
    buyer: string;
    /** Already display-formatted. */
    phone: string | null;
    items: TransactionRowItem[];
    receiving: ReceivingMethod;
    total: Rupiah;
    paid: Rupiah;
    outstanding: Rupiah;
    /** `null` when the transaction is cancelled. */
    paymentStatus: PaymentStatus | null;
    orderStatus: OrderStatus;
};

export type HistoryStatus = 'semua' | PaymentStatus;
export type TransactionFilters = {
    q: string;
    status: HistoryStatus;
    month: string;
};
export type TransactionCounts = Record<HistoryStatus, number>;
export type MonthOption = { value: string; label: string };
export type TransactionPage = Paginated<TransactionRow>;

export type TransactionItemSnapshot = {
    id: number;
    productId: number;
    productName: string;
    unit: string;
    quantity: number;
    unitPrice: Rupiah;
    lineTotal: Rupiah;
};

export type RefundRecord = {
    id: number;
    amount: Rupiah;
    refundedOn: IsoDate;
    reason: string;
    voided: boolean;
};

export type PaymentRecord = {
    id: number;
    amount: Rupiah;
    paidOn: IsoDate;
    note: string | null;
    voided: boolean;
    voidReason: string | null;
    refunds: RefundRecord[];
};

export type CorrectionRecord = {
    id: number;
    reason: string;
    beforeTotal: Rupiah;
    afterTotal: Rupiah;
    at: IsoInstant;
    by: string | null;
};

export type CancellationRecord = {
    at: IsoInstant | null;
    by: string | null;
    reason: string | null;
};

export type TransactionCan = {
    edit: boolean;
    correct: boolean;
    recordPayment: boolean;
    cancel: boolean;
};

/** `TransactionController::detail()`. */
export type TransactionDetail = {
    id: number;
    date: IsoDate;
    buyer: string;
    /** Normalized number (digits), editable form value. */
    phone: string | null;
    phoneDisplay: string | null;
    receiving: ReceivingMethod;
    address: string | null;
    scheduledDate: IsoDate | null;
    note: string | null;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus | null;
    total: Rupiah;
    itemsTotal: Rupiah;
    deliveryCharge: Rupiah;
    effectivePaid: Rupiah;
    outstanding: Rupiah;
    items: TransactionItemSnapshot[];
    payments: PaymentRecord[];
    corrections: CorrectionRecord[];
    cancellation: CancellationRecord | null;
    can: TransactionCan;
};

export type SaleFormMode = 'create' | 'edit' | 'correct';

/** One editable line; `key` is client-only and never sent. `product_id` is '' until a product is chosen. */
export type SaleFormItem = {
    key: string;
    product_id: string;
    quantity: number;
    unit_price: Rupiah;
};

export type SalePaymentChoice = 'belum' | 'dp' | 'lunas';
export type SaleOrderChoice = 'disiapkan' | 'selesai';

/** Every field of the sale form (the names of the Form Requests). Dates are `YYYY-MM-DD`, '' when empty. */
export type SaleFormData = {
    submission_token: string;
    transaction_date: IsoDate;
    buyer_name: string;
    buyer_phone: string;
    receiving_method: ReceivingMethod;
    delivery_address: string;
    scheduled_date: string;
    order_status: SaleOrderChoice;
    payment_status: SalePaymentChoice;
    deposit_amount: Rupiah;
    paid_on: string;
    note: string;
    delivery_charge: Rupiah;
    items: SaleFormItem[];
    reason: string;
};
