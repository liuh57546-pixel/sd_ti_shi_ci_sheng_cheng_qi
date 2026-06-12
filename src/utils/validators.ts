import { CLIP_DURATION, type GenerationResult, type PromptGroup, type TimelineItem } from '../types';
import { collectDialogueRisks, countWords, normalizeDialogue } from './dialogueUtils';

const requiredTimes: TimelineItem['time'][] = ['0-3s', '3-6s', '6-10s', '10-13s', '13-15s'];

export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) return JSON.parse(trimmed);
  const match = trimmed.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('模型没有返回可解析的 JSON。');
  return JSON.parse(match[0]);
}

export function normalizeResult(raw: unknown, fallback: Partial<GenerationResult>): GenerationResult {
  const value = raw as Partial<GenerationResult>;
  const groups = Array.isArray(value.groups) ? value.groups.map(normalizeGroup) : [];
  return {
    id: fallback.id ?? crypto.randomUUID(),
    projectId: fallback.projectId,
    createdAt: fallback.createdAt ?? new Date().toISOString(),
    providerId: fallback.providerId ?? '',
    modelId: fallback.modelId ?? '',
    genre: fallback.genre ?? '',
    groupCount: groups.length,
    analysis: {
      title: value.analysis?.title ?? '',
      episode: value.analysis?.episode ?? '',
      mainCharacters: value.analysis?.mainCharacters ?? [],
      protagonist: value.analysis?.protagonist ?? '',
      antagonist: value.analysis?.antagonist ?? '',
      authorityFigure: value.analysis?.authorityFigure ?? '',
      bystanders: value.analysis?.bystanders ?? '',
      mainConflict: value.analysis?.mainConflict ?? '',
      hiddenInfo: value.analysis?.hiddenInfo ?? '',
      emotionCurve: value.analysis?.emotionCurve ?? '',
      recommendedSplit: value.analysis?.recommendedSplit ?? '',
      visualizableMoments: value.analysis?.visualizableMoments ?? [],
      dialogueCompressionNotes: value.analysis?.dialogueCompressionNotes ?? [],
    },
    groups,
  };
}

function normalizeGroup(group: Partial<PromptGroup>, index: number): PromptGroup {
  const timeline = requiredTimes.map((time) => {
    const found = group.timeline?.find((item) => item.time === time);
    const dialogue = found?.dialogue ?? '';
    return {
      time,
      shotSize: found?.shotSize ?? '近景 / 特写',
      visual: found?.visual ?? '',
      action: found?.action ?? '',
      dialogue,
      dialogueWordCount: found?.dialogueWordCount ?? countWords(dialogue),
      camera: found?.camera ?? '慢推，动作点切镜，短反应镜头',
      editPoint: found?.editPoint ?? '在动作完成瞬间切镜',
      emotionFunction: found?.emotionFunction ?? '',
      sound: found?.sound ?? '',
    };
  });
  const englishDialogueLines = normalizeDialogue(group.englishDialogueLines ?? []);
  const fullPromptCn = group.fullPromptCn || group.fullPrompt || '';
  const fullPromptEn = group.fullPromptEn || group.fullPrompt || '';
  const normalized: PromptGroup = {
    groupNumber: group.groupNumber ?? index + 1,
    duration: CLIP_DURATION,
    sourceSummary: group.sourceSummary ?? '',
    storyFunction: group.storyFunction ?? '',
    emotionGoal: group.emotionGoal ?? '',
    timeline,
    englishDialogueLines,
    fullPrompt: fullPromptCn,
    fullPromptCn,
    fullPromptEn,
    shortPrompt: group.shortPrompt ?? '',
    negativePrompt: '',
    subtitleLines: group.subtitleLines ?? englishDialogueLines.map((line) => line.line),
    editingTips: group.editingTips ?? [],
    soundTips: group.soundTips ?? [],
    dialogueRiskTips: group.dialogueRiskTips ?? [],
    qualityScore: {
      conflict: group.qualityScore?.conflict ?? 80,
      clarity: group.qualityScore?.clarity ?? 80,
      emotion: group.qualityScore?.emotion ?? 80,
      camera: group.qualityScore?.camera ?? 80,
      dialogue: group.qualityScore?.dialogue ?? 80,
      suspenseOrSatisfaction: group.qualityScore?.suspenseOrSatisfaction ?? 80,
      aiFeasibility: group.qualityScore?.aiFeasibility ?? 80,
      hook: group.qualityScore?.hook ?? 80,
      total: group.qualityScore?.total ?? 80,
    },
  };
  normalized.dialogueRiskTips = collectDialogueRisks(normalized);
  return normalized;
}
