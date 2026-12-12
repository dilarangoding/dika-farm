import { useForm, useHttp } from '@inertiajs/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { ChainedCommands, JSONContent } from '@tiptap/react';
import Image from '@tiptap/extension-image';
import StarterKit from '@tiptap/starter-kit';
import { Image as ImageIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
    store as storeArticle,
    update as updateArticle,
} from '@/actions/App/Http/Controllers/Admin/ArticleController';
import { store as storeBodyImage } from '@/actions/App/Http/Controllers/Admin/ArticleImageController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileActionBar } from '@/components/admin/admin-mobile-header';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import type {
    AdminArticle,
    ArticleProductOption,
    ArticleStatusKey,
} from '@/components/admin/articles/article-types';
import {
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatMediumDate } from '@/lib/date';
import { cn } from '@/lib/utils';

const maxTitle = 80;
const noProduct = 'none';
const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Image node of the article body. The stored attributes are `path` and `alt`;
 * `src` is the display URL (served on load, ignored by the server on save).
 * `path` travels through HTML as `data-path` so a copied image keeps it.
 */
const ArticleImage = Image.extend({
    addAttributes() {
        return {
            src: { default: null },
            alt: { default: null },
            path: {
                default: null,
                parseHTML: (element: HTMLElement) =>
                    element.getAttribute('data-path'),
                renderHTML: (attributes: Record<string, unknown>) =>
                    typeof attributes.path === 'string' &&
                    attributes.path !== ''
                        ? { 'data-path': attributes.path }
                        : {},
            },
        };
    },
});

/** Only the nodes and marks the server whitelists (`App\Support\ArticleDocument`): link, underline, strike, code, code block, rule and line break are off. */
const extensions = [
    StarterKit.configure({
        heading: { levels: [2] },
        link: false,
        underline: false,
        strike: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        hardBreak: false,
    }),
    ArticleImage,
];

const bodyClasses =
    'min-h-52 bg-surface p-4 text-body-lg lg:min-h-70 lg:p-5 text-content outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_h2]:my-3 [&_h2]:text-h3 [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-card [&_li_p]:my-0 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6';

const emptyDocument: JSONContent = {
    type: 'doc',
    content: [{ type: 'paragraph' }],
};

/** Save payload of the editor page (the field names of `SaveArticleRequest`). */
type ArticleFormData = {
    title: string;
    category: string;
    summary: string;
    /** The editor document as a JSON string; filled in when saving. */
    body: string;
    cover: File | null;
    remove_cover: boolean;
    /** `YYYY-MM-DD`; empty until chosen (publishing then uses today). */
    published_on: string;
    is_featured: boolean;
    /** Product id as text; empty when no product is promoted. */
    promoted_product_id: string;
    status: ArticleStatusKey;
};

type ImageUploadData = { image: File | null };
type ImageUploadResponse = { path: string; url: string };

type EditorStats = {
    words: number;
    bold: boolean;
    italic: boolean;
    heading: boolean;
    bulletList: boolean;
    orderedList: boolean;
    blockquote: boolean;
};

const emptyStats: EditorStats = {
    words: 0,
    bold: false,
    italic: false,
    heading: false,
    bulletList: false,
    orderedList: false,
    blockquote: false,
};

/**
 * State of the article page: the Inertia form, the TipTap editor and the body
 * image upload. It lives in the page so the header buttons can save. `article`
 * is `null` when writing a new article (POST, the server redirects to the edit
 * page); otherwise the article is updated. Inertia does not spoof PUT for
 * multipart requests, so the update is a POST with `_method=put` (the cover is a file).
 */
