import { defaultProviders } from '../data/defaultProviders';
import type { AppSettings, GenerationResult, ProviderConfig, ScriptProject } from '../types';

const keys = {
  settings: 'promptFactory.v2.settings',
  providers: 'promptFactory.providers',
  history: 'promptFactory.history',
  draft: 'promptFactory.draft',
  promptTools: 'promptFactory.promptTools',
  moduleOrder: 'promptFactory.moduleOrder',
  moduleSizes: 'promptFactory.moduleSizes',
  moduleLayouts: 'promptFactory.moduleLayouts',
};

export interface PromptToolsState {
  prefix: string;
  suffix: string;
  prefixPresets: string[];
  suffixPresets: string[];
}

export const defaultPromptTools: PromptToolsState = {
  prefix: '',
  suffix: '',
  prefixPresets: [],
  suffixPresets: [],
};

export type ModuleId = 'model' | 'generation' | 'script' | 'result';
export const defaultModuleOrder: ModuleId[] = ['model', 'generation', 'script', 'result'];
export type ModuleSizes = Partial<Record<ModuleId, { width: number; height: number }>>;
export type ModuleLayouts = Record<ModuleId, { x: number; y: number; width: number; height: number; z: number }>;

export const defaultModuleLayouts: ModuleLayouts = {
  model: { x: 16, y: 16, width: 1160, height: 220, z: 1 },
  generation: { x: 16, y: 256, width: 1160, height: 240, z: 2 },
  script: { x: 16, y: 516, width: 720, height: 860, z: 3 },
  result: { x: 760, y: 516, width: 760, height: 860, z: 4 },
};

export const defaultSettings: AppSettings = {
  lastProviderId: 'google',
  lastModelId: 'gemini-3.5-flash',
  lastVideoModel: 'Seedance 2.0',
  lastGenre: '通用短剧',
  lastGroupCount: 0,
  lastVisualStyle: '真实商业短剧风格',
  lastMarketStyle: '海外短剧',
  dialogueLanguage: 'American English',
  dialogueIntensity: 'standard',
  dialogueLengthMode: 'short',
  baseURL: 'https://api.openai.com/v1',
  apiKey: '',
  withSubtitle: false,
  withVoiceover: false,
};

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getSettings: () => read<AppSettings>(keys.settings, defaultSettings),
  saveSettings: (settings: AppSettings) => write(keys.settings, settings),
  getProviders: () => defaultProviders,
  saveProviders: (providers: ProviderConfig[]) => write(keys.providers, providers),
  getHistory: () => read<GenerationResult[]>(keys.history, []),
  saveHistory: (history: GenerationResult[]) => write(keys.history, history),
  addHistory: (result: GenerationResult) => {
    const previous = storage.getHistory().find((item) => item.id === result.id);
    const next = [{ ...result, pinned: previous?.pinned ?? result.pinned ?? false }, ...storage.getHistory().filter((item) => item.id !== result.id)].slice(0, 100);
    storage.saveHistory(next);
  },
  deleteHistory: (id: string) => storage.saveHistory(storage.getHistory().filter((item) => item.id !== id)),
  toggleHistoryPinned: (id: string) => {
    storage.saveHistory(storage.getHistory().map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)));
  },
  getDraft: () => read<ScriptProject | null>(keys.draft, null),
  saveDraft: (draft: ScriptProject) => write(keys.draft, draft),
  getPromptTools: () => ({ ...defaultPromptTools, ...read<Partial<PromptToolsState>>(keys.promptTools, defaultPromptTools) }),
  savePromptTools: (tools: PromptToolsState) => write(keys.promptTools, tools),
  getModuleOrder: () => {
    const saved = read<ModuleId[]>(keys.moduleOrder, defaultModuleOrder);
    const valid = saved.filter((id): id is ModuleId => defaultModuleOrder.includes(id));
    return [...valid, ...defaultModuleOrder.filter((id) => !valid.includes(id))];
  },
  saveModuleOrder: (order: ModuleId[]) => write(keys.moduleOrder, order),
  getModuleSizes: () => read<ModuleSizes>(keys.moduleSizes, {}),
  saveModuleSizes: (sizes: ModuleSizes) => write(keys.moduleSizes, sizes),
  getModuleLayouts: () => {
    const saved = read<Partial<ModuleLayouts>>(keys.moduleLayouts, {});
    return { ...defaultModuleLayouts, ...saved };
  },
  saveModuleLayouts: (layouts: ModuleLayouts) => write(keys.moduleLayouts, layouts),
};
