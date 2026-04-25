'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';  // fixed import
import { useGameStore } from '@/lib/store/gameStore';
import { createClient } from '@/lib/supabase/client';

interface PlayerCar {
  id: string;
  car_id: string;
  is_favorite: boolean;
  cars: {
    id: string;
    name: string;
    color: string;
    description: string;
    speed: number;
    acceleration: number;
    handling: number;
    unlock_level: number;
    unlock_cost: number;
  };
}

export const GaragePage = () => {
  const player = useGameStore((state) => state.player);
  const cars = useGameStore((state) => state.cars);
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const [playerCars, setPlayerCars] = useState<PlayerCar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFavoriteCar, setSelectedFavoriteCar] = useState<string | null>(null);

  useEffect(() => {
    const loadPlayerCars = async () => {
      if (!player) return;

      try {
        const supabase = createClient();

        const { data: carsData, error: carsError } = await supabase
          .from('player_cars')
          .select(`
            id,
            car_id,
            is_favorite,
            cars(id, name, color, description, speed, acceleration, handling, unlock_level, unlock_cost)
          `)
          .eq('player_id', player.id);

        if (carsError) throw carsError;
        setPlayerCars(carsData || []);

        const favorite = (carsData || []).find((c) => c.is_favorite);
        if (favorite) setSelectedFavoriteCar(favorite.car_id);
      } catch (error) {
        console.error('Error loading player cars:', error);
      }
      setIsLoading(false);
    };

    loadPlayerCars();
  }, [player]);

  const handleBack = () => {
    setCurrentPage('home');
  };

  const handleBuyCar = async (car: any) => {
    if (!player) return;

    if (player.credits < car.unlock_cost) {
      alert('Not enough credits!');
      return;
    }

    try {
      const supabase = createClient();

      // Add car to player
      const { error: addError } = await supabase.from('player_cars').insert({
        player_id: player.id,
        car_id: car.id,
      });

      if (addError) throw addError;

      // Update player credits
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ credits: player.credits - car.unlock_cost })
        .eq('id', player.id);

      if (updateError) throw updateError;

      // Reload cars
      const { data: carsData } = await supabase
        .from('player_cars')
        .select(`
          id,
          car_id,
          is_favorite,
          cars(id, name, color, description, speed, acceleration, handling, unlock_level, unlock_cost)
        `)
        .eq('player_id', player.id);

      setPlayerCars(carsData || []);
    } catch (error) {
      console.error('Error buying car:', error);
      alert('Failed to buy car');
    }
  };

  const handleSetFavorite = async (carId: string) => {
    if (!player) return;

    try {
      const supabase = createClient();

      // Update favorite
      await supabase
        .from('player_cars')
        .update({ is_favorite: false })
        .eq('player_id', player.id);

      const { error } = await supabase
        .from('player_cars')
        .update({ is_favorite: true })
        .eq('car_id', carId)
        .eq('player_id', player.id);

      if (error) throw error;
      setSelectedFavoriteCar(carId);

      // Reload
      const { data: carsData } = await supabase
        .from('player_cars')
        .select(`
          id,
          car_id,
          is_favorite,
          cars(id, name, color, description, speed, acceleration, handling, unlock_level, unlock_cost)
        `)
        .eq('player_id', player.id);

      setPlayerCars(carsData || []);
    } catch (error) {
      console.error('Error setting favorite:', error);
    }
  };

  const ownedCarIds = new Set(playerCars.map((pc) => pc.cars.id));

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
          <h1 className="text-5xl font-bold text-white mb-2">YOUR GARAGE</h1>
          <p className="text-slate-400">Manage your cars and unlock new ones</p>
        </div>

        {/* Owned Cars */}
        {!isLoading && playerCars.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">OWNED CARS</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {playerCars.map((playerCar) => (
                <Card
                  key={playerCar.id}
                  className={`p-6 transition cursor-pointer ${
                    selectedFavoriteCar === playerCar.cars.id
                      ? 'bg-yellow-600/30 border-yellow-400 ring-2 ring-yellow-400'
                      : 'bg-slate-700/50 border-slate-600 hover:border-cyan-500'
                  }`}
                  onClick={() => handleSetFavorite(playerCar.cars.id)}
                >
                  {/* Car Visual */}
                  <div
                    className="w-full h-32 rounded-lg mb-4 flex items-center justify-center text-5xl"
                    style={{ backgroundColor: playerCar.cars.color }}
                  >
                    🏎️
                  </div>

                  <h3 className="text-white font-bold text-xl mb-2">{playerCar.cars.name}</h3>
                  <p className="text-slate-300 text-sm mb-4">{playerCar.cars.description}</p>

                  {/* Stats */}
                  <div className="space-y-1 text-sm mb-4">
                    <div className="flex justify-between text-cyan-400">
                      <span>Speed:</span>
                      <span>{playerCar.cars.speed}/10</span>
                    </div>
                    <div className="flex justify-between text-cyan-400">
                      <span>Acceleration:</span>
                      <span>{playerCar.cars.acceleration}/10</span>
                    </div>
                    <div className="flex justify-between text-cyan-400">
                      <span>Handling:</span>
                      <span>{playerCar.cars.handling}/10</span>
                    </div>
                  </div>

                  {selectedFavoriteCar === playerCar.cars.id && (
                    <div className="text-center text-yellow-400 font-bold">⭐ FAVORITE</div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Available Cars to Buy */}
        {!isLoading && (
          <div>
            <h2 className="text-3xl font-bold text-white mb-6">AVAILABLE CARS</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars
                .filter((car) => !ownedCarIds.has(car.id))
                .map((car) => {
                  const canUnlock = !player || player.level >= car.unlock_level;
                  const canAfford = !player || player.credits >= car.unlock_cost;

                  return (
                    <Card
                      key={car.id}
                      className={`p-6 transition ${
                        canUnlock && canAfford
                          ? 'bg-slate-700/50 border-slate-600 hover:border-green-500'
                          : 'bg-slate-800/50 border-slate-700 opacity-60'
                      }`}
                    >
                      {/* Car Visual */}
                      <div
                        className="w-full h-32 rounded-lg mb-4 flex items-center justify-center text-5xl opacity-70"
                        style={{ backgroundColor: car.color }}
                      >
                        🏎️
                      </div>

                      <h3 className="text-white font-bold text-xl mb-2">{car.name}</h3>
                      <p className="text-slate-300 text-sm mb-4">{car.description}</p>

                      {/* Stats */}
                      <div className="space-y-1 text-sm mb-4">
                        <div className="flex justify-between text-cyan-400">
                          <span>Speed:</span>
                          <span>{car.speed}/10</span>
                        </div>
                        <div className="flex justify-between text-cyan-400">
                          <span>Acceleration:</span>
                          <span>{car.acceleration}/10</span>
                        </div>
                        <div className="flex justify-between text-cyan-400">
                          <span>Handling:</span>
                          <span>{car.handling}/10</span>
                        </div>
                      </div>

                      {/* Requirements */}
                      <div className="border-t border-slate-600 pt-4 mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-slate-400 text-sm">Level Required:</span>
                          <span className={canUnlock ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                            {car.unlock_level}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-sm">Cost:</span>
                          <span className={canAfford ? 'text-yellow-400 font-bold' : 'text-red-400 font-bold'}>
                            ${car.unlock_cost}
                          </span>
                        </div>
                      </div>

                      {/* Buy Button */}
                      <Button
                        onClick={() => handleBuyCar(car)}
                        disabled={!canUnlock || !canAfford}
                        className={`w-full font-bold py-2 ${
                          canUnlock && canAfford
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-slate-600 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {!canUnlock
                          ? `Unlock at Level ${car.unlock_level}`
                          : !canAfford
                          ? 'Not Enough Credits'
                          : 'Buy Now'}
                      </Button>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="text-center text-cyan-400">
            <div className="inline-block animate-spin text-3xl mb-4">⏳</div>
            <p>Loading garage...</p>
          </div>
        )}
      </div>
    </div>
  );
};
