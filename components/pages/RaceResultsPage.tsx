'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/gameStore';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Result {
  position: number;
  time: string;
  xpEarned: number;
  creditsEarned: number;
}

export const RaceResultsPage = () => {
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const player = useGameStore((state) => state.player);
  const selectedCar = useGameStore((state) => state.selectedCar);
  const selectedTrack = useGameStore((state) => state.selectedTrack);
  const raceResults = useGameStore((state) => state.raceResults);
  const setRaceResults = useGameStore((state) => state.setRaceResults);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const saveRaceResults = async () => {
      if (!player || !selectedCar || !selectedTrack || !raceResults || isSaving) return;

      setIsSaving(true);
      try {
        const supabase = createClient();

        const { error } = await supabase.from('races').insert({
          player_id: player.id,
          track_id: selectedTrack.id,
          car_id: selectedCar.id,
          finish_position: raceResults.position,
          finish_time: raceResults.time,
          xp_earned: raceResults.xpEarned,
          credits_earned: raceResults.creditsEarned,
          status: 'completed',
        });

        if (error) throw error;

        // Update player stats
        const newWins = player.total_wins + (raceResults.position === 1 ? 1 : 0);
        const newXP = player.total_xp + raceResults.xpEarned;
        const newCredits = player.credits + raceResults.creditsEarned;

        await supabase
          .from('profiles')
          .update({
            total_races: player.total_races + 1,
            total_wins: newWins,
            total_xp: newXP,
            credits: newCredits,
          })
          .eq('id', player.id);
      } catch (error) {
        console.error('Failed to save race results:', error);
      }
      setIsSaving(false);
    };

    saveRaceResults();
  }, []);

  const handleContinue = () => {
    setRaceResults(null);
    setCurrentPage('home');
  };

  const handleRaceAgain = () => {
    setRaceResults(null);
    setCurrentPage('track-select');
  };

  if (!raceResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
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
  }[raceResults.position as keyof typeof positionColor] || 'text-slate-400';

  const positionMedal = {
    1: '🥇',
    2: '🥈',
    3: '🥉',
  }[raceResults.position as keyof typeof positionMedal] || '🏁';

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
            {/* Position */}
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">FINAL POSITION</p>
              <p className={`text-5xl font-bold ${positionColor}`}>{raceResults.position}</p>
            </div>

            {/* Time */}
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">RACE TIME</p>
              <p className="text-4xl font-bold text-white">{raceResults.time}s</p>
            </div>

            {/* XP Earned */}
            <div className="text-center">
              <p className="text-cyan-400 text-sm font-semibold mb-2">EXPERIENCE</p>
              <p className="text-3xl font-bold text-green-400">+{raceResults.xpEarned} XP</p>
            </div>

            {/* Credits Earned */}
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
          >
            Back to Home
          </Button>
          <Button
            onClick={handleRaceAgain}
            className="flex-1 py-3 text-lg font-bold bg-cyan-600 hover:bg-cyan-700 text-white"
          >
            Race Again
          </Button>
        </div>
      </div>
    </div>
  );
};
