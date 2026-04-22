'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore, type Car } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';

export const CarSelectionPage = () => {
  const cars = useGameStore((state) => state.cars);
  const selectedCar = useGameStore((state) => state.selectedCar);
  const setSelectedCar = useGameStore((state) => state.setSelectedCar);
  const setCars = useGameStore((state) => state.setCars);
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const supabase = createClient();
        const { data, error: supabaseError } = await supabase
          .from('cars')
          .select('*')
          .order('unlock_level', { ascending: true });

        if (supabaseError) throw supabaseError;
        if (data) setCars(data);
      } catch (err) {
        console.error('Failed to fetch cars:', err);
        setError(err instanceof Error ? err.message : 'Failed to load cars');
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [setCars]);

  const handleSelectCar = (car: Car) => {
    setSelectedCar(car);
  };

  const handleContinue = () => {
    if (selectedCar) {
      setCurrentPage('track-select');
    }
  };

  const handleBack = () => {
    setCurrentPage('home');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading cars...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">Error: {error}</div>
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
            ← Back to Home
          </button>
          <h1 className="text-5xl font-bold text-white mb-2">CHOOSE YOUR CAR</h1>
          <p className="text-slate-400">Select a vehicle and take it to the track</p>
        </div>

        {/* Cars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {cars.map((car) => (
            <Card
              key={car.id}
              onClick={() => handleSelectCar(car)}
              className={`cursor-pointer p-6 transition transform hover:scale-105 ${
                selectedCar?.id === car.id
                  ? 'bg-cyan-600/30 border-cyan-400 ring-2 ring-cyan-400'
                  : 'bg-slate-700/50 border-slate-600 hover:border-cyan-500'
              }`}
            >
              {/* Car Visual */}
              <div className="mb-4 flex items-center justify-center h-32">
                <div
                  className="w-32 h-16 rounded-lg flex items-center justify-center text-4xl"
                  style={{ backgroundColor: car.color }}
                >
                  🏎️
                </div>
              </div>

              {/* Car Info */}
              <h3 className="text-white font-bold text-xl mb-2">{car.name}</h3>
              <p className="text-slate-300 text-sm mb-4">{car.description}</p>

              {/* Stats */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">SPEED</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 w-2 rounded-full ${
                          i < car.speed ? 'bg-red-500' : 'bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">ACCELERATION</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 w-2 rounded-full ${
                          i < car.acceleration ? 'bg-yellow-500' : 'bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-sm font-semibold">HANDLING</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 w-2 rounded-full ${
                          i < car.handling ? 'bg-green-500' : 'bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Unlock Status */}
              {car.unlock_level > 1 && (
                <div className="text-xs text-yellow-400 font-semibold">
                  🔒 Unlock at Level {car.unlock_level}
                </div>
              )}

              {selectedCar?.id === car.id && (
                <div className="mt-4 text-center text-cyan-400 font-bold">✓ SELECTED</div>
              )}
            </Card>
          ))}
        </div>

        {/* Continue Button */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={handleBack}
            variant="outline"
            className="px-8 py-3 text-lg font-bold"
          >
            Cancel
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!selectedCar}
            className="px-8 py-3 text-lg font-bold bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-50"
          >
            Continue to Track Selection
          </Button>
        </div>
      </div>
    </div>
  );
};
