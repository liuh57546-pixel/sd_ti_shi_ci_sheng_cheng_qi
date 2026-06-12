import { useMemo, useState } from 'react';
import type { GenerationResult, PromptGroup } from '../types';
import { Button } from '../components/FormControls';
import { TimelineTable } from '../components/TimelineTable';
import { PromptCard } from '../components/PromptCard';
import { DialogueRiskPanel } from '../components/DialogueRiskPanel';
import { QualityScore } from '../components/QualityScore';
import { ExportButtons } from '../components/ExportButtons';

type ResultTab = 'full' | 'short' | 'dialogue' | 'edit' | 'score';

export function ResultPage({ result, onSave }: { result: GenerationResult | null; onSave: (result: GenerationResult) => void }) {
  const [selectedGroup, setSelectedGroup] = useState(1);
  const [tab, setTab] = useState<ResultTab>('full');
  const group = useMemo<PromptGroup | undefined>(() => result?.groups.find((item) => item.groupNumber === selectedGroup) ?? result?.groups[0], [result, selectedGroup]);

  if (!result || !group) {
    return <div className="rounded-md border border-dashed border-line bg-white p-10 text-center text-muted">生成后会在这里显示分镜和提示词。</div>;
  }

  const tabs: Array<[ResultTab, string]> = [
    ['full', '完整提示词'],
    ['short', '精简提示词'],
    ['dialogue', '英文台词'],
    ['edit', '剪辑建议'],
    ['score', '质量评分'],
  ];

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">生成结果</h1>
          <p className="mt-1 text-sm text-muted">
            {result.analysis.title} · 第{result.analysis.episode}集 · {result.groupCount}组固定15秒提示词
          </p>
        </div>
        <ExportButtons result={result} group={group} />
      </header>

      <div className="grid gap-4 xl:grid-cols-[240px_1fr_420px]">
        <aside className="grid content-start gap-2">
          {result.groups.map((item) => (
            <button
              key={item.groupNumber}
              type="button"
              onClick={() => setSelectedGroup(item.groupNumber)}
              className={`rounded-md border p-3 text-left text-sm ${
                item.groupNumber === group.groupNumber ? 'border-brand bg-teal-50' : 'border-line bg-white hover:bg-panel'
              }`}
            >
              <div className="font-semibold">第{item.groupNumber}组 · {item.qualityScore.total}分</div>
              <div className="mt-1 text-muted">{item.storyFunction}</div>
            </button>
          ))}
          <Button variant="secondary" onClick={() => onSave(result)}>
            保存历史记录
          </Button>
        </aside>

        <main className="grid gap-4">
          <section className="rounded-md border border-line bg-white p-4">
            <div className="text-sm text-muted">原剧本对应段落</div>
            <div className="mt-1 font-medium text-ink">{group.sourceSummary}</div>
            <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
              <div><span className="text-muted">剧情功能：</span>{group.storyFunction}</div>
              <div><span className="text-muted">情绪目标：</span>{group.emotionGoal}</div>
            </div>
          </section>
          <TimelineTable timeline={group.timeline} />
        </main>

        <aside className="grid content-start gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-md px-3 py-2 text-xs font-semibold ${tab === key ? 'bg-brand text-white' : 'border border-line bg-white text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === 'full' ? <PromptCard title="完整视频提示词" value={group.fullPrompt} /> : null}
          {tab === 'short' ? <PromptCard title="精简版提示词" value={group.shortPrompt} /> : null}
          {tab === 'dialogue' ? <DialogueRiskPanel group={group} /> : null}
          {tab === 'edit' ? <PromptCard title="剪辑与音效建议" value={[...group.editingTips, ...group.soundTips].join('\n')} /> : null}
          {tab === 'score' ? <QualityScore score={group.qualityScore} /> : null}
        </aside>
      </div>
    </div>
  );
}
