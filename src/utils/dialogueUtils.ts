import type { DialogueLine, PromptGroup } from '../types';

export function countWords(line: string): number {
  return line
    .replace(/[“”"'.!?]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function riskForLine(line: string, isPunchline = false): string {
  const words = countWords(line);
  if (!line.trim()) return '无台词';
  if (isPunchline && words > 4) return '爆点偏长，建议压缩';
  if (words > 8) return '偏长，建议缩短';
  return '通过';
}

export function collectDialogueRisks(group: PromptGroup): string[] {
  const risks: string[] = [];
  if (group.englishDialogueLines.length > 3) {
    risks.push('台词过密，15秒内建议最多3句核心台词。');
  }
  group.englishDialogueLines.forEach((line, index) => {
    const risk = riskForLine(line.line, index === group.englishDialogueLines.length - 1);
    if (risk !== '通过' && risk !== '无台词') {
      risks.push(`${line.speaker || '角色'}: "${line.line}" ${risk}`);
    }
  });
  return risks.length ? risks : ['英文台词长度安全，适合15秒短剧节奏。'];
}

export function normalizeDialogue(lines: DialogueLine[]): DialogueLine[] {
  return lines.slice(0, 3).map((line, index) => ({
    ...line,
    wordCount: countWords(line.line),
    risk: riskForLine(line.line, index === lines.length - 1),
  }));
}
