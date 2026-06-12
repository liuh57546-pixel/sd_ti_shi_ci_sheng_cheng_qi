import { Copy } from 'lucide-react';
import { Button } from './FormControls';
import { copyText } from '../utils/exporters';

export function PromptCard({ title, value }: { title: string; value: string }) {
  return (
    <section className="rounded-md border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <Button variant="ghost" onClick={() => copyText(value)}>
          <Copy size={16} />
          复制
        </Button>
      </div>
      <textarea
        value={value}
        readOnly
        className="min-h-[220px] w-full resize-y rounded-b-md border-0 bg-white p-4 text-sm leading-6 text-ink outline-none"
      />
    </section>
  );
}
