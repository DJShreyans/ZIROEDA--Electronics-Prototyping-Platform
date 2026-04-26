<<<<<<< HEAD
# ZiroEDA - AI-Powered Circuit Design Platform

A modern web-based circuit design and simulation platform powered by AI.

## 📁 Project Structure (Monorepo)

```
ziroeda_ide-1/
├── packages/
│   ├── frontend/         # React + Vite (deployed on Vercel)
│   │   ├── src/
│   │   │   ├── components/   # UI components
│   │   │   ├── hooks/        # React hooks
│   │   │   ├── simulator/    # Circuit simulation
│   │   │   └── utils/        # Utility functions
│   │   ├── public/
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   ├── backend/          # Express server (deployed on Google Cloud Run)
│   │   ├── src/
│   │   │   ├── api/          # API endpoints
│   │   │   ├── services/     # Business logic (Gemini, Supabase, etc.)
│   │   │   ├── config/       # Configuration
│   │   │   └── server.ts     # Entry point
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── shared/           # Shared types and schemas
│       ├── src/
│       │   ├── types.ts      # Shared TypeScript types
│       │   └── index.ts      # Exports
│       └── package.json
│
├── docs/                 # Documentation
├── .env.local            # Environment variables (not committed)
├── pnpm-workspace.yaml   # PNPM workspace config
├── package.json          # Root workspace scripts
└── tsconfig.json         # Root TypeScript config
```

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm (`npm install -g pnpm`)

### Installation

```bash
# Install all dependencies
pnpm install
```

### Development

```bash
# Run frontend only (http://localhost:3000)
pnpm dev

# Run backend only (http://localhost:8080)
pnpm dev:backend

# Run both frontend and backend
pnpm dev:all
```

### Build

```bash
# Build frontend for production
pnpm build

# Build backend for production
pnpm build:backend

# Build everything
pnpm build:all
```

## 🌐 Deployment

### Frontend → Vercel
The frontend is deployed automatically to Vercel. Configure the build settings:
- **Root Directory**: `packages/frontend`
- **Build Command**: `pnpm build`
- **Output Directory**: `dist`

### Backend → Google Cloud Run
The backend is containerized and deployed to Google Cloud Run.

```bash
# Build and push Docker image
cd packages/backend
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/ziroeda-backend

# Deploy to Cloud Run
gcloud run deploy ziroeda-backend \
  --image gcr.io/YOUR_PROJECT_ID/ziroeda-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```env
# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_key

# Firebase
FIREBASE_API_KEY=your_firebase_key

# Backend URL (for frontend to call)
VITE_BACKEND_URL=http://localhost:8080
```

## 📦 Packages

| Package | Description | Deploy To |
|---------|-------------|-----------|
| `@ziroeda/frontend` | React UI with circuit simulation | Vercel |
| `@ziroeda/backend` | Express API with Gemini integration | Google Cloud Run |
| `@ziroeda/shared` | Shared TypeScript types | npm (internal) |

## 🎓 Supported by Google for Startups

ZiroEDA is proudly supported by the **Google for Startups** program! ☁️

---
Made with ❤️ by the ZiroEDA Team
=======
# ZIROEDA--Electronics-Prototyping-Platform
AI-powered PCB design tool that converts user requirements into complete circuit schematics and layouts. Integrates automation, optimization, and intelligent routing to simplify electronics design, reduce development time, and enhance prototyping efficiency using modern EDA principles.
>>>>>>> 9430435d1c03af0e2b4ef187fe67c1193bea2c68
