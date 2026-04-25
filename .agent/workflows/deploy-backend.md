---
description: Deploy ZiroEDA backend to Google Cloud Run
---

# Deploy Backend to Google Cloud Run

This workflow deploys the ZiroEDA backend API to Google Cloud Run.

## Prerequisites

1. Google Cloud CLI installed (`gcloud --version`)
2. Authenticated with Google Cloud (`gcloud auth login`)
3. A Google Cloud project created

## One-Time Setup

// turbo-all
```bash
# 1. Login to Google Cloud (opens browser)
gcloud auth login

# 2. Set your project ID (replace with your actual project ID)
gcloud config set project YOUR_PROJECT_ID

# 3. Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable artifactregistry.googleapis.com

# 4. Create Artifact Registry repository for Docker images
gcloud artifacts repositories create ziroeda-backend --repository-format=docker --location=us-central1
```

## Deploy Commands

### Option A: Quick Deploy (Cloud Build)
// turbo
```bash
# Deploy directly to Cloud Run (builds in the cloud)
gcloud run deploy ziroeda-backend \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --set-env-vars "NODE_ENV=production"
```

### Option B: Manual Docker Build + Deploy
```bash
# 1. Build the Docker image locally
docker build -t ziroeda-backend .

# 2. Tag for Artifact Registry
docker tag ziroeda-backend us-central1-docker.pkg.dev/YOUR_PROJECT_ID/ziroeda-backend/api:latest

# 3. Push to Artifact Registry
docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/ziroeda-backend/api:latest

# 4. Deploy to Cloud Run
gcloud run deploy ziroeda-backend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/ziroeda-backend/api:latest \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

## Set Environment Variables

After deployment, set your secrets:
```bash
# Set Gemini API key
gcloud run services update ziroeda-backend \
  --region us-central1 \
  --set-env-vars "GEMINI_API_KEY=your_key_here"

# Set Supabase keys
gcloud run services update ziroeda-backend \
  --region us-central1 \
  --set-env-vars "SUPABASE_URL=your_url,SUPABASE_ANON_KEY=your_key"
```

## Verify Deployment

```bash
# Check service status
gcloud run services describe ziroeda-backend --region us-central1

# Get the service URL
gcloud run services describe ziroeda-backend --region us-central1 --format="value(status.url)"
```

## Update Frontend API URL

After deployment, update your frontend to call the Cloud Run URL:
1. Add `VITE_BACKEND_URL=https://your-cloud-run-url.run.app` to `.env.local`
2. Update `geminiService.ts` to use this URL for API calls

## Costs

With Google for Startups credits:
- Cloud Run: Pay per request (first 2 million free/month)
- Cloud Build: 120 build-minutes free/day
- Artifact Registry: 500MB free/month
