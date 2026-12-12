import { Fragment } from 'react';
import type { ReactNode } from 'react';
import type {
    ArticleDocument,
    ArticleNode,
} from '@/components/public/article/article-document-types';

const bodyText = 'text-body text-content-muted lg:text-body-lg';

/** Inline content of a block: text nodes with the bold and italic marks. Nothing is injected as HTML. */
function Inline({ nodes }: { nodes: readonly ArticleNode[] | undefined }) {
    return (
        <>
            {(nodes ?? []).map((node, index) => {
                let element: ReactNode = node.text ?? '';
                const marks = node.marks?.map((mark) => mark.type) ?? [];

                if (marks.includes('italic')) {
                    element = <em>{element}</em>;
                }

                if (marks.includes('bold')) {
                    element = <strong>{element}</strong>;
                }

                return <Fragment key={index}>{element}</Fragment>;
            })}
        </>
    );
}

function plainText(node: ArticleNode): string {
    return node.text ?? (node.content ?? []).map(plainText).join('');
}

function List({ node, className }: { node: ArticleNode; className: string }) {
    const items = (node.content ?? []).map((item, index) => (
        <li key={index}>
            {(item.content ?? []).map((child, childIndex) =>
                child.type === 'paragraph' ? (
                    <Fragment key={childIndex}>
                        <Inline nodes={child.content} />
                    </Fragment>
                ) : (
                    <List
                        key={childIndex}
                        node={child}
                        className="ml-4 list-inside"
                    />
                ),
            )}
        </li>
    ));

    return node.type === 'orderedList' ? (
        <ol className={`${className} list-decimal`}>{items}</ol>
    ) : (
        <ul className={`${className} list-disc`}>{items}</ul>
    );
}

/**
 * Read-only renderer of the stored article document, mapped to the article
 * typography of the final: the first paragraph is the lead, a heading directly
 * followed by an ordered list becomes the "steps" block, other headings are h2,
 * plus bullet lists, quotes and images (the server supplies `attrs.src`).
 * Unknown nodes are skipped; nothing is rendered through `innerHTML`.
 */
export function ArticleDocumentView({ body }: { body: ArticleDocument }) {
    const nodes = body.content ?? [];
    const leadIndex = nodes.findIndex((node) => node.type === 'paragraph');
    const blocks: ReactNode[] = [];

    for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const next = nodes[index + 1];

        if (node.type === 'heading' && next?.type === 'orderedList') {
            blocks.push(
                <section
                    key={index}
                    className="rounded-card bg-surface-soft p-5"
                >
                    <h3 className="text-label text-forest lg:text-h3">
                        {plainText(node)}
                    </h3>
                    <List
                        node={next}
                        className="mt-3 text-caption text-content lg:text-body"
                    />
                </section>,
            );
            index += 1;
            continue;
        }

        switch (node.type) {
            case 'paragraph':
                blocks.push(
                    <p
                        key={index}
                        className={
                            index === leadIndex
                                ? 'text-body text-content lg:text-body-lg'
                                : bodyText
                        }
                    >
                        <Inline nodes={node.content} />
                    </p>,
                );
                break;
            case 'heading':
                blocks.push(
                    <h2
                        key={index}
                        className="mt-2 text-section-mobile text-content lg:text-h2"
                    >
                        <Inline nodes={node.content} />
                    </h2>,
                );
                break;
            case 'bulletList':
            case 'orderedList':
                blocks.push(
                    <List
                        key={index}
                        node={node}
                        className={`${bodyText} list-inside`}
                    />,
                );
                break;
            case 'blockquote':
                blocks.push(
                    <blockquote
                        key={index}
                        className={`border-l-2 border-line pl-4 ${bodyText}`}
                    >
                        {(node.content ?? []).map((child, childIndex) => (
                            <p key={childIndex}>
                                <Inline nodes={child.content} />
                            </p>
                        ))}
                    </blockquote>,
                );
                break;
            case 'image':
                if (node.attrs?.src) {
                    blocks.push(
                        <img
                            key={index}
                            src={node.attrs.src}
                            alt={node.attrs.alt ?? ''}
                            className="w-full rounded-card object-cover"
                        />,
                    );
                }

                break;
            default:
                break;
        }
    }

    return <div className="mt-4 flex flex-col gap-4">{blocks}</div>;
}
