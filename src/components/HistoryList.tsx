import { Trash2, FolderOpen } from 'lucide-react';
import type { GenerationResult } from '../types';
import { Button } from './FormControls';

export function HistoryList({
  history,
  onOpen,
  onDelete,
}: {
  history: GenerationResult[];
  onOpen: (result: GenerationResult) => void;
  onDelete: (id: string) => void;
}) {
  if (!history.length) {
    return <div className="rounded-md border border-dashed border-line bg-white p-8 text-center text-muted">还没有历史记录。</div>;
  }
  return (
    <div className="grid gap-3">
      {history.map((item) => (
        <article key={item.id} className="rounded-md border border-line bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">{item.analysis.title || '未命名短剧'}</h3>
              <p className="mt-1 text-sm text-muted">
                第{item.analysis.episode || '-'}集 · {item.genre} · {item.groupCount}组 · {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => onOpen(item)}>
                <FolderOpen size={16} />
                打开
              </Button>
              <Button variant="danger" onClick={() => onDelete(item.id)}>
                <Trash2 size={16} />
                删除
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
