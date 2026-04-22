-- Insert car data
insert into public.cars (name, description, speed, acceleration, handling, color, unlock_level, unlock_cost) values
('Speedster', 'Fast and nimble racing car', 9, 8, 7, '#FF0000', 1, 0),
('Thunder Beast', 'Powerful acceleration machine', 7, 9, 6, '#FFD700', 2, 500),
('Shadow Drift', 'Master of cornering and drifts', 6, 6, 9, '#1a1a1a', 3, 1000),
('Nitro Racer', 'Balanced performance all-rounder', 8, 8, 8, '#00FF00', 1, 0),
('Arctic Wind', 'Specialized for icy conditions', 7, 7, 8, '#00BFFF', 4, 1500),
('Inferno', 'Maximum speed monster', 10, 7, 5, '#FF4500', 5, 2000),
('Phantom', 'Stealth and agility combined', 8, 7, 9, '#4B0082', 4, 1500),
('Champion', 'Professional racing legend', 9, 9, 9, '#FFD700', 10, 5000)
on conflict (name) do nothing;

-- Insert track data
insert into public.tracks (name, description, difficulty, length_km, thumbnail_url, track_data) values
('City Circuit', 'Urban street racing through downtown', 1, 3.2, '/images/city-circuit.jpg', '{"type": "city", "turns": 8, "straightways": 4, "elevation_changes": 2}'::jsonb),
('Mountain Pass', 'Challenging mountain road with hairpins', 3, 5.8, '/images/mountain-pass.jpg', '{"type": "mountain", "turns": 15, "straightways": 3, "elevation_changes": 8}'::jsonb),
('Desert Dunes', 'Fast open desert track with dunes', 2, 4.5, '/images/desert-dunes.jpg', '{"type": "desert", "turns": 6, "straightways": 6, "elevation_changes": 4}'::jsonb),
('Night City', 'Neon-lit night time city circuit', 2, 3.5, '/images/night-city.jpg', '{"type": "city_night", "turns": 9, "straightways": 5, "elevation_changes": 1}'::jsonb),
('Rain Track', 'Wet conditions on circuit', 3, 4.2, '/images/rain-track.jpg', '{"type": "circuit", "turns": 10, "straightways": 4, "elevation_changes": 3, "weather": "rain"}'::jsonb)
on conflict (name) do nothing;