export function useArticleEditor(
    article: AdminArticle | null,
    categories: readonly string[],
    today: string,
) {
    const form = useForm<ArticleFormData>({
        title: article?.title ?? '',
        category: article?.category ?? categories[0] ?? '',
        summary: article?.summary ?? '',
        body: '',
        cover: null,
        remove_cover: false,
        published_on: article?.publishedOn ?? '',
        is_featured: article?.isFeatured ?? false,
        promoted_product_id:
            article?.promotedProductId === null ||
            article?.promotedProductId === undefined
                ? ''
                : String(article.promotedProductId),
        status: article?.status ?? 'draft',
    });
    const editor = useEditor({
        immediatelyRender: false,
        extensions,
        content: article ? (article.body as JSONContent) : emptyDocument,
        editorProps: {
            attributes: {
                role: 'textbox',
                'aria-multiline': 'true',
                'aria-labelledby': 'article-body-label',
                class: bodyClasses,
            },
        },
    });
    const stats =
        useEditorState({
            editor,
            selector: ({ editor: current }): EditorStats => {
                if (!current) {
                    return emptyStats;
                }

                return {
                    words: current
                        .getText({ blockSeparator: ' ' })
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean).length,
                    bold: current.isActive('bold'),
                    italic: current.isActive('italic'),
                    heading: current.isActive('heading', { level: 2 }),
                    bulletList: current.isActive('bulletList'),
                    orderedList: current.isActive('orderedList'),
                    blockquote: current.isActive('blockquote'),
                };
            },
        }) ?? emptyStats;
    const imageUpload = useHttp<ImageUploadData, ImageUploadResponse>(
        storeBodyImage(),
        { image: null },
    );
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const objectUrl = useRef<string | null>(null);

    useEffect(
        () => () => {
            if (objectUrl.current) {
                URL.revokeObjectURL(objectUrl.current);
            }
        },
        [],
    );

    const clearPreview = () => {
        if (objectUrl.current) {
            URL.revokeObjectURL(objectUrl.current);
            objectUrl.current = null;
        }

        setCoverPreview(null);
    };

    const chooseCover = (file: File | undefined) => {
        if (!file) {
            return;
        }

        clearPreview();
        objectUrl.current = URL.createObjectURL(file);
        setCoverPreview(objectUrl.current);
        form.setData((data) => ({ ...data, cover: file, remove_cover: false }));
    };

    /** Discards a newly chosen file, or marks the saved cover for removal. */
    const removeCover = () => {
        if (coverPreview) {
            clearPreview();
            form.setData('cover', null);
        } else {
            form.setData('remove_cover', true);
        }
    };

    const uploadImage = async (file: File | undefined) => {
        if (!file || !editor) {
            return;
        }

        if (!acceptedTypes.includes(file.type)) {
            setUploadError('Gambar harus berformat JPG, PNG, atau WebP.');

            return;
        }

        setUploadError(null);
        imageUpload.transform(() => ({ image: file }));

        try {
            const result = await imageUpload.post(storeBodyImage.url(), {
                onError: (errors) =>
                    setUploadError(
                        errors.image ?? 'Gambar tidak dapat diunggah.',
                    ),
            });

            if (result) {
                editor
                    .chain()
                    .focus()
                    .insertContent({
                        type: 'image',
                        attrs: { path: result.path, alt: '', src: result.url },
                    })
                    .run();
            }
        } catch {
            setUploadError(
                'Gambar tidak dapat diunggah. Periksa koneksi lalu coba lagi.',
            );
        }
    };

    const save = (status: ArticleStatusKey) => {
        if (!editor) {
            return;
        }

        const body = JSON.stringify(editor.getJSON());
        const publishedOn =
            status === 'published' && form.data.published_on === ''
                ? today
                : form.data.published_on;

        form.setData((data) => ({
            ...data,
            published_on: publishedOn,
            status,
        }));
        form.transform((data) => ({
            ...data,
            body,
            status,
            published_on: publishedOn,
            ...(article ? { _method: 'put' } : {}),
        }));

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                clearPreview();
                form.reset('cover', 'remove_cover');
            },
        };

        if (article) {
            form.post(updateArticle.url(article.id), options);
        } else {
            form.post(storeArticle().url, options);
        }
    };

    return {
        form,
        editor,
        stats,
        article,
        categories,
        today,
        save,
        coverPreview,
        chooseCover,
        removeCover,
        uploadImage,
        uploading: imageUpload.processing,
        uploadError,
    };
}

export type ArticleEditorState = ReturnType<typeof useArticleEditor>;

