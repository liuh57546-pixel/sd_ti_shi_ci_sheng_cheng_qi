import { Download, Copy } from 'lucide-react';
import type { GenerationResult, PromptGroup } from '../types';
import { Button } from './FormControls';
import { copyText, downloadFile, groupToText, resultToText } from '../utils/exporters';

export function ExportButtons({ result, group }: { result: GenerationResult; group?: PromptGroup }) {
  const title = result.analysis.title || 'short-drama-prompts';
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost" onClick={() => copyText(resultToText(result))}>
        <Copy size={16} />
        复制全部
      </Button>
      {group ? (
        <Button variant="ghost" onClick={() => copyText(groupToText(group))}>
          <Copy size={16} />
          复制当前组
        </Button>
      ) : null}
      <Button variant="secondary" onClick={() => downloadFile(`${title}.txt`, resultToText(result), 'text/plain;charset=utf-8')}>
        <Download size={16} />
        导出 TXT
      </Button>
      <Button
        variant="secondary"
        onClick={() => downloadFile(`${title}.json`, JSON.stringify(result, null, 2), 'application/json;charset=utf-8')}
      >
        <Download size={16} />
        导出 JSON
      </Button>
    </div>
  );
}
