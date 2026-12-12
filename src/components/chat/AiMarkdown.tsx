import Markdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

// No raw HTML, images, forms, media, iframes or renderer plugins that create HTML.
const elements = ['p','h1','h2','h3','h4','h5','h6','strong','em','ul','ol','li','table','thead','tbody','tr','th','td','blockquote','pre','code','a','br','hr','del'];
export function safeChatUrl(url: string) {
  const value = defaultUrlTransform(url);
  // Explicit http(s) only. No relative/protocol-relative navigation, mailto or data.
  if (!/^https?:\/\//i.test(value)) return '';
  try { const parsed = new URL(value); return parsed.username || parsed.password ? '' : parsed.href; }
  catch { return ''; }
}
// Keep renderer identities stable: scrolling updates transcript state, and
// recreating component types would remount a focused table/code block.
const markdownComponents: Components = {
        h1: ({children}) => <h3 className="mb-3 mt-7 text-xl font-semibold leading-snug">{children}</h3>,
        h2: ({children}) => <h3 className="mb-3 mt-6 text-lg font-semibold leading-snug">{children}</h3>,
        h3: ({children}) => <h4 className="mb-2 mt-5 font-semibold">{children}</h4>,
        h4: ({children}) => <h4 className="mb-2 mt-5 font-semibold">{children}</h4>,
        h5: ({children}) => <h4 className="mb-2 mt-5 font-semibold">{children}</h4>,
        h6: ({children}) => <h4 className="mb-2 mt-5 font-semibold">{children}</h4>,
        p: ({children}) => <p className="my-3">{children}</p>,
        ul: ({children}) => <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>,
        ol: ({children, start}) => <ol start={start} className="my-3 list-decimal space-y-1 pl-6">{children}</ol>,
        blockquote: ({children}) => <blockquote className="my-4 border-l-2 border-primary pl-4 text-text-light">{children}</blockquote>,
        pre: ({children}) => <pre tabIndex={0} role="group" aria-label="Code block" className="my-4 max-w-full focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 overflow-x-auto overscroll-x-contain rounded-card border border-border bg-surface-dark p-4 text-sm leading-relaxed [overflow-wrap:normal] whitespace-pre [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-sm">{children}</pre>,
        code: ({children}) => <code className="rounded bg-surface-dark px-1 py-0.5 font-mono text-[0.875em]">{children}</code>,
        table: ({children}) => <div tabIndex={0} role="group" aria-label="Scrollable table" className="my-4 max-w-full focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 overflow-x-auto overscroll-x-contain rounded-control border border-border"><table className="min-w-full w-max table-auto border-collapse text-left text-sm [overflow-wrap:normal] [word-break:normal]">{children}</table></div>,
        th: ({children}) => <th scope="col" className="min-w-40 max-w-96 border-b border-border bg-surface-dark px-3 py-2 font-semibold [overflow-wrap:normal] [word-break:normal]">{children}</th>,
        td: ({children}) => <td className="min-w-40 max-w-96 border-b border-border px-3 py-2 align-top [overflow-wrap:normal] [word-break:normal]">{children}</td>,
        a: ({href, children}) => href ? <a href={href} target="_blank" rel="noopener noreferrer" className="rounded text-primary underline underline-offset-4">{children}<span className="sr-only"> (opens in a new tab)</span></a> : <span>{children}</span>,

};

export default function AiMarkdown({ content }: { content: string }) {
  return <div className="ai-markdown min-w-0 text-base leading-[1.8] text-text [overflow-wrap:anywhere]" dir="auto">
    <Markdown remarkPlugins={[remarkGfm]} skipHtml allowedElements={elements} unwrapDisallowed urlTransform={safeChatUrl}
      components={markdownComponents}>{content}</Markdown>
  </div>;
}
