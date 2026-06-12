import type { AppSettings } from '../types';
import { genreOptions } from '../data/genres';
import { groupCountOptions, videoModels, visualStyles } from '../data/videoModels';
import { Field, inputClass, selectClass } from '../components/FormControls';

export function GenerateSettingsPage({
  settings,
  onChange,
}: {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}) {
  const update = (patch: Partial<AppSettings>) => onChange({ ...settings, ...patch });

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">生成设置</h1>
        <p className="mt-1 text-sm text-muted">单组视频时长已固定为 15 seconds，只选择生成组数和短剧风格。</p>
      </header>

      <section className="grid gap-4 rounded-md border border-line bg-white p-5 shadow-soft md:grid-cols-2">
        <Field label="剧本类型">
          <select className={selectClass} value={settings.lastGenre} onChange={(event) => update({ lastGenre: event.target.value })}>
            {genreOptions.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </Field>

        <Field label="生成组数">
          <div className="flex flex-wrap gap-2">
            {groupCountOptions.map((count) => (
              <button
                type="button"
                key={count}
                onClick={() => update({ lastGroupCount: count })}
                className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                  settings.lastGroupCount === count ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:bg-panel'
                }`}
              >
                {count}组
              </button>
            ))}
            <input
              className={`${inputClass} w-24`}
              type="number"
              min={1}
              max={40}
              value={settings.lastGroupCount}
              onChange={(event) => update({ lastGroupCount: Number(event.target.value) || 1 })}
            />
          </div>
        </Field>

        <Field label="目标AI视频模型">
          <select className={selectClass} value={settings.lastVideoModel} onChange={(event) => update({ lastVideoModel: event.target.value })}>
            {videoModels.map((model) => (
              <option key={model}>{model}</option>
            ))}
          </select>
        </Field>

        <Field label="输出风格">
          <select className={selectClass} value={settings.lastVisualStyle} onChange={(event) => update({ lastVisualStyle: event.target.value })}>
            {visualStyles.map((style) => (
              <option key={style}>{style}</option>
            ))}
          </select>
        </Field>

        <Field label="台词强度">
          <select className={selectClass} value={settings.dialogueIntensity} onChange={(event) => update({ dialogueIntensity: event.target.value as AppSettings['dialogueIntensity'] })}>
            <option value="restrained">克制</option>
            <option value="standard">标准</option>
            <option value="high-conflict">强冲突</option>
          </select>
        </Field>

        <Field label="英文台词长度">
          <select className={selectClass} value={settings.dialogueLengthMode} onChange={(event) => update({ dialogueLengthMode: event.target.value as AppSettings['dialogueLengthMode'] })}>
            <option value="short">短</option>
            <option value="ultra-short">极短</option>
          </select>
        </Field>

        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input type="checkbox" checked={settings.withSubtitle} onChange={(event) => update({ withSubtitle: event.target.checked })} />
          加入字幕
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input type="checkbox" checked={settings.withVoiceover} onChange={(event) => update({ withVoiceover: event.target.checked })} />
          加入旁白
        </label>
      </section>
    </div>
  );
}
