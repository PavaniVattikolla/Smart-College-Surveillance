"""
App Configuration Settings.
"""
import os

SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-jwt-key-change-in-production-surveillance-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 Hours

PROJECT_NAME = "AI-Powered Smart College Surveillance API"
VERSION = "1.0.0"
