# SDF — Student Dorm Finder

A fresh dormitory discovery platform for students and parents looking for accommodation around Mahasarakham University (Kham Riang area).

## Stack
- Next.js 15 + React 19 + TypeScript
- Supabase Postgres, Auth and Row Level Security
- Vercel Git deployments
- OpenStreetMap embed for the campus-area map

## Features
- Search by name/location and monthly budget
- Filter by AC, Wi-Fi, parking, water heater, CCTV and furniture
- Sort by price and distance
- Compare up to three dormitories
- Map overview around Mahasarakham University
- Email/password sign-up and sign-in
- Owner listing submission with pending moderation
- Reviews and favourites database foundation

## Local development
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable key.
4. Install dependencies with `npm install`.
5. Run `npm run dev`.

## Supabase
The database migration is stored in the Supabase project migration history. Tables:
- `profiles`
- `dormitories`
- `reviews`
- `favorites`

Row Level Security is enabled on all application tables. Public users can read published listings and reviews. Owners can manage only their own listings; users can manage their own profiles, reviews and favourites.

## Demo content
The four sample dormitory cards shown when the database has no published listings are illustrative UI data only. They are not verified real accommodation listings. New listings submitted by owners enter `pending` status and require moderation before publication.

## Deploy
Connect the GitHub repository to Vercel. Configure:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Every push to `main` will trigger a deployment. Never expose a Supabase secret/service-role key in browser environment variables.
