'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/gameStore';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export const RaceResultsPage = () => {
  const {
    player,
    selectedCar,
    selectedTrack,
    raceResults,
    setRaceResults,
    setPlayer,
    setCurrentPage,
  } = useGameStore();

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Save results to Supabase and update store
  useEffect(() => {
    if (!raceResults) return; // no results yet
    if (isSaving) return;     // already saving
    if (!player || !selectedCar || !selectedTrack) {
      setError('Missing race data. Please return to home.');
      return;
    }

    const saveResults = async () => {
      setIsSaving(true);
      setError(null);

      const supabase = createClient();

      try {
        // 1. Insert race record
        const { error: insertError } = await supabase.from('races').insert({
          player_id: player.id,
          track_id: selectedTrack.id,
          car_id: selectedCar.id,
          finish_position: raceResults.position,
          finish_time: raceResults.time,
          xp_earned: raceResults.xpEarned,
          credits_earned: raceResults.creditsEarned,
          status: 'completed',
          completed_at: new Date().toISOString(),
        });
        if (insertError) throw insertError;

        // 2. Update player stats in profiles table
        const newTotalRaces = player.total_races + 1;
        const newWins = player.total_wins + (raceResults.position === 1 ? 1 : 0);
        const newXP = player.total_xp + raceResults.xpEarned;
        const newCredits = player.credits + raceResults.creditsEarned;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            total_races: newTotalRaces,
            total_wins: newWins,
            total_xp: newXP,
            credits: newCredits,
          })
          .eq('id', player.id);
        if (updateError) throw updateError;

        // 3. Update local store with new player stats
        setPlayer({
          ...player,
          total_races: newTotalRaces,
          total_wins: newWins,
          total_xp: newXP,
          credits: newCredits,
        });
      } catch (err) {
        console.error('Failed to save race results:', err);
        setError('Could not save your results. Refresh to see your progress.');
      } finally {
        setIsSaving(false);
      }
    };

    saveResults();
  }, [raceResults]); // only run when results first appear

  const handleContinue = () => {
    setRaceResults(null);
    setCurrentPage('home');
  };

  const handleRaceAgain = () => {
    setRaceResults(null);
    setCurrentPage('track-select');
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-8">
        <Card className="bg-slate-800/50 border-red-500/30 p-8 max-w-md text-center">
          <div className="text-red-400 text-4xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-4">Save Error</h2>
          <p className="text-slate-300 mb-6">{error}</p>
          <Button onClick={handleContinue} variant="outline">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  if (!raceResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-4xl mb-4 animate-spin">⏳</div>
          <p>Loading race results...</p>
        </div>
      </div>
    );
  }

  const isWinner = raceResults.position === 1;
  const positionColor = {
    1: 'text-yellow-400',
    2: 'text-gray-400',
    3: 'text-orange-400',
  }[raceResults.position] || 'text-slate-400';

  const positionMedal = {
    1: '🥇',
    2: '🥈',
    3: '🥉',
  }[raceResults.position] || '🏁';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-8xl mb-4 animate-bounce">{positionMedal}</div>
          <h1 className={`text-5xl font-bold mb-2 ${isWinner ? 'text-yellow-400' : 'text-white'}`}>
            {isWinner ? 'RACE VICTORY!' : 'RACE COMPLETED'}
          </h1>
          <p className="text-slate-400">{selectedTrack?.name}</p>
        </div>

        {/* Results Card */}
        <Card className="bg-slate-700/50 border-cyan-500/30 p-8 mb-8">
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">FINAL POSITION</p>
              <p className={`text-5xl font-bold ${positionColor}`}>{raceResults.position}</p>
            </div>
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">RACE TIME</p>
              <p className="text-4xl font-bold text-white">{raceResults.time}s</p>
            </div>
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">EXPERIENCE</p>
              <p className="text-3xl font-bold text-green-400">+{raceResults.xpEarned} XP</p>
            </div>
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">CREDITS</p>
              <p className="text-3xl font-bold text-yellow-400">+${raceResults.creditsEarned}</p>
            </div>
          </div>

          {/* Race Details */}
          <div className="border-t border-slate-600 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-400 text-sm">Car</p>
                <p className="text-white font-semibold">{selectedCar?.name}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Track</p>
                <p className="text-white font-semibold">{selectedTrack?.name}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Difficulty</p>
                <p className="text-white font-semibold">Normal</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Distance</p>
                <p className="text-white font-semibold">{selectedTrack?.length_km} km</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={handleContinue}
            variant="outline"
            className="flex-1 py-3 text-lg font-bold"
            disabled={isSaving}
          >
            Back to Home
          </Button>
          <Button
            onClick={handleRaceAgain}
            className="flex-1 py-3 text-lg font-bold bg-cyan-600 hover:bg-cyan-700 text-white"
            disabled={isSaving}
          >
            Race Again
          </Button>
        </div>

        {isSaving && (
          <div className="fixed bottom-4 right-4 bg-slate-800/90 text-white px-4 py-2 rounded-lg text-sm animate-pulse">
            Saving your race data...
          </div>
        )}
      </div>
    </div>
  );
};
