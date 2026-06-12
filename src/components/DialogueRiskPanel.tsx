import type { PromptGroup } from '../types';

export function DialogueRiskPanel({ group }: { group: PromptGroup }) {
  return (
    <div className="grid gap-4">
      <div className="rounded-md border border-line bg-white">
        <div className="border-b border-line px-4 py-3 text-sm font-semibold">英文台词列表</div>
        <div className="divide-y divide-line">
          {group.englishDialogueLines.map((line, index) => (
            <div key={`${line.line}-${index}`} className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 text-sm">
              <div>
                <div className="font-medium">"{line.line}"</div>
                <div className="text-muted">{line.speaker || '角色'}</div>
              </div>
              <div className="text-right text-xs text-muted">
                <div>{line.wordCount} words</div>
                <div>{line.risk}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="mb-2 font-semibold">台词风险提示</div>
        <ul className="list-inside list-disc space-y-1">
          {group.dialogueRiskTips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
