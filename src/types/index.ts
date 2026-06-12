export const CLIP_DURATION = '15 seconds' as const;

export type ProviderRequestType =
  | 'openai-compatible'
  | 'google'
  | 'baidu'
  | 'volcengine'
  | 'custom';

export interface AppSettings {
  lastProviderId: string;
  lastModelId: string;
  lastVideoModel: string;
  lastGenre: string;
  lastGroupCount: number;
  lastVisualStyle: string;
  lastMarketStyle: string;
  dialogueLanguage: 'American English' | 'Chinese';
  dialogueIntensity: 'restrained' | 'standard' | 'high-conflict';
  dialogueLengthMode: 'short' | 'ultra-short';
  baseURL: string;
  apiKey: string;
  withSubtitle: boolean;
  withVoiceover: boolean;
}

export interface ProviderConfig {
  id: string;
  name: string;
  baseURL: string;
  requestType: ProviderRequestType;
  models: ModelConfig[];
  enabled: boolean;
}

export interface ModelConfig {
  id: string;
  displayName: string;
  providerId: string;
  contextLength: number;
  enabled: boolean;
  notes: string;
}

export interface ScriptProject {
  id: string;
  protagonistName: string;
  antagonistName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface GenerationRequest {
  scriptId?: string;
  protagonistName: string;
  antagonistName: string;
  script: string;
  genre: string;
  groupCount: number;
  clipDuration: typeof CLIP_DURATION;
  videoModel: string;
  aspectRatio: '9:16';
  visualStyle: string;
  marketStyle: string;
  dialogueLanguage: 'American English' | 'Chinese';
  dialogueStyle: string;
  maxDialogueLinesPerGroup: number;
  maxWordsPerDialogueLine: number;
  keyPunchlineMaxWords: number;
  withSubtitle: boolean;
  withVoiceover: boolean;
  providerId: string;
  modelId: string;
  baseURL: string;
  apiKey: string;
}

export interface ScriptAnalysis {
  title: string;
  episode: string;
  mainCharacters: string[];
  protagonist: string;
  antagonist: string;
  authorityFigure: string;
  bystanders: string;
  mainConflict: string;
  hiddenInfo: string;
  emotionCurve: string;
  recommendedSplit: string;
  visualizableMoments: string[];
  dialogueCompressionNotes: string[];
}

export interface TimelineItem {
  time: '0-3s' | '3-6s' | '6-10s' | '10-13s' | '13-15s';
  shotSize: string;
  visual: string;
  action: string;
  dialogue: string;
  dialogueWordCount: number;
  camera: string;
  editPoint: string;
  emotionFunction: string;
  sound: string;
}

export interface DialogueLine {
  line: string;
  speaker: string;
  wordCount: number;
  risk: string;
}

export interface QualityScore {
  conflict: number;
  clarity: number;
  emotion: number;
  camera: number;
  dialogue: number;
  suspenseOrSatisfaction: number;
  aiFeasibility: number;
  hook: number;
  total: number;
}

export interface PromptGroup {
  groupNumber: number;
  duration: typeof CLIP_DURATION;
  sourceSummary: string;
  storyFunction: string;
  emotionGoal: string;
  timeline: TimelineItem[];
  englishDialogueLines: DialogueLine[];
  fullPrompt: string;
  fullPromptCn: string;
  fullPromptEn: string;
  shortPrompt: string;
  negativePrompt: string;
  subtitleLines: string[];
  editingTips: string[];
  soundTips: string[];
  dialogueRiskTips: string[];
  qualityScore: QualityScore;
}

export interface GenerationResult {
  id: string;
  projectId?: string;
  createdAt: string;
  pinned?: boolean;
  providerId: string;
  modelId: string;
  genre: string;
  groupCount: number;
  analysis: ScriptAnalysis;
  groups: PromptGroup[];
}

export interface GenreRule {
  id: string;
  name: string;
  commonCharacters: string[];
  conflictModes: string[];
  satisfactions: string[];
  hooks: string[];
  cameraStyle: string;
  dialogueStyle: string;
  reactionShots: string[];
  actionAnchors: string[];
  emotionCurve: string;
}
