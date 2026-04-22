'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';

interface RaceRecord {
  id: string;
  track_id: string;
  finish_position: number;
  finish_time: number;
  xp_earned: number;
  credits_earned: number;
  created_at: string;
}

interface PlayerCar {
  id: string;
  car_id: string;
  is_favorite: boolean;
  cars: {
    name: string;
    color: string;
  };
}

export const ProfilePage = () => {
  const player = useGameStore((state) => state.player);
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const [races, setRaces] = useState<RaceRecord[]>([]);
  const [playerCars, setPlayerCars] = useState<PlayerCar[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPlayerData = async () => {
      if (!player) return;

      try {
        const supabase = createClient();

        // Fetch recent races
        const { data: racesData, error: racesError } = await supabase
          .from('races')
          .select('*')
          .eq('player_id', player.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (racesError) throw racesError;
        setRaces(racesData || []);

        // Fetch player cars
        const { data: carsData, error: carsError } = await supabase
          .from('player_cars')
          .select(`
            id,
            car_id,
            is_favorite,
            cars(name, color)
          `)
          .eq('player_id', player.id);

        if (carsError) throw carsError;
        setPlayerCars(carsData || []);
      } catch (error) {
        console.error('Error loading player data:', error);
      }
      setIsLoading(false);
    };

    loadPlayerData();
  }, [player]);

  const handleBack = () => {
    setCurrentPage('home');
  };

  const winRate = player ? ((player.total_wins / Math.max(player.total_races, 1)) * 100).toFixed(1) : '0';
  const avgFinishTime = races.length > 0
    ? (races.reduce((sum, r) => sum + r.finish_time, 0) / races.length).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="text-cyan-400 hover:text-cyan-300 font-semibold mb-4 text-lg"
          >
            ← Back to Home
          </button>
          <h1 className="text-5xl font-bold text-white mb-2">PLAYER PROFILE</h1>
          <p className="text-slate-400">Your racing statistics and achievements</p>
        </div>

        {/* Player Info */}
        {player && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Main Card */}
            <Card className="md:col-span-2 bg-slate-700/50 border-cyan-500/30 p-8">
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-white mb-2">{player.display_name || player.username}</h2>
                <p className="text-slate-400">@{player.username}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-cyan-400 text-sm font-semibold mb-1">LEVEL</p>
                  <p className="text-4xl font-bold text-yellow-400">{player.level}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold mb-1">TOTAL XP</p>
                  <p className="text-2xl font-bold text-white">{player.total_xp}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold mb-1">CREDITS</p>
                  <p className="text-2xl font-bold text-yellow-400">${player.credits}</p>
                </div>
                <div>
                  <p className="text-cyan-400 text-sm font-semibold mb-1">TOTAL RACES</p>
                  <p className="text-2xl font-bold text-white">{player.total_races}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-6 pt-6 border-t border-slate-600">
                <p className="text-slate-300 text-sm mb-2">XP to Level {player.level + 1}</p>
                <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full"
                    style={{ width: `${((player.total_xp % 500) / 500) * 100}%` }}
                  />
                </div>
                <p className="text-slate-400 text-xs mt-2">{player.total_xp % 500} / 500 XP</p>
              </div>
            </Card>

            {/* Stats Card */}
            <Card className="bg-slate-700/50 border-purple-500/30 p-8">
              <h3 className="text-xl font-bold text-white mb-4">STATISTICS</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-purple-400 text-sm font-semibold mb-1">WINS</p>
                  <p className="text-3xl font-bold text-white">{player.total_wins}</p>
                </div>
                <div>
                  <p className="text-purple-400 text-sm font-semibold mb-1">WIN RATE</p>
                  <p className="text-3xl font-bold text-white">{winRate}%</p>
                </div>
                <div>
                  <p className="text-purple-400 text-sm font-semibold mb-1">AVG TIME</p>
                  <p className="text-2xl font-bold text-white">{avgFinishTime}s</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Owned Cars */}
        {!isLoading && playerCars.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">YOUR GARAGE</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {playerCars.map((playerCar) => (
                <Card
                  key={playerCar.id}
                  className={`bg-slate-700/50 border-slate-600 p-4 ${
                    playerCar.is_favorite ? 'ring-2 ring-yellow-400' : ''
                  }`}
                >
                  <div
                    className="w-full h-20 rounded-lg mb-3 flex items-center justify-center"
                    style={{ backgroundColor: playerCar.cars.color }}
                  >
                    <span className="text-3xl">🏎️</span>
                  </div>
                  <h3 className="text-white font-bold mb-1">{playerCar.cars.name}</h3>
                  {playerCar.is_favorite && (
                    <p className="text-yellow-400 text-sm font-semibold">⭐ Favorite</p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Recent Races */}
        {!isLoading && races.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">RECENT RACES</h2>
            <Card className="bg-slate-700/50 border-slate-600 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-600">
                      <th className="px-6 py-3 text-left text-cyan-400 font-semibold">POSITION</th>
                      <th className="px-6 py-3 text-left text-cyan-400 font-semibold">TIME</th>
                      <th className="px-6 py-3 text-left text-cyan-400 font-semibold">XP EARNED</th>
                      <th className="px-6 py-3 text-left text-cyan-400 font-semibold">CREDITS EARNED</th>
                      <th className="px-6 py-3 text-left text-cyan-400 font-semibold">DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {races.map((race) => (
                      <tr key={race.id} className="border-b border-slate-600 hover:bg-slate-600/30">
                        <td className="px-6 py-3 text-white font-bold">
                          {race.finish_position === 1 ? '🥇' : race.finish_position === 2 ? '🥈' : race.finish_position === 3 ? '🥉' : '🏁'} {' '}
                          {race.finish_position}
                        </td>
                        <td className="px-6 py-3 text-white">{race.finish_time}s</td>
                        <td className="px-6 py-3 text-green-400 font-semibold">+{race.xp_earned}</td>
                        <td className="px-6 py-3 text-yellow-400 font-semibold">+${race.credits_earned}</td>
                        <td className="px-6 py-3 text-slate-400 text-sm">
                          {new Date(race.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {isLoading && (
          <div className="text-center text-cyan-400">
            <div className="inline-block animate-spin text-3xl mb-4">⏳</div>
            <p>Loading profile data...</p>
          </div>
        )}
      </div>
    </div>
  );
};
