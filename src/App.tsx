import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import {
  Clapperboard,
  Copy,
  FileText,
  GripVertical,
  Loader2,
  Play,
  Plus,
  Save,
  Settings,
  Star,
  Trash2,
  Upload,
  Wifi,
  X,
} from 'lucide-react';
import './App.css';
import { Button, Field, inputClass, selectClass, textareaClass } from './components/FormControls';
import { PromptCard } from './components/PromptCard';
import { TimelineTable } from './components/TimelineTable';
import { genreOptions } from './data/genres';
import { videoModels, visualStyles } from './data/videoModels';
import {
  CLIP_DURATION,
  type AppSettings,
  type GenerationRequest,
  type GenerationResult,
  type PromptGroup,
  type ScriptProject,
} from './types';
import { copyText, groupToText } from './utils/exporters';
import { generateWithOpenAICompatible, testOpenAICompatible } from './utils/llmClient';
import type { ModuleId, ModuleLayouts } from './utils/storage';
import { defaultSettings, storage } from './utils/storage';

function createDraft(): ScriptProject {
  return {
    id: crypto.randomUUID(),
    protagonistName: '',
    antagonistName: '',
    content: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function normalizeDraft(draft: ScriptProject | null): ScriptProject {
  if (!draft) return createDraft();
  return {
    ...createDraft(),
    ...draft,
    protagonistName: draft.protagonistName ?? '',
    antagonistName: draft.antagonistName ?? '',
    content: draft.content ?? '',
  };
}

function trimPromptToStoryboard(prompt: string): string {
  const markers = ['【15秒分镜结构】', '【15秒分镜】', '15秒分镜结构', '15秒分镜', '15-second storyboard', '15-second shot'];
  const lowerPrompt = prompt.toLowerCase();
  const markerIndex = markers
    .map((marker) => lowerPrompt.indexOf(marker.toLowerCase()))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];

  return markerIndex === undefined ? prompt.trim() : prompt.slice(markerIndex).trim();
}

function cleanDisplayedPrompt(prompt: string): string {
  return trimPromptToStoryboard(prompt)
    .replace(/剪辑[:：]\s*[^。；;\n]*(?:[。；;]\s*)?/g, '')
    .replace(/\bEditing\s*[:：]\s*[^.；;\n]*(?:[.；;]\s*)?/gi, '')
    .replace(/【?负面提示词】?[:：]?[\s\S]*$/g, '')
    .replace(/\bNegative prompt\s*[:：]?[\s\S]*$/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function getHistoryKey(item: GenerationResult): string {
  return item.id || `${item.createdAt}-${item.analysis?.title || ''}-${item.genre}-${item.groupCount}`;
}

function getHistoryFingerprint(item: GenerationResult): string {
  return JSON.stringify({
    id: item.id || '',
    createdAt: item.createdAt || '',
    providerId: item.providerId || '',
    modelId: item.modelId || '',
    genre: item.genre || '',
    groupCount: item.groupCount || 0,
    title: item.analysis?.title || '',
    firstPrompt: item.groups?.[0]?.fullPromptCn || item.groups?.[0]?.fullPrompt || '',
  });
}

function App() {
  const [project, setProject] = useState<ScriptProject>(() => normalizeDraft(storage.getDraft()));
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [promptTools, setPromptTools] = useState(() => storage.getPromptTools());
  const [moduleLayouts, setModuleLayouts] = useState<ModuleLayouts>(() => storage.getModuleLayouts());
  const moduleRefs = useRef<Record<ModuleId, HTMLElement | null>>({ model: null, generation: null, script: null, result: null });
  const [providers] = useState(() => storage.getProviders());
  const [history, setHistory] = useState<GenerationResult[]>(() => storage.getHistory());
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [selectedGroup, setSelectedGroup] = useState(1);
  const [fullPromptLanguage, setFullPromptLanguage] = useState<'cn' | 'en'>('cn');
  const [promptPrefix, setPromptPrefix] = useState(() => promptTools.prefix);
  const [promptSuffix, setPromptSuffix] = useState(() => promptTools.suffix);
  const [selectedPrefixPreset, setSelectedPrefixPreset] = useState('');
  const [selectedSuffixPreset, setSelectedSuffixPreset] = useState('');
  const [openPresetMenu, setOpenPresetMenu] = useState<'prefix' | 'suffix' | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => storage.saveSettings(settings), [settings]);
  useEffect(() => storage.saveDraft(project), [project]);
  useEffect(() => storage.savePromptTools(promptTools), [promptTools]);
  useEffect(() => storage.saveModuleLayouts(moduleLayouts), [moduleLayouts]);
  useEffect(() => {
    setPromptTools((current) => ({ ...current, prefix: promptPrefix, suffix: promptSuffix }));
  }, [promptPrefix, promptSuffix]);

  const activeProvider = useMemo(
    () => providers.find((provider) => provider.id === settings.lastProviderId) ?? providers[0],
    [providers, settings.lastProviderId],
  );
  const activeModels = activeProvider?.models ?? [];
  const activeModelId = activeModels.some((model) => model.id === settings.lastModelId)
    ? settings.lastModelId
    : activeModels[0]?.id ?? '';
  const activeGroup = useMemo<PromptGroup | undefined>(
    () => result?.groups.find((group) => group.groupNumber === selectedGroup) ?? result?.groups[0],
    [result, selectedGroup],
  );
  const sortedHistory = useMemo(
    () =>
      [...history].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [history],
  );
  const displayedFullPrompt = useMemo(() => {
    if (!activeGroup) return '';
    const basePrompt =
      fullPromptLanguage === 'cn'
        ? activeGroup.fullPromptCn || activeGroup.fullPrompt
        : activeGroup.fullPromptEn || activeGroup.fullPrompt;

    return [promptPrefix.trim(), cleanDisplayedPrompt(basePrompt), promptSuffix.trim()].filter(Boolean).join('\n\n');
  }, [activeGroup, fullPromptLanguage, promptPrefix, promptSuffix]);
  const resultTextWithAffixes = useMemo(() => {
    if (!result) return '';

    return result.groups
      .map((group) => {
        const basePrompt =
          fullPromptLanguage === 'cn' ? group.fullPromptCn || group.fullPrompt : group.fullPromptEn || group.fullPrompt;
        const prompt = [promptPrefix.trim(), cleanDisplayedPrompt(basePrompt), promptSuffix.trim()].filter(Boolean).join('\n\n');
        return `第${group.groupNumber}组\n\n完整视频提示词：\n${prompt}\n\n${groupToText(group)}`;
      })
      .join('\n\n---\n\n');
  }, [fullPromptLanguage, promptPrefix, promptSuffix, result]);
  const canGenerate = settings.lastGroupCount > 0 && project.content.trim().length > 20 && Boolean(activeModelId);
  const isDomesticStyle = settings.lastVisualStyle === '国内短剧';

  useEffect(() => {
    if (activeProvider && activeModelId && activeModelId !== settings.lastModelId) {
      setSettings((current) => ({ ...current, lastModelId: activeModelId, baseURL: activeProvider.baseURL }));
    }
  }, [activeModelId, activeProvider, settings.lastModelId]);

  function updateProject(patch: Partial<ScriptProject>) {
    setProject({ ...project, ...patch, updatedAt: new Date().toISOString() });
  }

  function updateSettings(patch: Partial<AppSettings>) {
    setSettings({ ...settings, ...patch });
  }

  async function importScript(file?: File) {
    if (!file) return;
    updateProject({ content: await file.text() });
  }

  function buildRequest(): GenerationRequest {
    return {
      scriptId: project.id,
      protagonistName: project.protagonistName,
      antagonistName: project.antagonistName,
      script: project.content,
      genre: settings.lastGenre,
      groupCount: settings.lastGroupCount,
      clipDuration: CLIP_DURATION,
      videoModel: settings.lastVideoModel,
      aspectRatio: '9:16',
      visualStyle: settings.lastVisualStyle,
      marketStyle: settings.lastMarketStyle,
      dialogueLanguage: isDomesticStyle ? 'Chinese' : 'American English',
      dialogueStyle: isDomesticStyle
        ? `短促、自然、有情绪张力、中文短剧台词、${settings.dialogueIntensity}、${settings.dialogueLengthMode}`
        : `short, natural, dramatic, ${settings.dialogueIntensity}, ${settings.dialogueLengthMode}`,
      maxDialogueLinesPerGroup: 3,
      maxWordsPerDialogueLine: 8,
      keyPunchlineMaxWords: 4,
      withSubtitle: false,
      withVoiceover: false,
      providerId: settings.lastProviderId,
      modelId: activeModelId,
      baseURL: activeProvider?.baseURL || defaultSettings.baseURL,
      apiKey: settings.apiKey,
    };
  }

  async function generate() {
    setError('');
    if (!canGenerate) {
      setError('请填写剧本内容，并把生成组数设置为大于 0。');
      return;
    }
    setIsGenerating(true);
    try {
      const generated = await generateWithOpenAICompatible(buildRequest());
      const withProject = { ...generated, projectId: project.id };
      setResult(withProject);
      setSelectedGroup(withProject.groups[0]?.groupNumber ?? 1);
      storage.addHistory(withProject);
      setHistory(storage.getHistory());
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
    } finally {
      setIsGenerating(false);
    }
  }

  async function testConnection() {
    setConnectionMessage('正在测试连接...');
    try {
      setConnectionMessage(await testOpenAICompatible(activeProvider.baseURL, settings.apiKey, activeModelId));
    } catch (err) {
      setConnectionMessage(err instanceof Error ? err.message : '连接失败');
    }
  }

  function saveResult() {
    if (!result) return;
    storage.addHistory(result);
    setHistory(storage.getHistory());
  }

  function loadHistory(item: GenerationResult) {
    setResult(item);
    setSelectedGroup(item.groups[0]?.groupNumber ?? 1);
  }

  function deleteHistoryItem(target: GenerationResult) {
    const targetKey = getHistoryKey(target);
    const targetFingerprint = getHistoryFingerprint(target);
    const nextHistory = history.filter((item) => getHistoryKey(item) !== targetKey && getHistoryFingerprint(item) !== targetFingerprint);
    storage.saveHistory(nextHistory);
    setHistory(nextHistory);
    if (result && (getHistoryKey(result) === targetKey || getHistoryFingerprint(result) === targetFingerprint)) {
      setResult(null);
      setSelectedGroup(1);
    }
  }

  function toggleHistoryPinned(key: string) {
    const nextHistory = storage.getHistory().map((item) => (getHistoryKey(item) === key ? { ...item, pinned: !item.pinned } : item));
    storage.saveHistory(nextHistory);
    setHistory(nextHistory);
  }

  function addPromptPreset(kind: 'prefix' | 'suffix') {
    const value = (kind === 'prefix' ? promptPrefix : promptSuffix).trim();
    if (!value) return;
    setPromptTools((current) => {
      const key = kind === 'prefix' ? 'prefixPresets' : 'suffixPresets';
      const nextPresets = [value, ...current[key].filter((item) => item !== value)].slice(0, 20);
      return { ...current, [key]: nextPresets };
    });
    if (kind === 'prefix') {
      setSelectedPrefixPreset(value);
    } else {
      setSelectedSuffixPreset(value);
    }
  }

  function applyPromptPreset(kind: 'prefix' | 'suffix', value: string) {
    if (!value) return;
    if (kind === 'prefix') {
      setSelectedPrefixPreset(value);
      setPromptPrefix(value);
    } else {
      setSelectedSuffixPreset(value);
      setPromptSuffix(value);
    }
    setOpenPresetMenu(null);
  }

  function deletePromptPreset(kind: 'prefix' | 'suffix', value: string) {
    if (!value) return;
    setPromptTools((current) => {
      const key = kind === 'prefix' ? 'prefixPresets' : 'suffixPresets';
      return { ...current, [key]: current[key].filter((item) => item !== value) };
    });
    if (kind === 'prefix') {
      setSelectedPrefixPreset((current) => (current === value ? '' : current));
      return;
    }
    setSelectedSuffixPreset((current) => (current === value ? '' : current));
  }

  function moduleClass(_moduleId: ModuleId) {
    return `rounded-md border border-line bg-white p-4 shadow-soft`;
  }

  function moduleStyle(moduleId: ModuleId): CSSProperties {
    const layout = moduleLayouts[moduleId];
    return {
      position: 'absolute',
      left: layout.x,
      top: layout.y,
      width: layout.width,
      height: layout.height,
      zIndex: layout.z,
      resize: 'both',
      overflow: 'auto',
      minWidth: 340,
      minHeight: moduleId === 'result' || moduleId === 'script' ? 460 : 170,
    };
  }

  function rememberModuleSize(moduleId: ModuleId) {
    const node = moduleRefs.current[moduleId];
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setModuleLayouts((current) => ({
      ...current,
      [moduleId]: {
        ...current[moduleId],
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      },
    }));
  }

  function bringModuleToFront(moduleId: ModuleId) {
    setModuleLayouts((current) => {
      const maxZ = Math.max(...Object.values(current).map((layout) => layout.z));
      return { ...current, [moduleId]: { ...current[moduleId], z: maxZ + 1 } };
    });
  }

  function startModuleDrag(moduleId: ModuleId, event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const startLayout = moduleLayouts[moduleId];
    bringModuleToFront(moduleId);

    function onMouseMove(moveEvent: globalThis.MouseEvent) {
      const nextX = Math.max(0, startLayout.x + moveEvent.clientX - startX);
      const nextY = Math.max(0, startLayout.y + moveEvent.clientY - startY);
      setModuleLayouts((current) => ({
        ...current,
        [moduleId]: {
          ...current[moduleId],
          x: nextX,
          y: nextY,
        },
      }));
    }

    function onMouseUp() {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      rememberModuleSize(moduleId);
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  function DragHandle({ title, moduleId, children }: { title: string; moduleId: ModuleId; children: ReactNode }) {
    return (
      <div className="mb-3 flex cursor-grab items-center justify-between gap-3 active:cursor-grabbing" onMouseDown={(event) => startModuleDrag(moduleId, event)}>
        <div className="flex items-center gap-2 text-sm font-bold text-ink">{children}</div>
        <div className="inline-flex cursor-grab items-center gap-1 rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold text-muted active:cursor-grabbing">
          <GripVertical size={15} />
          拖拽
          <span className="sr-only">{title}</span>
        </div>
      </div>
    );
  }

  function HistoryList({ compact = false }: { compact?: boolean }) {
    if (!sortedHistory.length) {
      return (
        <div className="rounded-md border border-dashed border-line bg-panel p-6 text-center text-sm text-muted">
          暂无历史记录。生成后会自动出现在这里。
        </div>
      );
    }

    return (
      <div className={`grid gap-2 ${compact ? 'max-h-[260px] overflow-auto pr-1' : 'max-h-[620px] overflow-auto pr-1'}`}>
        {sortedHistory.map((item) => {
          const itemKey = getHistoryKey(item);
          return (
          <div
            key={itemKey}
            className={`grid gap-2 rounded-md border px-3 py-2 text-sm ${
              item.pinned ? 'border-amber-200 bg-amber-50' : 'border-line bg-white'
            }`}
          >
            <button type="button" className="text-left" onClick={() => loadHistory(item)}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink">{item.analysis.title || '未命名短剧'}</span>
                {item.pinned ? <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">已标记</span> : null}
              </div>
              <div className="mt-1 text-xs text-muted">
                {new Date(item.createdAt).toLocaleString()} · {item.genre} · {item.groupCount}组
              </div>
            </button>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={(event) => {
                event.stopPropagation();
                loadHistory(item);
              }}>
                打开
              </Button>
              <Button variant="ghost" onClick={(event) => {
                event.stopPropagation();
                toggleHistoryPinned(itemKey);
              }}>
                <Star size={15} className={item.pinned ? 'fill-amber-400 text-amber-500' : ''} />
                {item.pinned ? '取消标记' : '标记'}
              </Button>
              <Button variant="danger" onClick={(event) => {
                event.stopPropagation();
                deleteHistoryItem(item);
              }}>
                <Trash2 size={15} />
                删除
              </Button>
            </div>
          </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-5 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand text-white">
              <Clapperboard size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink">AI短剧分镜提示词工厂</h1>
              <p className="text-xs text-muted">整集剧本生成多组固定15秒AI视频提示词</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {error ? (
              <pre className="max-h-40 max-w-3xl overflow-auto whitespace-pre-wrap rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </pre>
            ) : null}
            <Button variant="ghost" disabled={!result} onClick={() => result && copyText(resultTextWithAffixes)}>
              <Copy size={16} />
              复制全部
            </Button>
            <Button disabled={isGenerating || !canGenerate} onClick={generate}>
              {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              分析并生成
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto min-h-[1500px] max-w-[1680px] p-4">
        <section
          ref={(node) => {
            moduleRefs.current.model = node;
          }}
          className={moduleClass('model')}
          style={moduleStyle('model')}
          onMouseUp={() => rememberModuleSize('model')}
          onMouseDown={() => bringModuleToFront('model')}
        >
          <DragHandle title="模型设置" moduleId="model">
            <Settings size={18} />
            模型设置
          </DragHandle>
          <div className="grid gap-3 xl:grid-cols-[1.2fr_1.4fr_2fr_auto]">
            <Field label="API 厂商">
              <select
                className={selectClass}
                value={settings.lastProviderId}
                onChange={(event) => {
                  const next = providers.find((provider) => provider.id === event.target.value)!;
                  updateSettings({ lastProviderId: next.id, lastModelId: next.models[0]?.id ?? '', baseURL: next.baseURL });
                }}
              >
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="模型">
              <select className={selectClass} value={activeModelId} onChange={(event) => updateSettings({ lastModelId: event.target.value })}>
                {activeModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.displayName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="API Key">
              <input className={inputClass} type="password" value={settings.apiKey} onChange={(event) => updateSettings({ apiKey: event.target.value })} />
            </Field>
            <div className="flex items-end gap-2">
              <Button variant="ghost" onClick={testConnection}>
                <Wifi size={16} />
                测试
              </Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span>当前接口地址已内置：{activeProvider.baseURL}</span>
            <span>{connectionMessage || '只需要选择厂商、模型并填写 API Key。'}</span>
          </div>
        </section>

        <section
          ref={(node) => {
            moduleRefs.current.generation = node;
          }}
          className={moduleClass('generation')}
          style={moduleStyle('generation')}
          onMouseUp={() => rememberModuleSize('generation')}
          onMouseDown={() => bringModuleToFront('generation')}
        >
          <DragHandle title="生成设置" moduleId="generation">
            <FileText size={18} />
            生成设置
          </DragHandle>
          <div className="grid gap-3 lg:grid-cols-4 xl:grid-cols-6">
            <Field label="剧本类型">
              <select className={selectClass} value={settings.lastGenre} onChange={(event) => updateSettings({ lastGenre: event.target.value })}>
                {genreOptions.map((genre) => (
                  <option key={genre}>{genre}</option>
                ))}
              </select>
            </Field>
            <Field label="生成组数">
              <input
                className={inputClass}
                type="number"
                min={0}
                step={1}
                value={settings.lastGroupCount}
                onChange={(event) => updateSettings({ lastGroupCount: Math.max(0, Number(event.target.value) || 0) })}
              />
            </Field>
            <Field label="视频模型">
              <select className={selectClass} value={settings.lastVideoModel} onChange={(event) => updateSettings({ lastVideoModel: event.target.value })}>
                {videoModels.map((model) => (
                  <option key={model}>{model}</option>
                ))}
              </select>
            </Field>
            <Field label="输出风格">
              <select className={selectClass} value={settings.lastVisualStyle} onChange={(event) => updateSettings({ lastVisualStyle: event.target.value })}>
                {visualStyles.map((style) => (
                  <option key={style}>{style}</option>
                ))}
              </select>
            </Field>
            <Field label="台词强度">
              <select
                className={selectClass}
                value={settings.dialogueIntensity}
                onChange={(event) => updateSettings({ dialogueIntensity: event.target.value as AppSettings['dialogueIntensity'] })}
              >
                <option value="restrained">克制</option>
                <option value="standard">标准</option>
                <option value="high-conflict">强冲突</option>
              </select>
            </Field>
            <Field label="固定规则">
              <div className="rounded-md border border-teal-100 bg-teal-50 px-3 py-2 text-sm font-semibold text-brand">
                15 seconds · {isDomesticStyle ? '中文台词' : 'American English'}
              </div>
            </Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted">
            <span>时间轴固定：0-3s / 3-6s / 6-10s / 10-13s / 13-15s</span>
            <span>字幕、心声、旁白只按剧本内容生成，不做全局强制添加。</span>
          </div>
        </section>

          <div
            ref={(node) => {
              moduleRefs.current.script = node;
            }}
            className={`grid content-start gap-4 ${moduleClass('script')}`}
            style={moduleStyle('script')}
            onMouseUp={() => rememberModuleSize('script')}
            onMouseDown={() => bringModuleToFront('script')}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex cursor-grab items-center gap-2 text-sm font-bold text-ink active:cursor-grabbing" onMouseDown={(event) => startModuleDrag('script', event)}>
                  <GripVertical size={15} className="text-muted" />
                  剧本输入
                </div>
                <div className="text-xs text-muted">填写正派和反派名字后，生成时会按剧情设计更合适的表演。</div>
              </div>
              <div className="flex gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-panel">
                  <Upload size={16} />
                  导入
                  <input type="file" accept=".txt,.md" className="hidden" onChange={(event) => importScript(event.target.files?.[0])} />
                </label>
                <Button variant="ghost" onClick={() => storage.saveDraft(project)}>
                  <Save size={16} />
                  保存
                </Button>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="正派名字">
                <input
                  className={inputClass}
                  value={project.protagonistName}
                  onChange={(event) => updateProject({ protagonistName: event.target.value })}
                  placeholder="例如：林晚 / John"
                />
              </Field>
              <Field label="反派名字">
                <input
                  className={inputClass}
                  value={project.antagonistName}
                  onChange={(event) => updateProject({ antagonistName: event.target.value })}
                  placeholder="例如：苏曼 / Karen"
                />
              </Field>
            </div>
            <section className="grid gap-3 rounded-md border border-line bg-panel p-3 md:grid-cols-2">
              <div className="grid gap-2 text-sm font-medium text-ink">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>前缀提示词（可选）</span>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" disabled={!promptPrefix.trim()} onClick={() => addPromptPreset('prefix')}>
                      <Plus size={15} />
                      添加到预设
                    </Button>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenPresetMenu(openPresetMenu === 'prefix' ? null : 'prefix')}
                        className="inline-flex h-10 min-w-[112px] items-center justify-between gap-3 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink transition hover:bg-panel"
                      >
                        <span>{selectedPrefixPreset ? selectedPrefixPreset.slice(0, 8) : '预设'}</span>
                        <span className="text-xs text-muted">▼</span>
                      </button>
                      {openPresetMenu === 'prefix' ? (
                        <div className="absolute right-0 top-11 z-30 w-[280px] overflow-hidden rounded-md border border-line bg-white shadow-lg">
                          {promptTools.prefixPresets.length ? (
                            promptTools.prefixPresets.map((preset) => (
                              <div key={preset} className="grid grid-cols-[1fr_34px] border-b border-line last:border-b-0">
                                <button
                                  type="button"
                                  onClick={() => applyPromptPreset('prefix', preset)}
                                  className="truncate px-3 py-2 text-left text-sm font-normal text-ink hover:bg-teal-50"
                                  title={preset}
                                >
                                  {preset}
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    deletePromptPreset('prefix', preset);
                                  }}
                                  className="flex items-center justify-center text-muted hover:bg-red-50 hover:text-red-600"
                                  title="删除这个预设"
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-sm font-normal text-muted">暂无预设</div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
                <textarea
                  className={`${textareaClass} min-h-[86px]`}
                  value={promptPrefix}
                  onChange={(event) => setPromptPrefix(event.target.value)}
                  placeholder="填写后会自动添加到每组完整提示词最前面。"
                />
              </div>
              <div className="grid gap-2 text-sm font-medium text-ink">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>后缀提示词（可选）</span>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" disabled={!promptSuffix.trim()} onClick={() => addPromptPreset('suffix')}>
                      <Plus size={15} />
                      添加到预设
                    </Button>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenPresetMenu(openPresetMenu === 'suffix' ? null : 'suffix')}
                        className="inline-flex h-10 min-w-[112px] items-center justify-between gap-3 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink transition hover:bg-panel"
                      >
                        <span>{selectedSuffixPreset ? selectedSuffixPreset.slice(0, 8) : '预设'}</span>
                        <span className="text-xs text-muted">▼</span>
                      </button>
                      {openPresetMenu === 'suffix' ? (
                        <div className="absolute right-0 top-11 z-30 w-[280px] overflow-hidden rounded-md border border-line bg-white shadow-lg">
                          {promptTools.suffixPresets.length ? (
                            promptTools.suffixPresets.map((preset) => (
                              <div key={preset} className="grid grid-cols-[1fr_34px] border-b border-line last:border-b-0">
                                <button
                                  type="button"
                                  onClick={() => applyPromptPreset('suffix', preset)}
                                  className="truncate px-3 py-2 text-left text-sm font-normal text-ink hover:bg-teal-50"
                                  title={preset}
                                >
                                  {preset}
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    deletePromptPreset('suffix', preset);
                                  }}
                                  className="flex items-center justify-center text-muted hover:bg-red-50 hover:text-red-600"
                                  title="删除这个预设"
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-sm font-normal text-muted">暂无预设</div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
                <textarea
                  className={`${textareaClass} min-h-[86px]`}
                  value={promptSuffix}
                  onChange={(event) => setPromptSuffix(event.target.value)}
                  placeholder="填写后会自动添加到每组完整提示词最后面。"
                />
              </div>
            </section>
            <div className="grid gap-2 text-sm font-medium text-ink">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>完整剧本内容</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-normal text-muted">当前字数：{project.content.length}</span>
                  <Button variant="danger" disabled={!project.content} onClick={() => updateProject({ content: '' })}>
                    <Trash2 size={15} />
                    清空剧本
                  </Button>
                </div>
              </div>
              <textarea
                className={`${textareaClass} min-h-[650px]`}
                value={project.content}
                onChange={(event) => updateProject({ content: event.target.value })}
                placeholder="粘贴整集短剧剧本。生成时会先分析人物关系、冲突、爽点和镜头功能，再拆成多组15秒提示词。"
              />
            </div>
          </div>

          <div
            ref={(node) => {
              moduleRefs.current.result = node;
            }}
            className={`grid content-start gap-4 ${moduleClass('result')}`}
            style={moduleStyle('result')}
            onMouseUp={() => rememberModuleSize('result')}
            onMouseDown={() => bringModuleToFront('result')}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex cursor-grab items-center gap-2 text-sm font-bold text-ink active:cursor-grabbing" onMouseDown={(event) => startModuleDrag('result', event)}>
                  <GripVertical size={15} className="text-muted" />
                  生成结果
                </div>
                <div className="text-xs text-muted">分组列表、15秒分镜、提示词、台词风险和评分都在这里。</div>
              </div>
              {result ? (
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" onClick={() => copyText(resultTextWithAffixes)}>
                    <Copy size={16} />
                    复制全部
                  </Button>
                  {activeGroup ? (
                    <Button variant="ghost" onClick={() => copyText(displayedFullPrompt || groupToText(activeGroup))}>
                      <Copy size={16} />
                      复制当前组
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>

            {!result || !activeGroup ? (
              <div className="grid gap-3 rounded-md border border-dashed border-line bg-panel p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-ink">历史记录</div>
                    <div className="text-xs text-muted">新打开程序会直接显示这里，点击任意记录即可加载。</div>
                  </div>
                  <Clapperboard className="text-brand" size={30} />
                </div>
                <HistoryList />
              </div>
            ) : (
              <div className="grid gap-4">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {result.groups.map((group) => (
                    <button
                      key={group.groupNumber}
                      type="button"
                      onClick={() => setSelectedGroup(group.groupNumber)}
                      className={`min-w-[170px] rounded-md border p-3 text-left text-sm ${
                        group.groupNumber === activeGroup.groupNumber ? 'border-brand bg-teal-50' : 'border-line bg-white hover:bg-panel'
                      }`}
                    >
                      <div className="font-semibold">
                        第{group.groupNumber}组 · {group.qualityScore.total}分
                      </div>
                      <div className="mt-1 line-clamp-2 text-xs text-muted">{group.storyFunction}</div>
                    </button>
                  ))}
                </div>

                <section className="rounded-md border border-line bg-panel p-3">
                  <div className="text-sm font-semibold text-ink">{activeGroup.sourceSummary}</div>
                  <div className="mt-2 grid gap-2 text-sm text-muted md:grid-cols-2">
                    <div>剧情功能：{activeGroup.storyFunction}</div>
                    <div>情绪目标：{activeGroup.emotionGoal}</div>
                  </div>
                </section>

                <div className="flex justify-end">
                  <div className="inline-flex rounded-md border border-line bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setFullPromptLanguage('cn')}
                      className={`rounded px-3 py-1 text-xs font-semibold ${
                        fullPromptLanguage === 'cn' ? 'bg-brand text-white' : 'text-ink hover:bg-panel'
                      }`}
                    >
                      中文
                    </button>
                    <button
                      type="button"
                      onClick={() => setFullPromptLanguage('en')}
                      className={`rounded px-3 py-1 text-xs font-semibold ${
                        fullPromptLanguage === 'en' ? 'bg-brand text-white' : 'text-ink hover:bg-panel'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <PromptCard
                  title={fullPromptLanguage === 'cn' ? '完整视频提示词（中文，台词为英文）' : 'Full Video Prompt (English)'}
                  value={displayedFullPrompt}
                />

                <section>
                  <div className="mb-2 text-sm font-bold text-ink">15秒分镜表</div>
                  <TimelineTable timeline={activeGroup.timeline} />
                </section>

                <section className="rounded-md border border-line bg-white p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="text-sm font-bold text-ink">历史记录</div>
                    <Button variant="ghost" onClick={saveResult}>
                      <Save size={16} />
                      保存当前结果
                    </Button>
                  </div>
                  <HistoryList compact />
                </section>
              </div>
            )}
          </div>
      </main>
    </div>
  );
}

export default App;
