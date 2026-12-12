import { Store, Truck } from 'lucide-react';
import { useState } from 'react';
import {
    buildInquiryMessage,
    buildOrderMessage,
    estimateTotal,
    orderCopy,
    receivingMethods,
    unavailableRecipients,
    validateQuantity,
} from '@/components/public/order/order-content';
import type {
    OrderMessageTemplates,
    ReceivingMethod,
} from '@/components/public/order/order-content';
import {
    DeliveryPanel,
    PickupPanel,
} from '@/components/public/order/order-method-panel';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Input } from '@/components/ui/input';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { RadioCard } from '@/components/ui/radio-card';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/currency';
import type {
    OrderProductOption,
    OrderQuantityRules,
    PublicContact,
} from '@/types/domain';

const methodIcons = {
    pickup: <Store className="size-5" />,
    delivery: <Truck className="size-5" />,
} as const;
const legendClass = 'mb-2 text-label text-content';

/**
 * Formulir Pemesanan (one form, two receiving methods). Everything is local
 * state; values survive switching between pickup and delivery because both
 * panels read the same state. Nothing is submitted or stored: the final action
 * is a WhatsApp link to the chosen recipient (keyed by contact id). The
 * quantity is validated against the business-settings `rules` (public form
 * only); while it is invalid, or no recipient exists, the send button stays
 * unavailable. Products that are `masa_semai` or `habis` turn the action into
 * an availability inquiry without quantity or price. The page reports the
 * selected product upward only for the breadcrumb.
 */
