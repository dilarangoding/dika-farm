import type { PublicDisplayContact } from '@/config/public-site';
import { Store, Truck } from 'lucide-react';
import { useState } from 'react';
import { buildOrderMessage, estimateTotal, orderCopy, orderQuantityRules, receivingMethods, unavailableRecipients } from '@/components/public/order/order-content';
import type { ReceivingMethod } from '@/components/public/order/order-content';
import { DeliveryPanel, PickupPanel } from '@/components/public/order/order-method-panel';
import { findSampleProduct, sampleProducts, sampleProductUnit } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Input } from '@/components/ui/input';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { RadioCard } from '@/components/ui/radio-card';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { FloatingWhatsAppContact } from '@/components/public/floating-whatsapp';
import { formatRupiah } from '@/lib/currency';

const methodIcons = { pickup: <Store className="size-5" />, delivery: <Truck className="size-5" /> } as const;
const productOptions = sampleProducts.map((item) => ({
    value: item.slug,
    label: `${item.name} · ${formatRupiah(item.unitPrice)}/${sampleProductUnit}`,
}));
const legendClass = 'mb-2 text-label text-content';

/**
 * Formulir Pemesanan (one form, two receiving methods). Everything is local
 * state; values survive switching between pickup and delivery because both
 * panels read the same state. Nothing is submitted or stored: the final action
 * is a WhatsApp link to the chosen recipient with a provisionally worded
 * message (disabled when no valid contact is configured; the recipient cards
 * then show the final's display contacts as selectable cards, and only the
 * send button stays unavailable). The page reports the
 * selected product upward only for the breadcrumb.
 */
export function OrderForm({
    initialProduct,
    contacts,
    displayContacts = [],
    onProductChange,
}: {
    initialProduct: SampleProduct;
    /** Verified destinations (actionable). */
    contacts: readonly FloatingWhatsAppContact[];
    /** Display-only recipients of the final, used for the cards while no verified contact exists; they never build a link. */
    displayContacts?: readonly PublicDisplayContact[];
    onProductChange: (product: SampleProduct) => void;
}) {
    const [name, setName] = useState('');
    const [product, setProduct] = useState(initialProduct);
    const [quantity, setQuantity] = useState<number>(orderQuantityRules.initial);
    const [method, setMethod] = useState<ReceivingMethod>('pickup');
    const [pickupDate, setPickupDate] = useState<Date>();
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');
    const [recipientIndex, setRecipientIndex] = useState(0);

    const message = buildOrderMessage({ name, product, quantity, method, pickupDate, address, notes });

    return (
        <form
            aria-labelledby="order-title"
            onSubmit={(event) => event.preventDefault()}
            className="layout-container"
        >
            <div className="mx-auto flex max-w-160 flex-col gap-5 pt-6 pb-10">
                <div>
                    <label htmlFor="order-name" className="text-label text-content">Nama Pembeli</label>
                    <Input id="order-name" className="mt-2" placeholder="Contoh: Budi Santoso" value={name} onChange={(event) => setName(event.target.value)} />
                    <p className="mt-2 text-caption text-content-muted">{orderCopy.nameHelper}</p>
                </div>
                <div>
                    <label htmlFor="order-product" className="text-label text-content">Jenis Bibit</label>
                    <Select
                        id="order-product"
                        className="mt-2"
                        options={productOptions}
                        value={product.slug}
                        onValueChange={(slug) => {
                            const next = findSampleProduct(slug);

                            if (next) {
                                setProduct(next);
                                onProductChange(next);
                            }
                        }}
                    />
                </div>
                <div>
                    <p id="order-quantity-label" className="text-label text-content">Jumlah Bibit ({sampleProductUnit})</p>
                    <QuantityStepper
                        variant="square"
                        className="mt-2"
                        aria-labelledby="order-quantity-label"
                        aria-describedby="order-quantity-helper"
                        value={quantity}
                        onChange={setQuantity}
                        min={orderQuantityRules.min}
                        max={orderQuantityRules.max}
                        step={orderQuantityRules.step}
                    />
                    <p id="order-quantity-helper" className="mt-2 text-caption text-content-muted">
                        Perkiraan {estimateTotal(product, quantity)}. Harga akhir disepakati di WhatsApp.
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
                        <PickupPanel pickupDate={pickupDate} onPickupDateChange={setPickupDate} />
                    ) : (
                        <DeliveryPanel address={address} onAddressChange={setAddress} />
                    )}
                </fieldset>
                <div>
                    <label htmlFor="order-notes" className="text-label text-content">Catatan Tambahan (opsional)</label>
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
                            ? contacts.map((contact, index) => (
                                  <RadioCard
                                      key={contact.phone}
                                      name="recipient"
                                      value={String(index)}
                                      title={contact.label}
                                      description={contact.description}
                                      checked={recipientIndex === index}
                                      onChange={() => setRecipientIndex(index)}
                                  />
                              ))
                            : displayContacts.length > 0
                              ? displayContacts.map((contact, index) => (
                                    <RadioCard
                                        key={contact.name}
                                        name="recipient"
                                        value={String(index)}
                                        title={contact.name}
                                        description={contact.phone}
                                        checked={recipientIndex === index}
                                        onChange={() => setRecipientIndex(index)}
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
                    <WhatsAppButton phone={contacts[recipientIndex]?.phone} message={message} className="h-13 w-full">
                        Kirim Pesanan via WhatsApp
                    </WhatsAppButton>
                    <p className="mt-3 text-center text-caption text-content-muted">{orderCopy.footnote}</p>
                </div>
            </div>
        </form>
    );
}
