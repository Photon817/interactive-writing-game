import { TechniqueCard, AnalysisResult } from '../types';

export class TechniqueAnalyzer {
  private readonly keywords = {
    natural: ['雨', '风', '云', '雪', '光', '影', '月', '星', '树', '花', '水', '火', '天', '地', '山', '海'],
    abstract: ['焦虑', '回忆', '孤独', '恐惧', '希望', '绝望', '爱', '恨', '痛苦', '快乐', '悲伤', '愤怒'],
    sensory: {
      visual: ['看', '见', '色', '光', '影', '明', '暗', '红', '蓝', '绿', '黄'],
      auditory: ['听', '声', '音', '响', '静', '吵', '轻', '重'],
      tactile: ['触', '摸', '冷', '热', '软', '硬', '粗', '滑'],
      olfactory: ['闻', '香', '臭', '味'],
      gustatory: ['尝', '甜', '苦', '酸', '辣', '咸']
    }
  };

  analyze(text: string, selectedCards: TechniqueCard[]): AnalysisResult {
    const result: AnalysisResult = {
      detectedTechniques: [],
      structureMatch: {},
      effectImpact: {}
    };
    selectedCards.forEach(card => {
      const match = this.checkStructure(text, card);
      result.structureMatch[card.id] = match;
      if (match.score > 0.5) {
        result.detectedTechniques.push(card.id);
        result.effectImpact[card.id] = this.calculateEffect(card.effect, match.score);
      }
    });
    return result;
  }

  private checkStructure(text: string, card: TechniqueCard): { score: number; elements: any } {
    switch (card.id) {
      case 'defamiliarization_juxtapose': return this.checkJuxtaposition(text);
      case 'synesthesia': return this.checkSynesthesia(text);
      case 'repetition': return this.checkRepetition(text);
      case 'blank_space': return this.checkBlankSpace(text);
      case 'short_burst': return this.checkShortBurst(text);
      case 'symbolism': return this.checkSymbolism(text);
      case 'montage': return this.checkMontage(text);
      case 'flashback': return this.checkFlashback(text);
      default: return { score: 0.5, elements: {} };
    }
  }

  private checkJuxtaposition(text: string) {
    const hasNatural = this.keywords.natural.some(w => text.includes(w));
    const hasAbstract = this.keywords.abstract.some(w => text.includes(w));
    return { score: hasNatural && hasAbstract ? 0.9 : hasNatural || hasAbstract ? 0.5 : 0.3, elements: { hasNatural, hasAbstract } };
  }
  private checkSynesthesia(text: string) {
    const senses = Object.keys(this.keywords.sensory);
    let cnt = 0;
    senses.forEach(s => { if (this.keywords.sensory[s as keyof typeof this.keywords.sensory].some(w => text.includes(w))) cnt++; });
    return { score: cnt >= 2 ? 0.9 : cnt === 1 ? 0.5 : 0.3, elements: { sensoryCount: cnt } };
  }
  private checkRepetition(text: string) {
    const chars = text.split('');
    const freq: Record<string, number> = {};
    chars.forEach(c => { if (/[\u4e00-\u9fa5]/.test(c)) freq[c] = (freq[c] || 0) + 1; });
    const maxRepeat = Math.max(...Object.values(freq), 0);
    return { score: maxRepeat >= 3 ? 0.9 : maxRepeat >= 2 ? 0.7 : 0.4, elements: { maxRepeat } };
  }
  private checkBlankSpace(text: string) {
    const hasEllipsis = text.includes('…') || text.includes('...');
    const shortSentences = text.split(/[。！？]/).filter(s => s.trim().length > 0 && s.length < 10).length;
    return { score: hasEllipsis ? 0.9 : shortSentences >= 2 ? 0.7 : 0.5, elements: { hasEllipsis, shortSentences } };
  }
  private checkShortBurst(text: string) {
    const sentences = text.split(/[。！？]/).filter(s => s.trim().length > 0);
    const short = sentences.filter(s => s.length <= 6).length;
    const ratio = short / Math.max(sentences.length, 1);
    return { score: ratio >= 0.7 ? 0.95 : ratio >= 0.5 ? 0.8 : 0.4, elements: { short, total: sentences.length, ratio } };
  }
  private checkSymbolism(text: string) {
    const hasNatural = this.keywords.natural.some(w => text.includes(w));
    const hasAbstract = this.keywords.abstract.some(w => text.includes(w));
    const hasMetaphor = text.includes('像') || text.includes('如');
    return { score: hasNatural && hasAbstract ? 0.85 : hasMetaphor ? 0.7 : 0.4, elements: { hasNatural, hasAbstract, hasMetaphor } };
  }
  private checkMontage(text: string) {
    const sentences = text.split(/[。！？]/).filter(s => s.trim().length > 0);
    return { score: sentences.length >= 2 ? 0.85 : 0.5, elements: { sentenceCount: sentences.length } };
  }
  private checkFlashback(text: string) {
    const timeWords = ['曾经', '过去', '那时', '当年', '记得', '想起', '回忆', '从前'];
    const has = timeWords.some(w => text.includes(w));
    return { score: has ? 0.9 : 0.4, elements: { hasTimeWord: has } };
  }

  private calculateEffect(baseEffect: any, matchScore: number): any {
    const result: any = {};
    if (baseEffect.emotional) {
      result.emotional = {};
      Object.entries(baseEffect.emotional).forEach(([k, v]) => result.emotional[k] = Math.round((v as number) * matchScore));
    }
    if (baseEffect.narrative) {
      result.narrative = {};
      Object.entries(baseEffect.narrative).forEach(([k, v]) => result.narrative[k] = Math.round((v as number) * matchScore));
    }
    if (baseEffect.rhythm) result.rhythm = baseEffect.rhythm;
    return result;
  }
}
