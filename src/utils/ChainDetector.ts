import { Chain, TechniqueCard } from '../types';

export class ChainDetector {
  detectChains(history: string[], currentCard: TechniqueCard, allCards: TechniqueCard[]): Chain[] {
    const chains: Chain[] = [];
    const recent = history.slice(-3);
    recent.forEach(techId => {
      if (currentCard.chainBonus?.[techId]) {
        chains.push({ cards: [techId, currentCard.id], bonus: currentCard.chainBonus[techId], multiplier: 1.5 });
      }
    });
    const prevCard = allCards.find(c => recent.includes(c.id));
    if (prevCard && prevCard.chainBonus?.[currentCard.id]) {
      if (!chains.some(c => c.cards.includes(prevCard.id) && c.cards.includes(currentCard.id))) {
        chains.push({ cards: [prevCard.id, currentCard.id], bonus: prevCard.chainBonus[currentCard.id], multiplier: 1.5 });
      }
    }
    return chains;
  }

  applyChainEffects(baseEffect: any, chains: Chain[]): any {
    if (chains.length === 0) return baseEffect;
    const result = JSON.parse(JSON.stringify(baseEffect));
    chains.forEach(chain => {
      if (result.emotional) Object.keys(result.emotional).forEach(k => result.emotional[k] = Math.round(result.emotional[k] * chain.multiplier));
      if (result.narrative) Object.keys(result.narrative).forEach(k => result.narrative[k] = Math.round(result.narrative[k] * chain.multiplier));
    });
    return result;
  }
}
