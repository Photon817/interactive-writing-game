import { NarrativeState, Chain } from '../types';

export class NarrativeStateManager {
  private state: NarrativeState;
  private history: Array<{ state: NarrativeState; timestamp: number }> = [];

  constructor(initialState?: Partial<NarrativeState>) {
    this.state = {
      emotional: { 浸润性: initialState?.emotional?.浸润性 || 0, 疏离感: initialState?.emotional?.疏离感 || 0, 紧张度: initialState?.emotional?.紧张度 || 0 },
      narrative: { 意象密度: initialState?.narrative?.意象密度 || 0, 情节密度: initialState?.narrative?.情节密度 || 0 },
      rhythm: { current: initialState?.rhythm?.current || '平稳', intensity: initialState?.rhythm?.intensity || 0 }
    };
  }

  update(effectImpact: any, _chains: Chain[]): NarrativeState {
    if (effectImpact.emotional) {
      Object.entries(effectImpact.emotional).forEach(([k, v]) => this.state.emotional[k as keyof typeof this.state.emotional] += v as number);
    }
    if (effectImpact.narrative) {
      Object.entries(effectImpact.narrative).forEach(([k, v]) => this.state.narrative[k as keyof typeof this.state.narrative] += v as number);
    }
    this.updateRhythm();
    this.history.push({ state: JSON.parse(JSON.stringify(this.state)), timestamp: Date.now() });
    return this.getState();
  }

  private updateRhythm() {
    const t = this.state.emotional.紧张度;
    if (t >= 8) { this.state.rhythm.current = '急促'; this.state.rhythm.intensity = 3; }
    else if (t >= 4) { this.state.rhythm.current = '平稳'; this.state.rhythm.intensity = 2; }
    else { this.state.rhythm.current = '舒缓'; this.state.rhythm.intensity = 1; }
  }

  getState(): NarrativeState { return JSON.parse(JSON.stringify(this.state)); }
  getHistory() { return this.history; }
  reset(initialState?: Partial<NarrativeState>) {
    this.state = {
      emotional: { 浸润性: initialState?.emotional?.浸润性 || 0, 疏离感: initialState?.emotional?.疏离感 || 0, 紧张度: initialState?.emotional?.紧张度 || 0 },
      narrative: { 意象密度: initialState?.narrative?.意象密度 || 0, 情节密度: initialState?.narrative?.情节密度 || 0 },
      rhythm: { current: initialState?.rhythm?.current || '平稳', intensity: initialState?.rhythm?.intensity || 0 }
    };
    this.history = [];
  }
}
