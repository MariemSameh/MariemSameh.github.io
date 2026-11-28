import { useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Info, Lock } from 'lucide-react';
import { API_ENDPOINTS } from '../../content/lab';
import { PROJECTS } from '../../content/projects';
import type { HttpMethod } from '../../content/types';
import { sound } from '../../lib/audio';
import { useCopy } from '../os/apps';

export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#55E6F2',
  POST: '#9565FF',
  PUT: '#4D8DFF',
  DELETE: '#FF7A90',
};

function statusColor(s: number) {
  if (s < 300) return '#4ADE80';
  if (s < 400) return '#55E6F2';
  if (s < 500) return '#FBBF24';
  return '#FF7A90';
}

/** Minimal, safe JSON/text highlighter (tokenizes; never injects HTML). */
export function Code({ text }: { text: string }) {
  const nodes = useMemo(() => {
    const out: ReactNode[] = [];
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|(\/\/.*$)/gm;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      if (m[1]) {
        out.push(
          <span key={k++} className={m[2] ? 'text-[#8FB8FF]' : 'text-[#9CF0C4]'}>
            {m[1]}
          </span>,
        );
        if (m[2]) out.push(m[2]);
      } else if (m[3]) out.push(<span key={k++} className="text-violet">{m[3]}</span>);
      else if (m[4]) out.push(<span key={k++} className="text-[#F7C97E]">{m[4]}</span>);
      else if (m[5]) out.push(<span key={k++} className="text-dim italic">{m[5]}</span>);
      last = re.lastIndex;
    }
    out.push(text.slice(last));
    return out;
  }, [text]);
  return <code className="block font-mono text-[12px] leading-relaxed whitespace-pre text-ink/85">{nodes}</code>;
}

export function ApiExplorer() {
  const [id, setId] = useState(API_ENDPOINTS[0]!.id);
  const [resIdx, setResIdx] = useState(0);
  const ep = API_ENDPOINTS.find((e) => e.id === id)!;
  const res = ep.responses[resIdx] ?? ep.responses[0]!;
  const { copied, copy } = useCopy();
  const groups = PROJECTS.filter((p) => API_ENDPOINTS.some((e) => e.projectSlug === p.slug));
  const curl = `curl -X ${ep.method} "https://<host>${ep.path}${ep.request?.query ?? ''}"${(ep.request?.headers ?? []).map((h) => ` \\\n  -H "${h}"`).join('')}${ep.request?.contentType && ep.request.contentType !== 'multipart/form-data' ? ` \\\n  -H "Content-Type: ${ep.request.contentType}"` : ''}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[19rem_1fr]">
      <nav aria-label="Endpoints" className="thin-scrollbar max-h-[34rem] space-y-5 overflow-y-auto pr-1 max-lg:max-h-none max-lg:overflow-visible" data-lenis-prevent>
        {groups.map((p) => (
          <div key={p.slug}>
            <p className="mb-2 font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: p.theme.accent }}>
              {p.name}
            </p>
            <ul className="space-y-1">
              {API_ENDPOINTS.filter((e) => e.projectSlug === p.slug).map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => {
                      sound.click();
                      setId(e.id);
                      setResIdx(0);
                    }}
                    aria-current={e.id === id ? 'true' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${e.id === id ? 'border-cyan/40 bg-cyan/5' : 'border-transparent hover:bg-white/5'}`}
                  >
                    <span className="w-12 shrink-0 font-mono text-[10px] font-bold" style={{ color: METHOD_COLORS[e.method] }}>
                      {e.method}
                    </span>
                    <span className="min-w-0 truncate font-mono text-[11.5px] text-ink/90">{e.path}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        <motion.div key={ep.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="min-w-0 space-y-4">
          <div className="glass rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-void" style={{ background: METHOD_COLORS[ep.method] }}>
                {ep.method}
              </span>
              <code className="min-w-0 font-mono text-sm break-all text-ink">{ep.path}</code>
              <span className="chip ml-auto">
                <Lock size={11} aria-hidden="true" /> {ep.access}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mist">{ep.summary}</p>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="min-w-0 overflow-hidden rounded-2xl border border-mist/10 bg-[#060912]/80" aria-label="Request">
              <header className="flex items-center justify-between border-b border-mist/10 px-4 py-2.5">
                <span className="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Request</span>
                <button type="button" onClick={() => copy(curl)} className="chip hover:text-ink" aria-label="Copy as curl">
                  {copied === curl ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />} curl
                </button>
              </header>
              <div className="thin-scrollbar overflow-x-auto p-4" data-lenis-prevent>
                {ep.request?.query && (
                  <p className="mb-3 font-mono text-[12px] break-all text-ink/80">
                    <span className="text-dim">query </span>
                    {ep.request.query}
                  </p>
                )}
                {ep.request?.headers?.map((h) => (
                  <p key={h} className="font-mono text-[12px] text-ink/80">
                    <span className="text-[#8FB8FF]">{h.split(':')[0]}</span>:{h.slice(h.indexOf(':') + 1)}
                  </p>
                ))}
                {ep.request?.contentType && (
                  <p className="font-mono text-[12px] text-ink/80">
                    <span className="text-[#8FB8FF]">Content-Type</span>: {ep.request.contentType}
                  </p>
                )}
                {ep.request?.body && (
                  <div className="mt-3">
                    <Code text={ep.request.body} />
                  </div>
                )}
                {!ep.request?.body && !ep.request?.query && !ep.request?.headers && <p className="font-mono text-xs text-dim">No body.</p>}
              </div>
            </section>

            <section className="min-w-0 overflow-hidden rounded-2xl border border-mist/10 bg-[#060912]/80" aria-label="Response">
              <header className="flex flex-wrap items-center gap-1.5 border-b border-mist/10 px-3 py-2">
                <span className="mr-1 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Response</span>
                {ep.responses.map((r, i) => (
                  <button
                    key={`${r.status}-${i}`}
                    type="button"
                    onClick={() => setResIdx(i)}
                    aria-pressed={i === resIdx}
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition ${i === resIdx ? 'bg-white/10' : 'opacity-60 hover:opacity-100'}`}
                    style={{ color: statusColor(r.status) }}
                  >
                    {r.status}
                  </button>
                ))}
              </header>
              <div className="thin-scrollbar overflow-x-auto p-4" data-lenis-prevent>
                <p className="mb-3 font-mono text-[12px]">
                  <span style={{ color: statusColor(res.status) }}>
                    HTTP {res.status} {res.label}
                  </span>
                </p>
                <Code text={res.body} />
              </div>
            </section>
          </div>
          {ep.note && (
            <p className="flex gap-2 text-xs leading-relaxed text-dim">
              <Info size={14} className="mt-0.5 shrink-0 text-mist" aria-hidden="true" />
              {ep.note}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
