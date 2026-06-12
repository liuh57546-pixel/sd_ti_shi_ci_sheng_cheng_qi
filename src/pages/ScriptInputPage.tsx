import { FileText, Save, Upload } from 'lucide-react';
import type { ScriptProject } from '../types';
import { Button, Field, inputClass, textareaClass } from '../components/FormControls';
import { storage } from '../utils/storage';

export function ScriptInputPage({
  project,
  onChange,
}: {
  project: ScriptProject;
  onChange: (project: ScriptProject) => void;
}) {
  const update = (patch: Partial<ScriptProject>) => onChange({ ...project, ...patch, updatedAt: new Date().toISOString() });

  async function importFile(file?: File) {
    if (!file) return;
    const text = await file.text();
    update({ content: text });
  }

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">剧本输入</h1>
        <p className="mt-1 text-sm text-muted">粘贴完整短剧剧本，应用会按剧情功能拆成多组固定15秒提示词。</p>
      </header>

      <section className="grid gap-4 rounded-md border border-line bg-white p-5 shadow-soft">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="正派名字">
            <input
              className={inputClass}
              value={project.protagonistName}
              onChange={(event) => update({ protagonistName: event.target.value })}
              placeholder="例如：林晚 / John"
            />
          </Field>
          <Field label="反派名字">
            <input
              className={inputClass}
              value={project.antagonistName}
              onChange={(event) => update({ antagonistName: event.target.value })}
              placeholder="例如：苏曼 / Karen"
            />
          </Field>
        </div>

        <Field label="整集剧本内容" hint={`当前字数：${project.content.length}`}>
          <textarea
            className={`${textareaClass} min-h-[420px]`}
            value={project.content}
            onChange={(event) => update({ content: event.target.value })}
            placeholder="在这里粘贴完整短剧剧本..."
          />
        </Field>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-panel">
            <Upload size={16} />
            导入 txt / md
            <input type="file" accept=".txt,.md" className="hidden" onChange={(event) => importFile(event.target.files?.[0])} />
          </label>
          <Button variant="ghost" onClick={() => storage.saveDraft(project)}>
            <Save size={16} />
            保存草稿
          </Button>
          <Button variant="ghost" onClick={() => update({ content: '' })}>
            <FileText size={16} />
            清空正文
          </Button>
        </div>
      </section>
    </div>
  );
}