export function OrderForm({
    products,
    initialProduct,
    rules,
    templates,
    contacts,
    onProductChange,
}: {
    products: readonly OrderProductOption[];
    initialProduct: OrderProductOption | undefined;
    rules: OrderQuantityRules;
    templates: OrderMessageTemplates;
    /** Active contacts of the shared `site` prop, already ordered. */
    contacts: readonly PublicContact[];
    onProductChange: (product: OrderProductOption | undefined) => void;
}) {
    const [name, setName] = useState('');
    const [product, setProduct] = useState(initialProduct);
    const [quantity, setQuantity] = useState<number>(rules.min);
    const [method, setMethod] = useState<ReceivingMethod>('pickup');
    const [pickupDate, setPickupDate] = useState<Date>();
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');
    const [recipientId, setRecipientId] = useState<number | null>(
        contacts[0]?.id ?? null,
    );

    const productOptions = products.map((item) => ({
        value: item.slug,
        label: `${item.name} · ${formatRupiah(item.price)}/${item.unit}`,
    }));
    const isInquiry =
        product !== undefined &&
        (product.availability === 'masa_semai' ||
            product.availability === 'habis');
    const quantityError =
        isInquiry || product === undefined
            ? null
            : validateQuantity(quantity, rules);
    const recipient =
        contacts.find((contact) => contact.id === recipientId) ?? contacts[0];
    const message =
        product === undefined
            ? undefined
            : isInquiry
              ? buildInquiryMessage(product, name, templates, notes)
              : buildOrderMessage(
                    {
                        name,
                        product,
                        quantity,
                        method,
                        pickupDate,
                        address,
                        notes,
                    },
                    templates,
                );
    const canSend =
        product !== undefined &&
        quantityError === null &&
        recipient !== undefined;
    const unit = product?.unit ?? 'polybag';

    return (
        <form
            aria-labelledby="order-title"
            noValidate
            onSubmit={(event) => event.preventDefault()}
            className="layout-container"
        >
            <div className="mx-auto flex max-w-160 flex-col gap-5 pt-6 pb-10">
                <div>
                    <label
                        htmlFor="order-name"
                        className="text-label text-content"
                    >
                        Nama Pembeli
                    </label>
                    <Input
                        id="order-name"
                        className="mt-2"
                        placeholder="Contoh: Budi Santoso"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                    <p className="mt-2 text-caption text-content-muted">
                        {orderCopy.nameHelper}
                    </p>
                </div>
                <div>
                    <label
                        htmlFor="order-product"
                        className="text-label text-content"
                    >
                        Jenis Bibit
                    </label>
                    <Select
                        id="order-product"
                        className="mt-2"
                        options={productOptions}
                        value={product?.slug}
                        disabled={products.length === 0}
                        placeholder="Belum ada bibit tersedia"
                        onValueChange={(slug) => {
                            const next = products.find(
                                (item) => item.slug === slug,
                            );

                            if (next) {
                                setProduct(next);
                                onProductChange(next);
                            }
                        }}
                    />
                </div>
                <div>
                    <p
                        id="order-quantity-label"
                        className="text-label text-content"
                    >
                        Jumlah Bibit ({unit})
                    </p>
                    <QuantityStepper
                        variant="square"
                        className="mt-2"
                        aria-labelledby="order-quantity-label"
                        aria-describedby={
                            quantityError
                                ? 'order-quantity-error order-quantity-helper'
                                : 'order-quantity-helper'
                        }
                        aria-invalid={quantityError !== null}
                        disabled={isInquiry || product === undefined}
                        value={quantity}
                        onChange={setQuantity}
                        min={rules.min}
                        max={rules.max}
                        step={rules.step}
                    />
                    {quantityError ? (
                        <p
                            id="order-quantity-error"
                            role="alert"
                            className="mt-2 text-caption text-error"
                        >
                            {quantityError}
                        </p>
                    ) : null}
                    <p
                        id="order-quantity-helper"
                        className="mt-2 text-caption text-content-muted"
                    >
                        {isInquiry
                            ? 'Ketersediaan bibit ini dikonfirmasi lewat WhatsApp.'
                            : product && !Number.isNaN(quantity)
                              ? `Perkiraan ${estimateTotal(product, quantity)}. Harga akhir disepakati di WhatsApp.`
                              : 'Harga akhir disepakati di WhatsApp.'}
                    </p>
                </div>
                <fieldset>
                    <legend className={legendClass}>Metode Penerimaan</legend>
                    <div className="grid grid-cols-2 gap-3">
                        {receivingMethods.map((option) => (
                            <RadioCard
                                key={option.value}
                                layout="stacked"
                                name="receiving-method"
                                value={option.value}
                                title={option.title}
                                description={option.description}
                                icon={methodIcons[option.value]}
                                checked={method === option.value}
                                onChange={() => setMethod(option.value)}
                            />
                        ))}
                    </div>
                    {method === 'pickup' ? (
                        <PickupPanel
                            pickupDate={pickupDate}
                            onPickupDateChange={setPickupDate}
                        />
                    ) : (
                        <DeliveryPanel
                            address={address}
                            onAddressChange={setAddress}
                        />
                    )}
                </fieldset>
                <div>
                    <label
                        htmlFor="order-notes"
                        className="text-label text-content"
                    >
                        Catatan Tambahan (opsional)
                    </label>
                    <Textarea
                        id="order-notes"
                        rows={3}
                        className="mt-2 h-24"
                        placeholder="Mis. ukuran bibit yang diinginkan, atau pertanyaan lain"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                    />
                </div>
                <fieldset>
                    <legend className={legendClass}>Kirim pesan ke</legend>
                    <div className="grid grid-cols-2 gap-3">
                        {contacts.length > 0
                            ? contacts.map((contact) => (
                                  <RadioCard
                                      key={contact.id}
                                      name="recipient"
                                      value={String(contact.id)}
                                      title={contact.name}
                                      description={[
                                          contact.role,
                                          contact.display,
                                      ]
                                          .filter(Boolean)
                                          .join(' · ')}
                                      checked={recipient?.id === contact.id}
                                      onChange={() =>
                                          setRecipientId(contact.id)
                                      }
                                  />
                              ))
                            : unavailableRecipients.map((contact, index) => (
                                  <RadioCard
                                      key={index}
                                      name="recipient"
                                      value={String(index)}
                                      title={contact.label}
                                      description={contact.description}
                                      checked={false}
                                      disabled
                                      onChange={() => undefined}
                                      className="has-disabled:opacity-80"
                                  />
                              ))}
                    </div>
                </fieldset>
                <div>
                    <WhatsAppButton
                        phone={canSend ? recipient?.whatsapp : undefined}
                        message={message}
                        className="h-13 w-full"
                    >
                        {isInquiry
                            ? 'Tanya ketersediaan via WhatsApp'
                            : 'Kirim Pesanan via WhatsApp'}
                    </WhatsAppButton>
                    <p className="mt-3 text-center text-caption text-content-muted">
                        {orderCopy.footnote}
                    </p>
                </div>
            </div>
        </form>
    );
}
