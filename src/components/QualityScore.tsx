import type { QualityScore as Score } from '../types';

const labels: Array<[keyof Score, string]> = [
  ['conflict', '冲突'],
  ['clarity', '关系'],
  ['emotion', '情绪'],
  ['camera', '镜头'],
  ['dialogue', '台词'],
  ['suspenseOrSatisfaction', '爽点'],
  ['aiFeasibility', '可生成'],
  ['hook', '钩子'],
];

export function QualityScore({ score }: { score: Score }) {
  return (
    <div className="rounded-md border border-line bg-white p-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-semibold text-muted">质量评分</span>
        <span className="text-3xl font-bold text-brand">{score.total}</span>
      </div>
      <div className="mt-4 grid gap-3">
        {labels.map(([key, label]) => (
          <div key={key}>
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>{label}</span>
              <span>{score[key]}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${Math.min(Number(score[key]), 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
