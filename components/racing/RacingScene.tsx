'use client';

import { Canvas } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Sky, Text } from '@react-three/drei';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';
import { useRef, useEffect, useState } from 'react';
import { Vector3, Group } from 'three';
import { useGameStore } from '@/lib/store/gameStore';

interface PlayerCar {
  position: [number, number, number];
  rotation: [number, number, number];
  velocity: Vector3;
  id: string;
  name: string;
}

const Track = ({ trackType }: { trackType: string }) => {
  // Simple track geometry based on type
  if (trackType === 'city') {
    return (
      <group>
        {/* Main road */}
        <RigidBody type="fixed">
          <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[30, 0.5, 100]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
        </RigidBody>

        {/* Road markings */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1, 0.1, 100]} />
          <meshStandardMaterial color="#ffff00" />
        </mesh>

        {/* Start line */}
        <group position={[0, 0.3, -48]}>
          <mesh>
            <boxGeometry args={[30, 0.1, 2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <Text position={[0, 2, 0]} fontSize={2} color="#ffffff">
            START
          </Text>
        </group>

        {/* Finish line */}
        <group position={[0, 0.3, 48]}>
          <mesh>
            <boxGeometry args={[30, 0.1, 2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <Text position={[0, 2, 0]} fontSize={2} color="#ffffff">
            FINISH
          </Text>
        </group>

        {/* Left wall */}
        <RigidBody type="fixed">
          <mesh position={[-16, 1, 0]}>
            <boxGeometry args={[2, 2, 100]} />
            <meshStandardMaterial color="#666666" />
          </mesh>
        </RigidBody>

        {/* Right wall */}
        <RigidBody type="fixed">
          <mesh position={[16, 1, 0]}>
            <boxGeometry args={[2, 2, 100]} />
            <meshStandardMaterial color="#666666" />
          </mesh>
        </RigidBody>
      </group>
    );
  }

  // Mountain track
  return (
    <group>
      <RigidBody type="fixed">
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[30, 0.5, 150]} />
          <meshStandardMaterial color="#8B7355" />
        </mesh>
      </RigidBody>

      {/* Mountain terrain */}
      <mesh position={[-20, 5, 0]}>
        <boxGeometry args={[15, 10, 150]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      <mesh position={[20, 5, 0]}>
        <boxGeometry args={[15, 10, 150]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
    </group>
  );
};

const PlayerCar = ({
  position = [0, 1, -30],
  color = '#FF0000',
}: {
  position?: [number, number, number];
  color?: string;
}) => {
  const ref = useRef<any>(null);
  const keysPressed = useRef<Record<string, boolean>>({});
  const [speed, setSpeed] = useState(0);
  const [position2D, setPosition2D] = useState(position);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keysPressed.current[key] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const gameLoop = setInterval(() => {
      if (!ref.current) return;

      const maxForwardSpeed = 0.8;
      const maxLateralSpeed = 0.4;
      const acceleration = 0.05;
      const friction = 0.92;

      const currentVel = ref.current.linvel();
      let newVelX = currentVel.x * friction;
      let newVelZ = currentVel.z * friction;

      // Forward/Backward
      if (keysPressed.current['w'] || keysPressed.current['arrowup']) {
        newVelZ = Math.max(newVelZ - acceleration, -maxForwardSpeed);
      }
      if (keysPressed.current['s'] || keysPressed.current['arrowdown']) {
        newVelZ = Math.min(newVelZ + acceleration, maxForwardSpeed * 0.5);
      }

      // Left/Right
      if (keysPressed.current['a'] || keysPressed.current['arrowleft']) {
        newVelX = Math.max(newVelX - acceleration, -maxLateralSpeed);
      }
      if (keysPressed.current['d'] || keysPressed.current['arrowright']) {
        newVelX = Math.min(newVelX + acceleration, maxLateralSpeed);
      }

      ref.current.setLinvel({ x: newVelX, y: currentVel.y, z: newVelZ }, true);
      setSpeed(Math.abs(newVelZ) * 100);
      
      // Update position for UI
      const pos = ref.current.translation();
      setPosition2D([pos.x, pos.y, pos.z]);
    }, 16); // ~60 FPS

    return () => {
      clearInterval(gameLoop);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <RigidBody ref={ref} position={position} restitution={0.2} friction={1}>
      <CuboidCollider args={[1.2, 0.8, 2]} />
      <mesh>
        <boxGeometry args={[2.4, 1.6, 4]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Car roof */}
      <mesh position={[0, 0.6, -0.2]}>
        <boxGeometry args={[2, 0.8, 1.5]} />
        <meshStandardMaterial color={color} opacity={0.8} transparent />
      </mesh>

      {/* Front bumper */}
      <mesh position={[0, 0.4, 1.8]}>
        <boxGeometry args={[2.4, 0.4, 0.3]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
    </RigidBody>
  );
};

const AICar = ({
  position = [5, 1, -20],
  color = '#0000FF',
  name = 'AI Opponent',
}: {
  position?: [number, number, number];
  color?: string;
  name?: string;
}) => {
  const ref = useRef<any>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!ref.current) return;

      // AI follows a simple path forward with some randomness
      const currentVel = ref.current.linvel();
      const randomLaneChange = (Math.random() - 0.5) * 0.2;

      ref.current.setLinvel(
        {
          x: currentVel.x * 0.95 + randomLaneChange,
          y: currentVel.y,
          z: -0.35, // Constant forward motion
        },
        true
      );
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <RigidBody ref={ref} position={position} restitution={0.2} friction={1}>
      <CuboidCollider args={[1.2, 0.8, 2]} />
      <mesh>
        <boxGeometry args={[2.4, 1.6, 4]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 0.6, -0.2]}>
        <boxGeometry args={[2, 0.8, 1.5]} />
        <meshStandardMaterial color={color} opacity={0.8} transparent />
      </mesh>

      <mesh position={[0, 2.5, 0]}>
        <textGeometry args={[name, { size: 0.3, height: 0.1 }]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </RigidBody>
  );
};

export const RacingScene = () => {
  const selectedTrack = useGameStore((state) => state.selectedTrack);
  const selectedCar = useGameStore((state) => state.selectedCar);
  const setCurrentPage = useGameStore((state) => state.setCurrentPage);
  const setRaceResults = useGameStore((state) => state.setRaceResults);
  
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [raceTime, setRaceTime] = useState(0);
  const [position, setPosition] = useState(1);

  const trackType = selectedTrack?.track_data?.type || 'city';

  useEffect(() => {
    const timer = setInterval(() => {
      setRaceTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    // Calculate race results based on final position and time
    const baseXP = 100;
    const baseCredits = 500;
    
    // Adjust XP and credits based on position
    const positionMultiplier = {
      1: 2.0,
      2: 1.5,
      3: 1.2,
      4: 1.0,
    }[position as keyof typeof positionMultiplier] || 0.8;

    const xpEarned = Math.floor(baseXP * positionMultiplier);
    const creditsEarned = Math.floor(baseCredits * positionMultiplier);

    setRaceResults({
      position,
      time: raceTime,
      xpEarned,
      creditsEarned,
    });

    setCurrentPage('results');
  };

  return (
    <div className="w-full h-screen">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 5, -15]} />
        <Sky sunPosition={[100, 20, 100]} />
        <Environment preset="sunset" />

        <Physics gravity={[0, -9.81, 0]} debug={false}>
          <Track trackType={trackType} />

          {/* Player car */}
          <PlayerCar position={[0, 1, -30]} color={selectedCar?.color || '#FF0000'} />

          {/* AI Opponents */}
          <AICar position={[-5, 1, -20]} color="#0000FF" name="CPU 1" />
          <AICar position={[5, 1, -10]} color="#00FF00" name="CPU 2" />
          <AICar position={[-8, 1, 0]} color="#FFFF00" name="CPU 3" />
        </Physics>

        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[100, 100, 50]} intensity={1} shadow={{ mapSize: 2048 }} />
      </Canvas>

      {/* Top Info */}
      <div className="absolute top-4 left-4 text-white font-bold bg-slate-900/70 p-4 rounded-lg backdrop-blur">
        <div className="text-2xl mb-2">{selectedTrack?.name}</div>
        <div className="text-sm text-cyan-400">Car: {selectedCar?.name}</div>
      </div>

      {/* Speedometer */}
      <div className="absolute bottom-4 left-4 bg-slate-900/70 p-6 rounded-lg backdrop-blur text-white font-bold">
        <div className="text-3xl text-red-500 mb-2">{currentSpeed.toFixed(0)} km/h</div>
        <div className="text-xs text-slate-400">SPEED</div>
      </div>

      {/* Race Timer */}
      <div className="absolute bottom-4 right-4 bg-slate-900/70 p-6 rounded-lg backdrop-blur text-white font-bold text-center">
        <div className="text-3xl text-cyan-400 mb-2">{formatTime(raceTime)}</div>
        <div className="text-xs text-slate-400">TIME</div>
      </div>

      {/* Position */}
      <div className="absolute top-4 right-4 bg-slate-900/70 p-4 rounded-lg backdrop-blur text-white font-bold text-center">
        <div className="text-5xl text-yellow-400 mb-1">{position}</div>
        <div className="text-xs text-slate-400">POSITION</div>
      </div>

      {/* Controls Info */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold text-center pointer-events-none">
        <div className="bg-slate-900/50 p-4 rounded-lg backdrop-blur text-sm">
          <p className="mb-2">CONTROLS</p>
          <p>W/↑ Accelerate | S/↓ Brake | A/← Left | D/→ Right</p>
        </div>
      </div>

      {/* Finish Button */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
        <button
          onClick={handleFinish}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition"
        >
          Finish Race
        </button>
      </div>
    </div>
  );
};
