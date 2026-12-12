import { Image as ImageIcon } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { articleCategories, sampleDraft } from '@/components/admin/articles/article-content';
import { samplePhoto } from '@/components/public/sample-products';
import { Chip } from '@/components/ui/chip';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';

const maxTitle = 80;

/** Static initial content of the editor (the draft drawn in the final). Memoised so React never re-renders the editable subtree. */
const EditorBody = memo(function EditorBody() {
    return (
        <>
            <p>Lahan miring sering dianggap sulit ditanami. Padahal aren justru tumbuh baik di lereng yang lembap, asal lubang tanamnya dibuat dengan benar.</p>
            <h2>Siapkan lubang tanam</h2>
            <p>Buat lubang ukuran 50 × 50 cm dengan jarak 5 meter antarpohon. Sisakan tanah galian di sisi bawah lereng supaya air hujan tertahan dan tidak langsung mengalir.</p>
            <h2>Pilih bibit yang siap pindah</h2>
            <p>Bibit aren siap ditanam saat berumur 6–8 bulan dengan 3–4 helai daun.</p>
        </>
    );
});

const tools: { label: ReactNode; name: string; command: () => void }[] = [
    { label: <b>B</b>, name: 'Tebal', command: () => document.execCommand('bold') },
    { label: <i>I</i>, name: 'Miring', command: () => document.execCommand('italic') },
    { label: 'H2', name: 'Judul bagian', command: () => document.execCommand('formatBlock', false, 'h2') },
    { label: '•', name: 'Daftar poin', command: () => document.execCommand('insertUnorderedList') },
    { label: '“', name: 'Kutipan', command: () => document.execCommand('formatBlock', false, 'blockquote') },
];

/**
 * "Tulis artikel" (Admin · Konten · Tulis Artikel.png): title with counter, the
 * body editor, the cover card and the publishing settings. **Editor:** a minimal
 * `contentEditable` area with the final's toolbar (B, I, H2, list, quote) driven
 * by `document.execCommand` (deprecated but sufficient for a preview); the image
 * button is disabled (no upload). No editor library was installed and no HTML is
 * injected, stored or rendered elsewhere. A real editor (for example TipTap or
 * Lexical) is a dependency decision for the backend phase, together with how
 * content is stored and sanitised. The word count is computed from the typed
 * text (the final's "412 kata" does not match its visible text). Nothing is saved.
 */
export function ArticleEditor() {
    const body = useRef<HTMLDivElement>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const objectUrl = useRef<string>();
    const [title, setTitle] = useState(sampleDraft.title);
    const [words, setWords] = useState(0);
    const [cover, setCover] = useState(samplePhoto);
    const [category, setCategory] = useState(sampleDraft.category);
    const [summary, setSummary] = useState(sampleDraft.summary);
    const [publishDate, setPublishDate] = useState<Date>();
    const [onHome, setOnHome] = useState(true);

    const countWords = () => setWords((body.current?.innerText.trim().split(/\s+/).filter(Boolean).length) ?? 0);

    useEffect(() => {
        countWords();

        return () => {
            if (objectUrl.current) {
                URL.revokeObjectURL(objectUrl.current);
            }
        };
    }, []);

    const changeCover = (file: File | undefined) => {
        if (file) {
            if (objectUrl.current) {
                URL.revokeObjectURL(objectUrl.current);
            }

            objectUrl.current = URL.createObjectURL(file);
            setCover(objectUrl.current);
        }
    };

    return (
        <form onSubmit={(event) => event.preventDefault()} className="mt-6 flex flex-col items-start gap-4 lg:flex-row">
            <AdminCard className="w-full min-w-0 flex-1" aria-label="Isi artikel">
                <AdminField id="article-title" label="Judul artikel" helper={`${title.length} dari ${maxTitle} karakter`}>
                    <Input id="article-title" maxLength={maxTitle} value={title} onChange={(event) => setTitle(event.target.value)} />
                </AdminField>
                <div className="mt-4">
                    <p id="article-body-label" className="text-label text-content">Isi artikel</p>
                    <div className="mt-2 overflow-hidden rounded-control border border-line">
                        <div role="toolbar" aria-label="Format teks" className="flex items-center gap-1 border-b border-line bg-surface-alt px-2">
                            {tools.map((tool) => (
                                <button key={tool.name} type="button" aria-label={tool.name} onMouseDown={(event) => event.preventDefault()} onClick={tool.command} className="grid h-11 w-10 cursor-pointer place-items-center text-label text-content focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest">
                                    {tool.label}
                                </button>
                            ))}
                            <button type="button" disabled aria-label="Sisipkan gambar (belum tersedia)" className="grid h-11 w-10 cursor-not-allowed place-items-center text-content"><ImageIcon aria-hidden="true" className="size-5" /></button>
                        </div>
                        <div
                            ref={body}
                            contentEditable
                            suppressContentEditableWarning
                            role="textbox"
                            aria-multiline="true"
                            aria-labelledby="article-body-label"
                            onInput={countWords}
                            className="min-h-70 p-5 text-body-lg text-content outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_h2]:my-3 [&_h2]:text-h3 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
                        >
                            <EditorBody />
                        </div>
                    </div>
                    <p className="mt-2 text-caption text-content-muted">{words} kata · kira-kira {Math.max(1, Math.ceil(words / 200))} menit dibaca</p>
                </div>
            </AdminCard>
            <div className="flex w-full shrink-0 flex-col gap-4 lg:w-90">
                <AdminCard aria-labelledby="article-cover-title">
                    <div className="flex items-baseline justify-between">
                        <h2 id="article-cover-title" className="text-h3 text-content">Gambar sampul</h2>
                        <button type="button" onClick={() => fileInput.current?.click()} className="cursor-pointer text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Ganti</button>
                    </div>
                    <img src={cover} alt="Gambar sampul artikel" className="mt-3 h-50 w-full rounded-card object-cover" />
                    <input ref={fileInput} type="file" accept="image/jpeg,image/png" className="sr-only" tabIndex={-1} aria-label="Pilih gambar sampul" onChange={(event) => { changeCover(event.target.files?.[0]); event.target.value = ''; }} />
                    <p className="mt-3 text-caption text-content-muted">Ukuran 1200 × 630 px agar tajam saat dibagikan.</p>
                </AdminCard>
                <AdminCard aria-labelledby="article-publish-title">
                    <h2 id="article-publish-title" className="text-h3 text-content">Pengaturan terbit</h2>
                    <fieldset className="mt-3">
                        <legend className="text-label text-content">Kategori</legend>
                        <div className="mt-1 flex flex-wrap gap-x-2">
                            {articleCategories.map((name) => <Chip key={name} selected={name === category} onClick={() => setCategory(name)}>{name}</Chip>)}
                        </div>
                    </fieldset>
                    <AdminField className="mt-3" id="article-summary" label="Ringkasan" helper="Tampil di kartu artikel"><Input id="article-summary" value={summary} onChange={(event) => setSummary(event.target.value)} /></AdminField>
                    <AdminField className="mt-4" id="article-date" label="Tanggal terbit" helper="Bisa diatur untuk tanggal lain">
                        <DatePicker id="article-date" iconPosition="none" placeholder="Langsung saat diterbitkan" value={publishDate} onChange={setPublishDate} />
                    </AdminField>
                    <AdminToggleRow className="mt-4 border-t border-line pt-4" id="article-home" title="Tampilkan di Beranda" description={'Masuk seksi "Artikel terbaru"'} checked={onHome} onCheckedChange={setOnHome} />
                </AdminCard>
            </div>
        </form>
    );
}