/** One toolbar button (40 × 44 px target); `pressed` mirrors the selection's formatting. */
function ToolButton({
    label,
    pressed,
    disabled,
    onRun,
    children,
}: {
    label: string;
    pressed?: boolean;
    disabled?: boolean;
    onRun: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onRun}
            className={cn(
                'grid h-11 w-10 shrink-0 cursor-pointer place-items-center text-label text-content focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50',
                pressed && 'bg-surface-soft text-forest',
            )}
        >
            {children}
        </button>
    );
}

/**
 * "Tulis artikel" / "Ubah artikel" (Admin · Konten · Tulis Artikel.png): title
 * with counter, the TipTap body editor, the cover card and the publishing
 * settings. The toolbar (tebal, miring, judul bagian H2, daftar poin, daftar
 * bernomor, kutipan, gambar) only offers what the server accepts; body images
 * upload immediately through `useHttp` and are inserted as image nodes. The
 * word count and reading time come from the editor text. Server validation
 * errors (including `body`) appear under their fields.
 * Below `lg` (Admin Mobile · Tulis Artikel.png) the right column dissolves and
 * the order is cover (full-bleed image with a "Ganti sampul" pill), title and
 * editor (no card), then "Pengaturan terbit", with a sticky Simpan draf /
 * Terbitkan bar. The toolbar scrolls horizontally if its buttons do not fit.
 */
