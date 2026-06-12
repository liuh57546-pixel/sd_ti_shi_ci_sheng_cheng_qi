import type { GenerationResult, PromptGroup } from '../types';

export function groupToText(group: PromptGroup): string {
  const timeline = group.timeline
    .map((item) => `${item.time} | ${item.shotSize} | ${item.visual} | ${item.action} | ${item.dialogue} | ${item.camera} | ${item.sound}`)
    .join('\n');

  return `【第${group.groupNumber}组】
原剧本对应段落：${group.sourceSummary}
剧情功能：${group.storyFunction}
情绪目标：${group.emotionGoal}

15秒分镜时间轴：
${timeline}

英文台词：
${group.englishDialogueLines.map((line) => `${line.speaker}: "${line.line}" (${line.wordCount} words, ${line.risk})`).join('\n')}

完整视频提示词（中文）：
${group.fullPromptCn || group.fullPrompt}

Full Prompt (English):
${group.fullPromptEn || group.fullPrompt}

精简版提示词：
${group.shortPrompt}

剪辑建议：
${group.editingTips.join('\n')}

音效/BGM建议：
${group.soundTips.join('\n')}

英文台词时长风险提示：
${group.dialogueRiskTips.join('\n')}

质量评分：${group.qualityScore.total}/100
`;
}

export function resultToText(result: GenerationResult): string {
  return `AI短剧分镜提示词工厂
生成时间：${result.createdAt}
剧本类型：${result.genre}

剧本分析：
主角：${result.analysis.protagonist}
反派：${result.analysis.antagonist}
权威人物：${result.analysis.authorityFigure}
主要冲突：${result.analysis.mainConflict}
情绪曲线：${result.analysis.emotionCurve}

${result.groups.map(groupToText).join('\n\n')}`;
}

export function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function copyText(text: string) {
  return navigator.clipboard.writeText(text);
}
