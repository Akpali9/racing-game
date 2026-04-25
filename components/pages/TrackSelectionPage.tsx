'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore, type Track } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';

export const TrackSelectionPage = () => {
  const {
    tracks,
    selectedTrack,
    selectedCar,
    setSelectedTrack,
    setTracks,
    setCurrentPage,
    setRaceInProgress,
    setRaceId,
  } = useGameStore();

  const [aiDifficulty, setAiDifficulty] = useState('normal');
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingTracks, setLoadingTracks] = useState(false);

  // Fetch tracks from Supabase when component mounts
  useEffect(() => {
    const fetchTracks = async () => {
      if (tracks.length > 0) return; // already loaded
      setLoadingTracks(true);
      try {
        const supabase = createClient();
        const { data, error: fetchError } = await supabase
          .from('tracks')
          .select('*')
          .order('difficulty', { ascending: true });
        if (fetchError) throw fetchError;
        if (data) setTracks(data as Track[]);
      } catch (err) {
        console.error('Failed to load tracks:', err);
        setError('Could not load tracks. Please refresh.');
      } finally {
        setLoadingTracks(false);
      }
    };
    fetchTracks();
  }, [tracks.length, setTracks]);

  const handleSelectTrack = (track: Track) => {
    setSelectedTrack(track);
  };

  const handleStartRace = async () => {
    console.log('Start race clicked');
    console.log('selectedTrack:', selectedTrack);
    console.log('selectedCar:', selectedCar);

    if (!selectedTrack || !selectedCar) {
      setError('Please select a car and a track first');
      return;
    }

    setStarting(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) {
        setError('You must be logged in to race');
        return;
      }

      const raceData = {
        track_id: selectedTrack.id,
        player_id: user.id,
        car_id: selectedCar.id,
        ai_difficulty: aiDifficulty,
        status: 'in_progress',
        started_at: new Date().toISOString(),
      };
      console.log('Inserting race record:', raceData);

      const { data: newRace, error: insertError } = await supabase
        .from('races')
        .insert(raceData)
        .select()
        .single();

      if (insertError) throw insertError;

      console.log('Race created successfully:', newRace);
      setRaceId(newRace.id);
      setRaceInProgress(true);
      setCurrentPage('racing');
    } catch (err) {
      console.error('Failed to start race:', err);
      setError(`Could not start race: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setStarting(false);
    }
  };

  const handleBack = () => {
    setCurrentPage('car-select');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-600';
      case 'normal': return 'bg-yellow-600';
      case 'hard': return 'bg-red-600';
      default: return 'bg-slate-600';
    }
  };

  const getDifficultyLabel = (level: number) => {
    if (level <= 1) return 'EASY';
    if (level <= 2) return 'NORMAL';
    return 'HARD';
  };

  if (loadingTracks) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p>Loading tracks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="text-cyan-400 hover:text-cyan-300 font-semibold mb-4 text-lg"
          >
            ← Back to Car Selection
          </button>
          <h1 className="text-5xl font-bold text-white mb-2">SELECT TRACK</h1>
          <p className="text-slate-400">Choose a race track and difficulty level</p>
        </div>

        {/* Car Info */}
        <Card className="bg-slate-700/50 border-cyan-500/30 p-4 mb-8">
          <p className="text-cyan-400 font-semibold">
            Car Selected: <span className="text-white">{selectedCar?.name || 'None'}</span>
          </p>
        </Card>

        {/* Difficulty Selection */}
        <div className="mb-8">
          <h2 className="text-white font-bold text-xl mb-4">Difficulty Level</h2>
          <div className="flex gap-4">
            {['easy', 'normal', 'hard'].map((difficulty) => (
              <Button
                key={difficulty}
                onClick={() => setAiDifficulty(difficulty)}
                className={`flex-1 font-bold capitalize ${
                  aiDifficulty === difficulty
                    ? `${getDifficultyColor(difficulty)} text-white`
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {difficulty.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-center">
            {error}
          </div>
        )}

        {/* Tracks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {tracks.map((track) => (
            <Card
              key={track.id}
              onClick={() => handleSelectTrack(track)}
              className={`cursor-pointer p-6 transition transform hover:scale-105 ${
                selectedTrack?.id === track.id
                  ? 'bg-cyan-600/30 border-cyan-400 ring-2 ring-cyan-400'
                  : 'bg-slate-700/50 border-slate-600 hover:border-cyan-500'
              }`}
            >
              {/* Track Visual */}
              <div className="mb-4 flex items-center justify-center h-32 bg-slate-800 rounded-lg">
                <div className="text-6xl">🏁</div>
              </div>

              {/* Track Info */}
              <h3 className="text-white font-bold text-xl mb-2">{track.name}</h3>
              <p className="text-slate-300 text-sm mb-4">{track.description}</p>

              {/* Track Stats */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">DIFFICULTY</span>
                  <span className={`px-2 py-1 rounded text-white text-xs font-bold ${getDifficultyColor(getDifficultyLabel(track.difficulty))}`}>
                    {getDifficultyLabel(track.difficulty)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">LENGTH</span>
                  <span className="text-white font-semibold">{track.length_km} km</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">TURNS</span>
                  <span className="text-white font-semibold">{track.track_data?.turns || 0}</span>
                </div>
                {track.track_data?.weather && (
                  <div className="flex justify-between items-center">
                    <span className="text-cyan-400 text-sm font-semibold">WEATHER</span>
                    <span className="text-white font-semibold capitalize">{track.track_data.weather}</span>
                  </div>
                )}
              </div>

              {selectedTrack?.id === track.id && (
                <div className="mt-4 text-center text-cyan-400 font-bold">✓ SELECTED</div>
              )}
            </Card>
          ))}
        </div>

        {/* Start Button */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={handleBack}
            variant="outline"
            className="px-8 py-3 text-lg font-bold"
          >
            Back
          </Button>
          <Button
            onClick={handleStartRace}
            disabled={!selectedTrack || starting}
            className="px-8 py-3 text-lg font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
          >
            {starting ? 'STARTING...' : 'START RACE'}
          </Button>
        </div>
      </div>
    </div>
  );
};