export function ArticleEditor({
    state,
    products,
}: {
    state: ArticleEditorState;
    products: readonly ArticleProductOption[];
}) {
    const { form, editor, stats, article, categories, today, coverPreview } =
        state;
    const { data, setData } = form;
    const errors = form.errors;
    const fileInput = useRef<HTMLInputElement>(null);
    const imageInput = useRef<HTMLInputElement>(null);
    const savedCover = data.remove_cover ? null : (article?.coverUrl ?? null);
    const cover = coverPreview ?? savedCover;
    const run = (command: (chain: ChainedCommands) => ChainedCommands) => {
        if (editor) {
            command(editor.chain().focus()).run();
        }
    };
    const busy = form.processing || !editor;

    return (
        <form
            onSubmit={(event) => event.preventDefault()}
            className="mt-4 flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start"
        >
            <AdminCard
                className="w-full min-w-0 flex-1 max-lg:order-2 max-lg:border-0 max-lg:bg-transparent max-lg:p-0"
                aria-label="Isi artikel"
            >
                <AdminField
                    id="article-title"
                    label="Judul artikel"
                    helper={`${data.title.length} dari ${maxTitle} karakter`}
                    error={errors.title}
                >
                    <Input
                        id="article-title"
                        maxLength={maxTitle}
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        aria-invalid={Boolean(errors.title)}
                    />
                </AdminField>
                <div className="mt-4">
                    <p
                        id="article-body-label"
                        className="text-label text-content"
                    >
                        Isi artikel
                    </p>
                    <div className="mt-2 overflow-hidden rounded-control border border-line">
                        <div
                            role="toolbar"
                            aria-label="Format teks"
                            className="flex items-center gap-1 overflow-x-auto border-b border-line bg-surface-alt px-2"
                        >
                            <ToolButton
                                label="Tebal"
                                pressed={stats.bold}
                                disabled={!editor}
                                onRun={() => run((chain) => chain.toggleBold())}
                            >
                                <b>B</b>
                            </ToolButton>
                            <ToolButton
                                label="Miring"
                                pressed={stats.italic}
                                disabled={!editor}
                                onRun={() =>
                                    run((chain) => chain.toggleItalic())
                                }
                            >
                                <i>I</i>
                            </ToolButton>
                            <ToolButton
                                label="Judul bagian"
                                pressed={stats.heading}
                                disabled={!editor}
                                onRun={() =>
                                    run((chain) =>
                                        chain.toggleHeading({ level: 2 }),
                                    )
                                }
                            >
                                H2
                            </ToolButton>
                            <ToolButton
                                label="Daftar poin"
                                pressed={stats.bulletList}
                                disabled={!editor}
                                onRun={() =>
                                    run((chain) => chain.toggleBulletList())
                                }
                            >
                                •
                            </ToolButton>
                            <ToolButton
                                label="Daftar bernomor"
                                pressed={stats.orderedList}
                                disabled={!editor}
                                onRun={() =>
                                    run((chain) => chain.toggleOrderedList())
                                }
                            >
                                1.
                            </ToolButton>
                            <ToolButton
                                label="Kutipan"
                                pressed={stats.blockquote}
                                disabled={!editor}
                                onRun={() =>
                                    run((chain) => chain.toggleBlockquote())
                                }
                            >
                                “
                            </ToolButton>
                            <ToolButton
                                label={
                                    state.uploading
                                        ? 'Mengunggah gambar…'
                                        : 'Sisipkan gambar'
                                }
                                disabled={!editor || state.uploading}
                                onRun={() => imageInput.current?.click()}
                            >
                                <ImageIcon
                                    aria-hidden="true"
                                    className="size-5"
                                />
                            </ToolButton>
                        </div>
                        {editor ? (
                            <EditorContent editor={editor} />
                        ) : (
                            <div
                                aria-hidden="true"
                                className="min-h-52 bg-surface lg:min-h-70"
                            />
                        )}
                    </div>
                    <input
                        ref={imageInput}
                        type="file"
                        accept={acceptedTypes.join(',')}
                        className="sr-only"
                        tabIndex={-1}
                        aria-label="Pilih gambar isi artikel"
                        onChange={(event) => {
                            void state.uploadImage(event.target.files?.[0]);
                            event.target.value = '';
                        }}
                    />
                    {state.uploadError ? (
                        <p
                            role="alert"
                            className="mt-2 text-caption text-error"
                        >
                            {state.uploadError}
                        </p>
                    ) : null}
                    {errors.body ? (
                        <p
                            role="alert"
                            className="mt-2 text-caption text-error"
                        >
                            {errors.body}
                        </p>
                    ) : null}
                    <p className="mt-2 text-caption text-content-muted">
                        {stats.words} kata · kira-kira{' '}
                        {Math.max(1, Math.ceil(stats.words / 200))} menit dibaca
                    </p>
                </div>
            </AdminCard>
            <div className="flex w-full shrink-0 flex-col gap-4 max-lg:contents lg:w-90">
                <AdminCard
                    aria-labelledby="article-cover-title"
                    className="relative max-lg:order-1 max-lg:border-0 max-lg:bg-transparent max-lg:p-0"
                >
                    <div className="flex items-baseline justify-between max-lg:absolute max-lg:bottom-3 max-lg:left-3 max-lg:z-10">
                        <h2
                            id="article-cover-title"
                            className="text-h3 text-content max-lg:sr-only"
                        >
                            Gambar sampul
                        </h2>
                        <button
                            type="button"
                            onClick={() => fileInput.current?.click()}
                            className="cursor-pointer text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest max-lg:flex max-lg:h-11 max-lg:items-center max-lg:rounded-full max-lg:bg-surface max-lg:px-4"
                        >
                            <ResponsiveText
                                mobile="Ganti sampul"
                                desktop="Ganti"
                            />
                        </button>
                    </div>
                    <img
                        src={cover ?? samplePhoto}
                        alt={cover ? 'Gambar sampul artikel' : ''}
                        className="mt-3 h-45 w-full rounded-card object-cover max-lg:mt-0 lg:h-50"
                    />
                    <input
                        ref={fileInput}
                        type="file"
                        accept={acceptedTypes.join(',')}
                        className="sr-only"
                        tabIndex={-1}
                        aria-label="Pilih gambar sampul"
                        onChange={(event) => {
                            state.chooseCover(event.target.files?.[0]);
                            event.target.value = '';
                        }}
                    />
                    {cover ? (
                        <button
                            type="button"
                            onClick={state.removeCover}
                            className="mt-3 cursor-pointer text-label text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error max-lg:absolute max-lg:right-3 max-lg:bottom-3 max-lg:flex max-lg:h-11 max-lg:items-center max-lg:rounded-full max-lg:bg-surface max-lg:px-4"
                        >
                            Hapus sampul
                        </button>
                    ) : (
                        <p className="mt-3 text-caption text-content-muted max-lg:hidden">
                            Belum ada sampul; website memakai foto bawaan.
                        </p>
                    )}
                    {errors.cover ? (
                        <p
                            role="alert"
                            className="mt-2 text-caption text-error"
                        >
                            {errors.cover}
                        </p>
                    ) : (
                        <p className="mt-3 text-caption text-content-muted max-lg:hidden">
                            Ukuran 1200 × 630 px agar tajam saat dibagikan.
                        </p>
                    )}
                </AdminCard>
                <AdminCard
                    aria-labelledby="article-publish-title"
                    className="max-lg:order-3"
                >
                    <h2
                        id="article-publish-title"
                        className="text-h3 text-content"
                    >
                        Pengaturan terbit
                    </h2>
                    <fieldset className="mt-3">
                        <legend className="text-label text-content">
                            Kategori
                        </legend>
                        <div className="mt-1 flex flex-wrap gap-x-2">
                            {categories.map((name) => (
                                <Chip
                                    key={name}
                                    selected={name === data.category}
                                    onClick={() => setData('category', name)}
                                >
                                    {name}
                                </Chip>
                            ))}
                        </div>
                        {errors.category ? (
                            <p
                                role="alert"
                                className="mt-2 text-caption text-error"
                            >
                                {errors.category}
                            </p>
                        ) : null}
                    </fieldset>
                    <AdminField
                        className="mt-3"
                        id="article-summary"
                        label="Ringkasan"
                        helper="Tampil di kartu artikel"
                        error={errors.summary}
                    >
                        <Input
                            id="article-summary"
                            maxLength={255}
                            value={data.summary}
                            onChange={(event) =>
                                setData('summary', event.target.value)
                            }
                            aria-invalid={Boolean(errors.summary)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="article-date"
                        label="Tanggal terbit"
                        helper="Bisa diatur untuk tanggal lain"
                        error={errors.published_on}
                    >
                        <DatePicker
                            id="article-date"
                            iconPosition="none"
                            placeholder="Langsung saat diterbitkan"
                            value={
                                data.published_on
                                    ? parseIsoDate(data.published_on)
                                    : undefined
                            }
                            onChange={(date) =>
                                setData('published_on', toIsoDate(date))
                            }
                            formatDate={formatMediumDate}
                            calendarProps={{
                                defaultMonth: parseIsoDate(today),
                            }}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        label="Bibit yang dipromosikan"
                        helper="Tampil sebagai kartu di akhir artikel"
                        error={errors.promoted_product_id}
                    >
                        <Select
                            aria-label="Bibit yang dipromosikan"
                            options={[
                                { value: noProduct, label: 'Tanpa bibit' },
                                ...products.map((item) => ({
                                    value: String(item.id),
                                    label: item.name,
                                })),
                            ]}
                            value={
                                data.promoted_product_id === ''
                                    ? noProduct
                                    : data.promoted_product_id
                            }
                            onValueChange={(value) =>
                                setData(
                                    'promoted_product_id',
                                    value === noProduct ? '' : value,
                                )
                            }
                            placeholder="Pilih bibit"
                            aria-invalid={Boolean(errors.promoted_product_id)}
                        />
                    </AdminField>
                    <AdminToggleRow
                        className="mt-4 border-t border-line pt-4"
                        id="article-home"
                        title="Tampilkan di Beranda"
                        description={'Masuk seksi "Artikel terbaru"'}
                        checked={data.is_featured}
                        onCheckedChange={(checked) =>
                            setData('is_featured', checked)
                        }
                    />
                </AdminCard>
            </div>
            <AdminMobileActionBar className="max-lg:order-4">
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => state.save('draft')}
                    >
                        Simpan draf
                    </Button>
                    <Button
                        disabled={busy}
                        onClick={() => state.save('published')}
                    >
                        Terbitkan
                    </Button>
                </div>
            </AdminMobileActionBar>
        </form>
    );
}
