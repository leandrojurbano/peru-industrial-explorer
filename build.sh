#!/usr/bin/env bash
# Render build script: builds React frontend + installs Python backend deps
set -o errexit

# Build React frontend
cd app
npm install
npm run build
cd ..

# Install Python backend dependencies
cd backend
pip install -r requirements.txt
cd ..

echo "Build complete! Frontend at app/dist/, backend ready."
