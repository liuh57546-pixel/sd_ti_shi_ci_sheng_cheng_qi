import { CLIP_DURATION, type GenerationResult, type PromptGroup, type TimelineItem } from '../types';
import { collectDialogueRisks, countWords, normalizeDialogue } from './dialogueUtils';

const requiredTimes: TimelineItem['time'][] = ['0-3s', '3-6s', '6-10s', '10-13s', '13-15s'];
const cnTimeHeadings = ['【0-3秒】', '【3-6秒】', '【6-10秒】', '【10-13秒】', '【13-15秒】'];

export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) return parseModelJson(trimmed, text);
  const match = trimmed.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('模型没有返回可解析的 JSON。');
  return parseModelJson(match[0], text);
}

function parseModelJson(jsonText: string, rawText: string): unknown {
  try {
    return JSON.parse(jsonText);
  } catch (error) {
    const repaired = repairBareObjectArrayItems(jsonText);
    if (repaired !== jsonText) {
      try {
        return JSON.parse(repaired);
      } catch {
        // Fall through to the clearer diagnostic below.
      }
    }
    const message = error instanceof Error ? error.message : '未知 JSON 解析错误';
    const preview = rawText.slice(0, 1800);
    throw new Error(
      `模型返回的 JSON 格式不完整，常见原因是数组对象少了花括号，或提示词里的英文双引号没有转义。\n\n原始错误：${message}\n\n返回内容预览：\n${preview}`,
    );
  }
}

function repairBareObjectArrayItems(jsonText: string): string {
  return jsonText
    .replace(/("timeline"\s*:\s*\[\s*)("time"\s*:)/g, '$1{$2')
    .replace(/(},\s*)("time"\s*:)/g, '$1{$2')
    .replace(/("englishDialogueLines"\s*:\s*\[\s*)("line"\s*:)/g, '$1{$2')
    .replace(/(},\s*)("line"\s*:)/g, '$1{$2');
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
  const fullPromptCn = formatStoryboardPrompt(group.fullPromptCn || group.fullPrompt || '');
  const fullPromptEn = formatStoryboardPrompt(group.fullPromptEn || group.fullPrompt || '');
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

function formatStoryboardPrompt(prompt: string): string {
  const source = prompt.trim();
  if (!source) return '';

  const normalized = source
    .replace(/\r\n/g, '\n')
    .replace(/「([^」]+)」/g, '"$1"')
    .replace(/([。！？!?])\s*(?=【\d{1,2}-\d{1,2}秒】)/g, '$1\n\n')
    .replace(/\s*(【\d{1,2}-\d{1,2}秒】)\s*/g, '\n\n$1\n\n')
    .replace(/([。！？!?])\s+(?=[\u4e00-\u9fa5])/g, '$1\n\n')
    .replace(/(["”])\s+(?=[\u4e00-\u9fa5【])/g, '$1\n\n')
    .replace(/([：:])\s*(["“])/g, '$1\n\n$2');

  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return source;

  const deduped: string[] = [];
  for (const line of lines) {
    if (deduped.at(-1) !== line) deduped.push(line);
  }

  const hasAllHeadings = cnTimeHeadings.every((heading) => deduped.includes(heading));
  const formatted = deduped.join('\n\n');
  if (!hasAllHeadings) return formatted;
  return formatted.endsWith('结束。') ? formatted : `${formatted}\n\n结束。`;
}
