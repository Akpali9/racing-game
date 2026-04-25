'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';

interface MultiplayerRace {
  id: string;
  track_id: string;
  status: string;
  max_players: number;
  current_players: number;
  host_id: string;
  created_at: string;
  tracks: {
    name: string;
    difficulty: number;
  };
  profiles: {
    username: string;
    level: number;
  };
}

export const MultiplayerLobbyPage = () => {
  const player = useGameStore((state) => state.player);
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const tracks = useGameStore((state) => state.tracks);
  const [races, setRaces] = useState<MultiplayerRace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [creatingRace, setCreatingRace] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<string>('');

  useEffect(() => {
    loadRaces();
    const interval = setInterval(loadRaces, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadRaces = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('multiplayer_races')
        .select(`
          id,
          track_id,
          status,
          max_players,
          current_players,
          host_id,
          created_at,
          tracks(name, difficulty),
          profiles!multiplayer_races_host_id_fkey(username, level)
        `)
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setRaces(data || []);
    } catch (error) {
      console.error('Error loading races:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRace = async () => {
    if (!player) {
      alert('Please log in first');
      return;
    }
    if (!selectedTrack) {
      alert('Please select a track');
      return;
    }

    setCreatingRace(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('multiplayer_races').insert({
        track_id: selectedTrack,
        host_id: player.id,
        status: 'waiting',
        current_players: 1,
        max_players: 4,
      });
      if (error) throw error;

      // Auto-join the race as host
      const { data: newRace } = await supabase
        .from('multiplayer_races')
        .select('id')
        .eq('host_id', player.id)
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (newRace) {
        // Get player's default car (first owned car)
        const { data: defaultCar } = await supabase
          .from('player_cars')
          .select('car_id')
          .eq('player_id', player.id)
          .limit(1)
          .single();

        if (defaultCar) {
          await supabase.from('race_participants').insert({
            race_id: newRace.id,
            player_id: player.id,
            car_id: defaultCar.car_id,
          });
        }
      }

      setSelectedTrack('');
      await loadRaces();
      alert('Race created! Waiting for players...');
    } catch (error) {
      console.error('Error creating race:', error);
      alert('Failed to create race');
    } finally {
      setCreatingRace(false);
    }
  };

  const handleJoinRace = async (raceId: string) => {
    if (!player) return;

    try {
      const supabase = createClient();

      // Check if already a participant
      const { data: existing } = await supabase
        .from('race_participants')
        .select('id')
        .eq('race_id', raceId)
        .eq('player_id', player.id)
        .maybeSingle();

      if (existing) {
        alert('You are already in this race');
        return;
      }

      // Get the race to check current players count
      const { data: raceData, error: raceError } = await supabase
        .from('multiplayer_races')
        .select('current_players, max_players')
        .eq('id', raceId)
        .single();
      if (raceError) throw raceError;
      if (raceData.current_players >= raceData.max_players) {
        alert('Race is full');
        return;
      }

      // Get player's default car
      const { data: carData } = await supabase
        .from('player_cars')
        .select('car_id')
        .eq('player_id', player.id)
        .limit(1)
        .single();

      if (!carData) {
        alert('You need to own at least one car to race');
        return;
      }

      // Add participant
      const { error: joinError } = await supabase
        .from('race_participants')
        .insert({
          race_id: raceId,
          player_id: player.id,
          car_id: carData.car_id,
        });
      if (joinError) throw joinError;

      // Increment current_players count
      await supabase
        .from('multiplayer_races')
        .update({ current_players: raceData.current_players + 1 })
        .eq('id', raceId);

      await loadRaces();
      alert('Joined race! Waiting for the host to start...');
    } catch (error) {
      console.error('Error joining race:', error);
      alert('Failed to join race');
    }
  };

  const handleBack = () => setCurrentPage('home');

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1) return 'bg-green-600';
    if (difficulty <= 2) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 1) return 'EASY';
    if (difficulty <= 2) return 'NORMAL';
    return 'HARD';
  };

  if (isLoading && races.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p>Loading multiplayer lobby...</p>
        </div>
      </div>
    );
  }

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
          <h1 className="text-5xl font-bold text-white mb-2">MULTIPLAYER RACES</h1>
          <p className="text-slate-400">Join other players or create a new race</p>
        </div>

        {/* Create Race Card */}
        <Card className="bg-slate-700/50 border-cyan-500/30 p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">CREATE NEW RACE</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-cyan-400 text-sm font-semibold mb-2">SELECT TRACK</label>
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value)}
                className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-600 focus:border-cyan-400 outline-none"
              >
                <option value="">Choose a track...</option>
                {tracks.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.name}
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={handleCreateRace}
              disabled={!selectedTrack || creatingRace}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 disabled:opacity-50"
            >
              {creatingRace ? 'Creating...' : 'Create Race'}
            </Button>
          </div>
        </Card>

        {/* Available Races */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">AVAILABLE RACES</h2>
          {races.length === 0 ? (
            <Card className="bg-slate-700/50 border-slate-600 p-8 text-center">
              <p className="text-slate-400">No races available. Create one to get started!</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {races.map((race) => (
                <Card
                  key={race.id}
                  className="bg-slate-700/50 border-slate-600 p-6 hover:border-cyan-500 transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    {/* Track Info */}
                    <div>
                      <p className="text-cyan-400 text-sm font-semibold mb-1">TRACK</p>
                      <p className="text-white font-bold">{race.tracks?.name || 'Unknown'}</p>
                      {race.tracks && (
                        <p className={`text-xs text-white font-bold px-2 py-1 rounded mt-2 w-fit ${getDifficultyColor(race.tracks.difficulty)}`}>
                          {getDifficultyLabel(race.tracks.difficulty)}
                        </p>
                      )}
                    </div>

                    {/* Host Info */}
                    <div>
                      <p className="text-cyan-400 text-sm font-semibold mb-1">HOST</p>
                      <p className="text-white font-bold">{race.profiles?.username || 'Unknown'}</p>
                      <p className="text-slate-400 text-sm">Level {race.profiles?.level || 0}</p>
                    </div>

                    {/* Players */}
                    <div>
                      <p className="text-cyan-400 text-sm font-semibold mb-1">PLAYERS</p>
                      <p className="text-2xl font-bold text-white">
                        {race.current_players}/{race.max_players}
                      </p>
                    </div>

                    {/* Join Button */}
                    <div className="text-right">
                      <Button
                        onClick={() => handleJoinRace(race.id)}
                        disabled={race.current_players >= race.max_players}
                        className={`font-bold py-2 px-6 ${
                          race.current_players >= race.max_players
                            ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 text-white'
                        }`}
                      >
                        {race.current_players >= race.max_players ? 'FULL' : 'JOIN RACE'}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
