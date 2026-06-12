import { useMemo, useState } from 'react';
import type { GenerationResult } from '../types';
import { HistoryList } from '../components/HistoryList';
import { Field, inputClass, selectClass } from '../components/FormControls';
import { genreOptions } from '../data/genres';

export function HistoryPage({
  history,
  onOpen,
  onDelete,
}: {
  history: GenerationResult[];
  onOpen: (result: GenerationResult) => void;
  onDelete: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const filtered = useMemo(
    () =>
      history.filter((item) => {
        const matchQuery = !query || item.analysis.title.toLowerCase().includes(query.toLowerCase());
        const matchGenre = !genre || item.genre === genre;
        return matchQuery && matchGenre;
      }),
    [history, query, genre],
  );

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">历史记录</h1>
        <p className="mt-1 text-sm text-muted">查看、打开、删除和导出本地生成记录。</p>
      </header>
      <section className="grid gap-3 rounded-md border border-line bg-white p-4 md:grid-cols-[1fr_240px]">
        <Field label="按剧名搜索">
          <input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入剧名关键词" />
        </Field>
        <Field label="按类型筛选">
          <select className={selectClass} value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">全部类型</option>
            {genreOptions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
      </section>
      <HistoryList history={filtered} onOpen={onOpen} onDelete={onDelete} />
    </div>
  );
}
