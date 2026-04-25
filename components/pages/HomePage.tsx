'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export const HomePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { player, setPlayer, setCurrentPage, reset } = useGameStore();
  const router = useRouter();

  // Fetch player data if not already in store (e.g., after page refresh)
  useEffect(() => {
    const loadPlayer = async () => {
      if (player) return; // Already loaded

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (profile) setPlayer(profile);
      }
    };
    loadPlayer();
  }, [player, setPlayer]);

  const handleStartRace = () => setCurrentPage('car-select');
  const handleProfile = () => setCurrentPage('profile');
  const handleGarage = () => setCurrentPage('garage');
  const handleMultiplayer = () => setCurrentPage('multiplayer');

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      reset(); // Clear all game state
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Stars background effect */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              width: Math.random() * 2 + 'px',
              height: Math.random() * 2 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDuration: Math.random() * 3 + 2 + 's',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-5xl font-bold text-white mb-2 tracking-wider">SPEED RACING</h1>
            <p className="text-cyan-400 text-lg">High-Octane 3D Racing Experience</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={isLoading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition disabled:opacity-50"
          >
            {isLoading ? 'Logging out...' : 'Logout'}
          </button>
        </div>

        {/* Player Info */}
        {player ? (
          <div className="mb-8">
            <Card className="bg-slate-700/50 border-cyan-500/30 p-6">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <p className="text-cyan-400 text-sm font-semibold">PLAYER</p>
                  <p className="text-white text-xl font-bold">{player.display_name || player.username}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold">LEVEL</p>
                  <p className="text-white text-xl font-bold">{player.level}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold">WINS</p>
                  <p className="text-white text-xl font-bold">{player.total_wins}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold">RACES</p>
                  <p className="text-white text-xl font-bold">{player.total_races}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold">CREDITS</p>
                  <p className="text-yellow-400 text-xl font-bold">${player.credits}</p>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="mb-8 text-center text-white">Loading player data...</div>
        )}

        {/* Main Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Single Player */}
          <Card className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 border-cyan-500/50 hover:border-cyan-400 transition p-8 cursor-pointer"
            onClick={handleStartRace}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">SINGLE RACE</h2>
                <p className="text-cyan-300 mb-4">Challenge AI opponents on thrilling tracks</p>
                <div className="space-y-2 text-sm text-cyan-200 mb-4">
                  <p>✓ 5 Unique Tracks</p>
                  <p>✓ 3 Difficulty Levels</p>
                  <p>✓ 8 Unique Cars</p>
                </div>
              </div>
              <div className="text-6xl">🏎️</div>
            </div>
            <Button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2">
              START RACE
            </Button>
          </Card>

          {/* Multiplayer */}
          <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-purple-500/50 hover:border-purple-400 transition p-8 cursor-pointer"
            onClick={handleMultiplayer}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">MULTIPLAYER</h2>
                <p className="text-purple-300 mb-4">Compete against players worldwide</p>
                <div className="space-y-2 text-sm text-purple-200 mb-4">
                  <p>✓ Up to 4 Players</p>
                  <p>✓ Real-time Racing</p>
                  <p>✓ Leaderboards</p>
                </div>
              </div>
              <div className="text-6xl">👥</div>
            </div>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2">
              JOIN RACE
            </Button>
          </Card>
        </div>

        {/* Additional Options */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-slate-700/50 border-slate-600 hover:border-slate-500 transition p-6 cursor-pointer"
            onClick={handleProfile}>
            <div className="text-4xl mb-2">👤</div>
            <h3 className="text-white font-bold">PROFILE</h3>
            <p className="text-slate-400 text-sm">View Stats</p>
          </Card>

          <Card className="bg-slate-700/50 border-slate-600 hover:border-slate-500 transition p-6 cursor-pointer"
            onClick={handleGarage}>
            <div className="text-4xl mb-2">🏆</div>
            <h3 className="text-white font-bold">GARAGE</h3>
            <p className="text-slate-400 text-sm">Manage Cars</p>
          </Card>

          <Card className="bg-slate-700/50 border-slate-600 hover:border-slate-500 transition p-6">
            <div className="text-4xl mb-2">📊</div>
            <h3 className="text-white font-bold">STATS</h3>
            <p className="text-slate-400 text-sm">Leaderboards</p>
          </Card>

          <Card className="bg-slate-700/50 border-slate-600 hover:border-slate-500 transition p-6">
            <div className="text-4xl mb-2">⚙️</div>
            <h3 className="text-white font-bold">SETTINGS</h3>
            <p className="text-slate-400 text-sm">Preferences</p>
          </Card>
        </div>
      </div>
    </div>
  );
};
