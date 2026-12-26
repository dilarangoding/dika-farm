import type {
    Availability,
    IsoDate,
    IsoInstant,
    Paginated,
    PaymentStatus,
    Rupiah,
} from '@/types/domain';
import type { StoreOrderStatus } from '@/types/store';

export type ReceivingMethod = 'pickup' | 'delivery';

export type SaleProductOption = {
    id: number;
    name: string;
    unit: string;
    price: Rupiah;
    availability: Availability;

    archived?: boolean;
    /** Absent when the transaction being edited never moves stock. Selling is never blocked. */
    stock?: number;
};

export type TransactionRowItem = {
    product: string;
    quantity: number;
    unit: string;
};

export type TransactionRow = {
    id: number;
    date: IsoDate;
    buyer: string;

    phone: string | null;
    items: TransactionRowItem[];
    receiving: ReceivingMethod;
    total: Rupiah;
    paid: Rupiah;
    outstanding: Rupiah;

    paymentStatus: PaymentStatus | null;
    orderStatus: StoreOrderStatus;
    /** Set for orders placed on the website: they are view-only here. */
    online?: { orderCode: string; status: StoreOrderStatus };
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
    /** Money from the payment gateway is only returned by cancelling. */
    fromGateway: boolean;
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

export type TransactionDetail = {
    id: number;
    /** Something about an online order's payment that needs action. */
    attentionNote: string | null;
    date: IsoDate;
    buyer: string;

    phone: string | null;
    phoneDisplay: string | null;
    receiving: ReceivingMethod;
    address: string | null;
    scheduledDate: IsoDate | null;
    note: string | null;
    orderStatus: StoreOrderStatus;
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

export type SaleFormItem = {
    key: string;
    product_id: string;
    quantity: number;
    unit_price: Rupiah;
};

export type SalePaymentChoice = 'belum' | 'dp' | 'lunas';
export type SaleOrderChoice = 'disiapkan' | 'selesai';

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
