# Sonder

A family personal development app for ages 5–16.

## Structure

```
sonder/
├── apps/mobile/          Expo React Native (iOS + Android + Web)
├── services/api/         Node.js + Express backend
└── packages/shared/      Shared TypeScript types
```

## Prerequisites

- Node.js 18+
- Yarn 1.22+  →  `npm install -g yarn`
- Expo CLI  →  `npm install -g expo-cli`

## 1. Install dependencies

```bash
yarn install
```

## 2. Set up Railway database

1. Go to https://railway.app → New Project → Add PostgreSQL
2. Click the database → Connect tab → copy DATABASE_URL

## 3. Configure the API

```bash
cd services/api
cp .env.example .env
# Open .env and fill in DATABASE_URL, JWT_SECRET, REFRESH_TOKEN_SECRET at minimum
# Generate secrets: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 4. Run database migration

```bash
yarn db:migrate
# Expected output:
# Database connected
# Schema migration complete
# Worlds seed complete
```

## 5. Start the API

```bash
yarn api
# Expected: Sonder API running on port 3000 [development]
# Test: curl http://localhost:3000/health
```

## 6. Configure the mobile app

```bash
cd apps/mobile
cp .env.example .env
# iOS simulator: EXPO_PUBLIC_API_URL=http://localhost:3000
# Android emulator: EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

## 7. Start the mobile app

```bash
yarn mobile
# Press i for iOS simulator, a for Android emulator
```

## What you'll see

The Sonder splash screen → 5-step onboarding → Home screen with family profiles and today's lesson.

Wonder, Beneath, Book, and More screens are stubs — built in the next development session.

## Common issues

| Problem | Fix |
|---------|-----|
| `DATABASE_URL is required` | Check .env exists with correct value |
| `Cannot connect to database` | Check Railway DB is running |
| `Module not found` | Run `yarn install` from repo root |
| Android can't reach API | Use `http://10.0.2.2:3000` not localhost |

## Pushing to GitHub

```bash
git init
git remote add origin https://github.com/YOUR_USERNAME/Sonder.git
git add .
git commit -m "feat: initial Sonder scaffold"
git push -u origin main
```
