import { useState } from 'react';
import { BuyerCard, ItemsCard, PaymentCard, ReceivingCard, ReceivingPaymentMobileCard } from '@/components/admin/sales/sale-cards';
import { initialSale, saleTotal, salePaid } from '@/components/admin/sales/sale-content';
import type { SaleItem } from '@/components/admin/sales/sale-content';
import { SaleMobileBar, SaleSummary } from '@/components/admin/sales/sale-summary';
import { findSampleProduct } from '@/components/public/sample-products';

/**
 * Local state of "Catat penjualan baru": every field of the four cards plus the
 * summary live here, so switching receiving or payment states never resets
 * entered values. The desktop cards and the mobile cards (ReceivingPaymentMobileCard,
 * SaleMobileBar) read and write this same state, so a viewport change never
 * resets anything. Totals are recomputed on each render (provisional display
 * arithmetic). Nothing is submitted or stored.
 */
export function SaleForm({ cancelHref }: { cancelHref?: string }) {
    const [date, setDate] = useState(initialSale.date);
    const [buyer, setBuyer] = useState(initialSale.buyer);
    const [whatsApp, setWhatsApp] = useState(initialSale.whatsApp);
    const [items, setItems] = useState<SaleItem[]>(initialSale.items);
    const [nextId, setNextId] = useState(initialSale.items.length + 1);
    const [shipping, setShipping] = useState(initialSale.shipping);
    const [receiving, setReceiving] = useState(initialSale.receiving);
    const [address, setAddress] = useState(initialSale.address);
    const [deliveryDate, setDeliveryDate] = useState<Date | undefined>(initialSale.deliveryDate);
    const [payment, setPayment] = useState(initialSale.payment);
    const [order, setOrder] = useState(initialSale.order);
    const [deposit, setDeposit] = useState(initialSale.deposit);
    const [note, setNote] = useState(initialSale.note);

    const total = saleTotal(items, shipping);
    const paid = salePaid(payment, deposit, total);

    const changeItem = (id: number, patch: Partial<Omit<SaleItem, 'id'>>) => {
        setItems((current) =>
            current.map((item) => {
                if (item.id !== id) {
                    return item;
                }

                const priceFromProduct = patch.slug ? findSampleProduct(patch.slug)?.unitPrice : undefined;

                return { ...item, ...patch, ...(priceFromProduct !== undefined ? { unitPrice: priceFromProduct } : {}) };
            }),
        );
    };

    const addItem = () => {
        setItems((current) => [...current, { id: nextId, slug: 'kopi-arabika', quantity: 0, unitPrice: findSampleProduct('kopi-arabika')?.unitPrice ?? 0 }]);
        setNextId((current) => current + 1);
    };

    return (
        <form onSubmit={(event) => event.preventDefault()} className="mt-4 flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start">
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4 max-lg:mb-0">
                <BuyerCard date={date} onDateChange={setDate} buyer={buyer} onBuyerChange={setBuyer} whatsApp={whatsApp} onWhatsAppChange={setWhatsApp} />
                <ItemsCard
                    items={items}
                    onItemChange={changeItem}
                    onAddItem={addItem}
                    onRemoveItem={(id) => setItems((current) => (current.length > 1 ? current.filter((item) => item.id !== id) : current))}
                    shipping={shipping}
                    onShippingChange={setShipping}
                />
                <ReceivingCard receiving={receiving} onReceivingChange={setReceiving} address={address} onAddressChange={setAddress} deliveryDate={deliveryDate} onDeliveryDateChange={setDeliveryDate} />
                <PaymentCard payment={payment} onPaymentChange={setPayment} order={order} onOrderChange={setOrder} deposit={deposit} onDepositChange={setDeposit} note={note} onNoteChange={setNote} />
                <ReceivingPaymentMobileCard
                    receiving={receiving} onReceivingChange={setReceiving} address={address} onAddressChange={setAddress} deliveryDate={deliveryDate} onDeliveryDateChange={setDeliveryDate}
                    payment={payment} onPaymentChange={setPayment} order={order} onOrderChange={setOrder} deposit={deposit} onDepositChange={setDeposit} note={note} onNoteChange={setNote}
                />
            </div>
            <SaleSummary items={items} shipping={shipping} total={total} payment={payment} paid={paid} cancelHref={cancelHref} />
            <SaleMobileBar total={total} payment={payment} paid={paid} />
        </form>
    );
}
