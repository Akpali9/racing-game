'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useGameStore } from '@/lib/store/gameStore';
import { HomePage } from '@/components/pages/HomePage';
import { CarSelectionPage } from '@/components/pages/CarSelectionPage';
import { TrackSelectionPage } from '@/components/pages/TrackSelectionPage';
import { RaceResultsPage } from '@/components/pages/RaceResultsPage';
import { ProfilePage } from '@/components/pages/ProfilePage';
import { GaragePage } from '@/components/pages/GaragePage';
import { MultiplayerLobbyPage } from '@/components/pages/MultiplayerLobbyPage';
import { RacingScene } from '@/components/racing/RacingScene';

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentPage = useGameStore((state) => state.currentPage);
  const setPlayer = useGameStore((state) => state.setPlayer);
  const setCars = useGameStore((state) => state.setCars);
  const setTracks = useGameStore((state) => state.setTracks);

  useEffect(() => {
    const initializeGame = async () => {
      try {
        const supabase = createClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
          router.push('/auth/login');
          return;
        }

        // Initialize database
        try {
          await fetch('/api/db/init', { method: 'POST' });
        } catch (e) {
          console.warn('Database init warning:', e);
        }

        // Fetch player profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError && profileError.code !== 'PGRST116') {
          throw profileError;
        }

        if (profileData) {
          setPlayer(profileData);
        }

        // Fetch cars
        const { data: carsData, error: carsError } = await supabase
          .from('cars')
          .select('*');

        if (carsError) throw carsError;
        setCars(carsData || []);

        // Fetch tracks
        const { data: tracksData, error: tracksError } = await supabase
          .from('tracks')
          .select('*');

        if (tracksError) throw tracksError;
        setTracks(tracksData || []);

        setIsLoading(false);
      } catch (err) {
        console.error('Initialization error:', err);
        setError('Failed to initialize game. Please refresh the page.');
        setIsLoading(false);
      }
    };

    initializeGame();
  }, [router, setPlayer, setCars, setTracks]);

  if (isLoading) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🏎️</div>
          <h1 className="text-4xl font-bold text-white mb-2">SPEED RACING</h1>
          <p className="text-cyan-400 text-lg">Initializing game...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-3xl font-bold mb-4">Error</h1>
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-bold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Render different pages based on current page state
  switch (currentPage) {
    case 'home':
      return <HomePage />;
    case 'car-select':
      return <CarSelectionPage />;
    case 'track-select':
      return <TrackSelectionPage />;
    case 'racing':
      return <RacingScene />;
    case 'results':
      return <RaceResultsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'garage':
      return <GaragePage />;
    case 'multiplayer':
      return <MultiplayerLobbyPage />;
    default:
      return <HomePage />;
  }
}
