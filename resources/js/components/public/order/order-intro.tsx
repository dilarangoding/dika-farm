import { Breadcrumb } from '@/components/public/breadcrumb';
import { orderCopy } from '@/components/public/order/order-content';
import { productDetailHref } from '@/components/public/product-presentation';
import { catalog } from '@/routes';
import type { OrderProductOption } from '@/types/domain';

/** Cream band with a centered 640 px column: breadcrumb, h1 and intro text (Formulir final, 81–243). */
export function OrderIntro({
    product,
}: {
    product: OrderProductOption | undefined;
}) {
    return (
        <section aria-labelledby="order-title" className="bg-surface-alt">
            <div className="layout-container">
                <div className="mx-auto max-w-160 pt-6 pb-6">
                    <Breadcrumb
                        items={
                            product
                                ? [
                                      { label: 'Katalog', href: catalog().url },
                                      {
                                          label: product.name.replace(
                                              /^Bibit /,
                                              '',
                                          ),
                                          href: productDetailHref(product.slug),
                                      },
                                      { label: 'Pesan' },
                                  ]
                                : [
                                      { label: 'Katalog', href: catalog().url },
                                      { label: 'Pesan' },
                                  ]
                        }
                    />
                    <h1
                        id="order-title"
                        className="mt-2 text-title-mobile text-forest lg:text-h1"
                    >
                        Formulir Pemesanan
                    </h1>
                    <p className="mt-2 text-caption text-content-muted lg:text-body">
                        {orderCopy.intro}
                    </p>
                </div>
            </div>
        </section>
    );
}
