# Online Cloud Deployment Guide

This guide provides step-by-step instructions for deploying the **AI-Powered Smart College Surveillance System** to free public cloud platforms.

---

## 🌐 Option 1: Render.com (Recommended Free Cloud Host)
Render supports Python backends + OpenCV + static web hosting out of the box using our included `render.yaml`:

1. Push your repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Deploy Smart College Surveillance"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/smart-college-surveillance.git
   git push -u origin main
   ```
2. Log into [Render.com](https://render.com) and click **New +** ➔ **Blueprint**.
3. Connect your GitHub repository. Render will automatically detect `render.yaml` and provision your online web service with HTTPS!

---

## 🔥 Option 2: Firebase Hosting (Static Frontend)
Deploy the React dashboard to Firebase Hosting CDN:

1. Authenticate with Firebase:
   ```bash
   npx firebase-tools login
   ```
2. Initialize Firebase project:
   ```bash
   npx firebase-tools init hosting
   ```
3. Deploy to production:
   ```bash
   npx firebase-tools deploy --only hosting
   ```

---

## ⚡ Option 3: Vercel Cloud
Deploy to Vercel in 1 command:

```bash
npx vercel --prod
```

---

## ☁️ Option 4: Docker Container Cloud (Cloud Run / Railway / Fly.io)
Deploy containerized image using `docker-compose.yml` or `backend/Dockerfile`:

```bash
docker build -t college-surveillance ./backend
docker run -p 8000:8000 college-surveillance
```
