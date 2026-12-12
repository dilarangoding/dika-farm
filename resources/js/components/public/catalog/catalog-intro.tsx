import { Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { categoryFilters } from '@/components/public/catalog/catalog-content';
import type { CategoryFilter } from '@/components/public/catalog/catalog-content';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { home } from '@/routes';

/** Cream band: breadcrumb, h1, supporting line, search field and category chips (Katalog final, 81–345). */
export function CatalogIntro({
    query,
    onQueryChange,
    category,
    onCategoryChange,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    category: CategoryFilter;
    onCategoryChange: (value: CategoryFilter) => void;
}) {
    return (
        <section aria-labelledby="catalog-title" className="bg-surface-alt">
            <div className="layout-container pt-6 pb-5">
                <nav aria-label="Breadcrumb" className="text-caption text-content-muted">
                    <ol className="flex gap-1">
                        <li>
                            <Link href={home().url} className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
                                Beranda
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li aria-current="page">Katalog Bibit</li>
                    </ol>
                </nav>
                <h1 id="catalog-title" className="mt-4 text-h1 text-forest">Katalog Bibit</h1>
                <p className="mt-2 text-body text-content-muted">
                    Harga yang tertera adalah harga satuan dasar. Untuk pembelian partai besar, hubungi kami via WhatsApp.
                </p>
                <div className="relative mt-4 max-w-140">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-content" />
                    <Input
                        type="search"
                        aria-label="Cari nama bibit"
                        placeholder="Cari nama bibit, mis. aren"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        className="pl-13"
                    />
                </div>
                <div role="group" aria-label="Kategori bibit" className="mt-3 flex gap-x-2">
                    {categoryFilters.map((name) => (
                        <Chip key={name} selected={name === category} onClick={() => onCategoryChange(name)}>
                            {name}
                        </Chip>
                    ))}
                </div>
            </div>
        </section>
    );
}
