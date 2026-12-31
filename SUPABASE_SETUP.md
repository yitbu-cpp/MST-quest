# Supabase setup

MST Quest uses Supabase anonymous authentication so players do not need email addresses or passwords. Each browser gets an anonymous auth identity; the player chooses a public username that is globally unique.

## 1. Create a Supabase project

Create a project at https://supabase.com/dashboard.

## 2. Enable anonymous sign-ins

In your Supabase project, open **Authentication → Sign In / Providers** and enable **Anonymous Sign-Ins**.

## 3. Create the players table

Open **SQL Editor** and run the SQL in `supabase/migrations/0001_players.sql`.

The database enforces unique usernames case-insensitively and allows public reading of player names for a future leaderboard. Players can only create a profile for their own anonymous auth identity.

## 4. Add environment variables

Copy `.env.example` to `.env.local`. In Supabase, open **Project Settings → API** and copy the Project URL and publishable (or anon) key into the two variables.

Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or browser code.

## Important identity limitation

This is username-only and has no recovery credential. Supabase anonymous identities are tied to the browser/device session. Clearing browser data or changing devices can lose access to that player identity. A username is public and must not be treated as a password. If cross-device recovery is needed later, add a recovery method without necessarily requiring email.

## Local development

After adding the environment variables, restart the dev server:

```bash
npm install
npm run dev
```
