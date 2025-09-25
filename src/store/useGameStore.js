import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getLevel, getLevelCount } from '../levels/levels.js';
import { evaluateLevel } from '../engine/propagate.js';

/**
 * @typedef {'ACTIVATE'|'REPRESS'|'ERASE'} Tool
 * @typedef {{ id?:string, source:string, target:string, kind:'ACTIVATE'|'REPRESS', fixed?:boolean }} PlayerEdge
 * @typedef {{ won: boolean, converged: boolean, steps: number, finalState: Record<string, string> }} EvaluationResult
 */

/**
 * Game store using Zustand with persistence
 */
export const useGameStore = create(
  persist(
    (set, get) => ({
      // Current level state
      currentLevelId: 'level-1',
      playerEdges: [],
      selectedTool: 'ACTIVATE',
      isRunning: false,
      isPaused: false,
      currentStep: 0,
      evaluationResult: null,
      
      // Game progress
      maxLevelReached: 1,
      completedLevels: new Set(),
      
      // UI state
      showHint: false,
      showLevelSelect: false,
      highContrast: false,
      
      // AI hint tracking
      aiHintUsed: false,
      
      // Player info
      nickname: '',
      
      // Actions
      setCurrentLevel: (levelId) => {
        const level = getLevel(levelId);
        if (level) {
          set({
            currentLevelId: levelId,
            playerEdges: [],
            currentStep: 0,
            evaluationResult: null,
            isRunning: false,
            isPaused: false,
            showHint: false
          });
        }
      },
      
      setSelectedTool: (tool) => {
        set({ selectedTool: tool });
      },
      
      addPlayerEdge: (source, target, kind) => {
        const { currentLevelId, playerEdges } = get();
        const level = getLevel(currentLevelId);
        
        if (!level) return;
        
        // Check if we're within budget
        if (playerEdges.length >= level.edgeBudget) {
          return;
        }
        
        // Check for duplicate edges
        const existingEdge = playerEdges.find(edge => 
          edge.source === source && edge.target === target
        );
        
        if (existingEdge) {
          // Replace existing edge
          set({
            playerEdges: playerEdges.map(edge => 
              edge === existingEdge ? { ...edge, kind } : edge
            )
          });
        } else {
          // Add new edge
          const newEdge = {
            id: `player-${Date.now()}-${Math.random()}`,
            source,
            target,
            kind
          };
          set({
            playerEdges: [...playerEdges, newEdge]
          });
        }
      },
      
      removePlayerEdge: (edgeId) => {
        const { playerEdges } = get();
        set({
          playerEdges: playerEdges.filter(edge => edge.id !== edgeId)
        });
      },
      
      runSimulation: () => {
        const { currentLevelId, playerEdges } = get();
        const level = getLevel(currentLevelId);
        
        if (!level) return;
        
        const result = evaluateLevel(level, playerEdges);
        
        set({
          evaluationResult: result,
          isRunning: true,
          isPaused: false,
          currentStep: 0
        });
        
        // If won, update progress
        if (result.won) {
          const { maxLevelReached, completedLevels } = get();
          const currentLevelNumber = parseInt(currentLevelId.split('-')[1]);
          
          set({
            maxLevelReached: Math.max(maxLevelReached, currentLevelNumber + 1),
            completedLevels: new Set([...completedLevels, currentLevelId])
          });
        }
      },
      
      resetSimulation: () => {
        set({
          isRunning: false,
          isPaused: false,
          currentStep: 0,
          evaluationResult: null,
          playerEdges: []
        });
      },
      
      setCurrentStep: (step) => {
        set({ currentStep: step });
      },
      
      togglePause: () => {
        const { isRunning, isPaused } = get();
        if (isRunning) {
          set({ isPaused: !isPaused });
        }
      },
      
      toggleHint: () => {
        set({ showHint: !get().showHint });
      },
      
      useAiHint: () => {
        set({ aiHintUsed: true });
      },
      
      toggleLevelSelect: () => {
        set({ showLevelSelect: !get().showLevelSelect });
      },
      
      toggleHighContrast: () => {
        set({ highContrast: !get().highContrast });
      },
      
      setNickname: (nickname) => {
        set({ nickname });
      },
      
      // Computed values
      getCurrentLevel: () => {
        const { currentLevelId } = get();
        return getLevel(currentLevelId);
      },
      
      getRemainingBudget: () => {
        const { currentLevelId, playerEdges } = get();
        const level = getLevel(currentLevelId);
        return level ? level.edgeBudget - playerEdges.length : 0;
      },
      
      canAddEdge: () => {
        const { currentLevelId, playerEdges } = get();
        const level = getLevel(currentLevelId);
        return level && playerEdges.length < level.edgeBudget;
      },
      
      getLevelProgress: () => {
        const { completedLevels } = get();
        return {
          completed: completedLevels.size,
          total: getLevelCount(),
          percentage: Math.round((completedLevels.size / getLevelCount()) * 100)
        };
      }
    }),
    {
      name: 'gene-circuit-builder-storage',
      partialize: (state) => ({
        maxLevelReached: state.maxLevelReached,
        completedLevels: Array.from(state.completedLevels),
        nickname: state.nickname,
        highContrast: state.highContrast
      }),
      onRehydrateStorage: () => (state) => {
        // Convert completedLevels array back to Set
        if (state && state.completedLevels) {
          state.completedLevels = new Set(state.completedLevels);
        }
      }
    }
  )
);
