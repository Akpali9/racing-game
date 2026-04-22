# Speed Racing - 3D Racing Game

A full-featured 3D racing game built with Next.js, React Three Fiber, and Supabase. Choose your car, select a track, and compete against AI opponents or other players in multiplayer races.

## Features

### Core Gameplay
- **3D Third-Person Racing**: Experience arcade-style racing with realistic 3D visuals using React Three Fiber
- **Car Selection**: Choose from 8 unique cars, each with different speed, acceleration, and handling stats
- **Multiple Tracks**: Race on 5 challenging tracks with varying difficulty levels
- **AI Opponents**: Face off against intelligent AI drivers that adapt to your racing style
- **Arcade Physics**: Simplified physics for fun, accessible gameplay focused on enjoyment over realism

### Game Modes
- **Single Player Racing**: Challenge AI opponents on any track
- **Multiplayer Racing**: Create or join multiplayer races with up to 4 players
- **Progression System**: Earn XP and credits to unlock new cars and levels

### Player Progression
- **Level System**: Advance through levels by earning experience points
- **Garage Management**: Buy and customize your car collection
- **Statistics Tracking**: View detailed race history, win rates, and performance metrics
- **Player Profiles**: Showcase your achievements and favorite cars

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Supabase account for database and authentication

### Setup

1. **Clone the project** (or download the code)

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables:**
   The following variables should be configured in your Vercel project settings:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Initialize the database:**
   - Sign up for an account or log in
   - Visit `/api/db/init` to initialize the database schema
   - The system will automatically create all necessary tables and seed initial data

5. **Run the development server:**
   ```bash
   pnpm dev
   ```

6. **Open your browser:**
   Navigate to `http://localhost:3000` and start racing!

## Game Controls

### During Racing
- **W / Arrow Up**: Accelerate
- **S / Arrow Down**: Brake
- **A / Arrow Left**: Turn left
- **D / Arrow Right**: Turn right

### Finish Race
- Click "Finish Race" button when you want to end the race

## Game Flow

1. **Home Page**: View your player profile, level, wins, and available actions
2. **Car Selection**: Choose your racing car with its unique attributes
3. **Track Selection**: Pick a track and difficulty level
4. **Racing Scene**: 3D third-person view with speedometer, timer, and position display
5. **Results**: See your final position, time, XP earned, and credits won
6. **Garage**: Manage your cars, buy new ones, and set favorites
7. **Profile**: View detailed statistics and race history

## Car Stats Explained

- **Speed**: Maximum velocity your car can achieve
- **Acceleration**: How quickly the car reaches top speed
- **Handling**: How responsive the car is to steering input

## Unlocking Cars

Each car requires:
- **Minimum Level**: You must reach the specified level to unlock
- **Credits Cost**: You must have enough credits to purchase

Earn credits by racing and winning races. Higher positions earn more rewards!

## Database Schema

### Core Tables
- `profiles`: Player account information and statistics
- `cars`: Car definitions with their attributes
- `player_cars`: Cars owned by each player
- `tracks`: Racing track definitions
- `races`: Single-player race records
- `multiplayer_races`: Multiplayer race sessions
- `race_participants`: Multiplayer race participants
- `achievements`: Player achievements and unlocks

## Architecture

### Technology Stack
- **Frontend**: Next.js 16, React, TypeScript
- **3D Graphics**: Three.js via React Three Fiber
- **Physics**: Rapier physics engine via React Three Rapier
- **State Management**: Zustand
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS with shadcn/ui components

### Key Components
- `RacingScene`: Main 3D racing view with player controls and AI opponents
- `HomePage`: Main menu and player stats
- `CarSelectionPage`: Choose your racing car
- `TrackSelectionPage`: Select track and difficulty
- `RaceResultsPage`: Display race outcomes and rewards
- `ProfilePage`: Player statistics and race history
- `GaragePage`: Car management and purchasing
- `MultiplayerLobbyPage`: Create or join multiplayer races

## Future Enhancements

Possible features to add:
- Real-time multiplayer synchronization with WebSockets
- Leaderboards and rankings
- Seasonal events and challenges
- Car customization and tuning
- Different weather conditions affecting racing
- Power-ups during races
- Track editor for custom races
- Mobile app version

## Troubleshooting

### Database Not Initializing
1. Ensure all Supabase environment variables are set correctly
2. Check that your Supabase project is active
3. Try visiting `/api/db/init` directly in your browser

### Login Issues
1. Make sure to confirm your email address after signing up
2. Check that cookies are enabled in your browser
3. Clear browser cache and try again

### Game Not Loading
1. Check the browser console for errors
2. Ensure WebGL is supported in your browser
3. Try disabling browser extensions that might interfere

## Development

### Project Structure
```
/app
  /api
    /db - Database initialization
    /auth - Authentication routes
  /auth - Authentication pages
  page.tsx - Main app router

/components
  /pages - Game pages
  /racing - Racing scene components
  /ui - shadcn UI components

/lib
  /supabase - Supabase client setup
  /store - Zustand game state

/scripts - Database migration scripts
```

### Building for Production
```bash
pnpm build
pnpm start
```

## License

This project is built on v0.app platform and uses open-source libraries.

## Support

For issues or questions, refer to:
- Next.js Documentation: https://nextjs.org
- React Three Fiber: https://docs.pmnd.rs/react-three-fiber
- Supabase Documentation: https://supabase.com/docs
- Tailwind CSS: https://tailwindcss.com/docs

Enjoy racing!
