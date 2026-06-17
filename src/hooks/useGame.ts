import { useState, useCallback } from 'react';
import { TECHNIQUE_CARDS, STARTING_SCENES } from '../data/techniques';
import { NarrativeStateManager } from '../utils/NarrativeStateManager';
import { ChainDetector } from '../utils/ChainDetector';
import { TechniqueCard, NarrativeState, Chain } from '../types';

interface Player {
  id: string;
  name: string;
  color: string;
  hand: TechniqueCard[];
}

interface StorySegment {
  id: string;
  text: string;
  playerId: string;
  playerName: string;
  techniques: string[];
  chains: Chain[];
  timestamp: number;
}

export interface GameState {
  phase: 'playing' | 'finished';
  round: number;
  maxRounds: number;
  currentPlayerIndex: number;
  players: Player[];
  narrativeState: NarrativeState;
  story: StorySegment[];
  techHistory: string[];
}

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];

export const useGame = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const stateManager = new NarrativeStateManager();
  const chainDetector = new ChainDetector();

  const initGame = useCallback((playerNames: string[], sceneId: string, maxRounds: number) => {
    const scene = STARTING_SCENES.find(s => s.id === sceneId);
    const players: Player[] = playerNames.map((name, index) => ({
      id: `player-${index}`,
      name,
      color: COLORS[index % COLORS.length],
      hand: [...TECHNIQUE_CARDS].sort(() => Math.random() - 0.5).slice(0, 4)
    }));

    const initialStory: StorySegment[] = scene ? [{
      id: 'init',
      text: scene.description,
      playerId: 'system',
      playerName: '场景',
      techniques: [],
      chains: [],
      timestamp: Date.now()
    }] : [];

    setGameState({
      phase: 'playing',
      round: 1,
      maxRounds,
      currentPlayerIndex: 0,
      players,
      narrativeState: stateManager.getState(),
      story: initialStory,
      techHistory: []
    });
  }, []);

  const playTurn = useCallback((text: string, techniqueIds: string[]) => {
    setGameState(prev => {
      if (!prev || prev.phase === 'finished') return prev;

      const currentPlayer = prev.players[prev.currentPlayerIndex];
      const techniques = techniqueIds.map(id => TECHNIQUE_CARDS.find(c => c.id === id)).filter(Boolean);
      
      const chains = techniques.flatMap(tech => 
        tech ? chainDetector.detectChains(prev.techHistory, tech, TECHNIQUE_CARDS) : []
      );

      const allEffects = techniques.reduce((acc, tech) => {
        if (!tech?.effect) return acc;
        const effectWithChain = chainDetector.applyChainEffects(tech.effect, chains);
        return {
          emotional: { ...acc.emotional, ...effectWithChain.emotional },
          narrative: { ...acc.narrative, ...effectWithChain.narrative },
          rhythm: effectWithChain.rhythm || acc.rhythm
        };
      }, { emotional: {}, narrative: {}, rhythm: '' });

      const newState = stateManager.update(allEffects, []);

      const newSegment: StorySegment = {
        id: `seg-${Date.now()}`,
        text,
        playerId: currentPlayer.id,
        playerName: currentPlayer.name,
        techniques: techniqueIds,
        chains,
        timestamp: Date.now()
      };

      const newTechHistory = [...prev.techHistory, ...techniqueIds];
      const nextPlayerIndex = (prev.currentPlayerIndex + 1) % prev.players.length;
      const newRound = nextPlayerIndex === 0 ? prev.round + 1 : prev.round;
      const isFinished = newRound > prev.maxRounds;

      const updatedPlayers = prev.players.map((p, idx) => {
        if (idx === prev.currentPlayerIndex) {
          const newHand = p.hand.filter(c => !techniqueIds.includes(c.id));
          const missingCount = 4 - newHand.length;
          const availableCards = TECHNIQUE_CARDS.filter(c => !newHand.includes(c));
          const newCards = availableCards.sort(() => Math.random() - 0.5).slice(0, missingCount);
          return { ...p, hand: [...newHand, ...newCards] };
        }
        return p;
      });

      return {
        ...prev,
        phase: isFinished ? 'finished' : 'playing',
        round: isFinished ? prev.round : newRound,
        currentPlayerIndex: isFinished ? prev.currentPlayerIndex : nextPlayerIndex,
        players: updatedPlayers,
        narrativeState: newState,
        story: [...prev.story, newSegment],
        techHistory: newTechHistory
      };
    });
  }, [chainDetector, stateManager]);

  const resetGame = useCallback(() => {
    stateManager.reset();
    setGameState(null);
  }, [stateManager]);

  return { gameState, initGame, playTurn, resetGame };
};
