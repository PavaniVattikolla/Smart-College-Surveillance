"""
1-Click Production Server Launcher.
Builds frontend static assets and starts the unified production server on http://localhost:8000.
"""
import os
import subprocess
import sys
import uvicorn

def main():
    print("=" * 60)
    print(" AI-POWERED SMART COLLEGE SURVEILLANCE - PRODUCTION LAUNCHER")
    print("=" * 60)

    # 1. Ensure sample video exists
    sample_video = os.path.join(os.path.dirname(__file__), "sample_videos", "campus_entrance.mp4")
    if not os.path.exists(sample_video):
        print("Generating synthetic surveillance sample video...")
        subprocess.run([sys.executable, "scripts/generate_sample_video.py"], check=True)

    # 2. Ensure database seeded
    print("Initializing database and seeding default records...")
    subprocess.run([sys.executable, "scripts/seed_database.py"], check=True)

    # 3. Build production frontend assets
    print("Building production Vite React frontend...")
    frontend_dir = os.path.join(os.path.dirname(__file__), "frontend")
    subprocess.run(["npm", "run", "build"], cwd=frontend_dir, shell=True, check=True)

    print("\n[SUCCESS] Production Deployment Ready!")
    print("Starting Unified Server on http://localhost:8000 ...\n")

    # 4. Start Uvicorn production server
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=False)

if __name__ == "__main__":
    main()
