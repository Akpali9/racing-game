// lib/store/gameStore.ts
import { create } from 'zustand';

export interface Car {
  id: string;
  name: string;
  description: string;
  speed: number;
  acceleration: number;
  handling: number;
  color: string;
  unlock_level: number;
  unlock_cost: number;
}

export interface Track {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  length_km: number;
  track_data: any;
}

export interface Player {
  id: string;
  username: string;
  display_name: string;
  level: number;
  total_xp: number;
  total_wins: number;
  total_races: number;
  credits: number;
}

export interface GameState {
  // UI State
  currentPage: 'home' | 'car-select' | 'track-select' | 'racing' | 'results' | 'profile' | 'garage' | 'multiplayer' | 'loading';
  loading: boolean;
  
  // Game Data
  player: Player | null;
  selectedCar: Car | null;
  selectedTrack: Track | null;
  cars: Car[];
  tracks: Track[];
  
  // Race Data
  raceInProgress: boolean;
  raceId: string | null;          // <-- added for tracking current race
  raceResults: {
    position: number;
    time: number;
    xpEarned: number;
    creditsEarned: number;
  } | null;
  
  // AI/Opponents
  aiDifficulty: 'easy' | 'normal' | 'hard';
  opponents: Array<{
    id: string;
    name: string;
    position: number;
    speed: number;
  }>;
  
  // Actions
  setCurrentPage: (page: GameState['currentPage']) => void;
  setSelectedCar: (car: Car) => void;
  setSelectedTrack: (track: Track) => void;
  setPlayer: (player: Player) => void;
  setCars: (cars: Car[]) => void;
  setTracks: (tracks: Track[]) => void;
  setRaceInProgress: (inProgress: boolean) => void;
  setRaceId: (id: string | null) => void;   // <-- added
  setRaceResults: (results: GameState['raceResults']) => void;
  setAiDifficulty: (difficulty: GameState['aiDifficulty']) => void;
  setOpponents: (opponents: GameState['opponents']) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

const initialState = {
  currentPage: 'home' as const,
  loading: false,
  player: null,
  selectedCar: null,
  selectedTrack: null,
  cars: [],
  tracks: [],
  raceInProgress: false,
  raceId: null,                     // <-- added
  raceResults: null,
  aiDifficulty: 'normal' as const,
  opponents: [],
};

export const useGameStore = create<GameState>((set) => ({
  ...initialState,
  
  setCurrentPage: (page) => set({ currentPage: page }),
  setSelectedCar: (car) => set({ selectedCar: car }),
  setSelectedTrack: (track) => set({ selectedTrack: track }),
  setPlayer: (player) => set({ player }),
  setCars: (cars) => set({ cars }),
  setTracks: (tracks) => set({ tracks }),
  setRaceInProgress: (inProgress) => set({ raceInProgress: inProgress }),
  setRaceId: (id) => set({ raceId: id }),   // <-- added
  setRaceResults: (results) => set({ raceResults: results }),
  setAiDifficulty: (difficulty) => set({ aiDifficulty: difficulty }),
  setOpponents: (opponents) => set({ opponents }),
  setLoading: (loading) => set({ loading }),
  
  reset: () => set(initialState),
}));
