#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   RUE — Recursive Understanding Engine       ║"
echo "║   HackMarch 2.0 · BuilderThinking            ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "📦 Installing server dependencies..."
cd server && npm install --silent
cd ..

echo "📦 Installing client dependencies..."
cd client && npm install --silent
cd ..

echo ""
echo "🚀 Starting RUE server on http://localhost:3001"
echo "🌐 Starting RUE client on http://localhost:3000"
echo ""
echo "➡  Open http://localhost:3000 in your browser"
echo "➡  Paste your Groq API key (console.groq.com)"
echo ""

# Start server in background
cd server && node index.js &
SERVER_PID=$!

# Start React client
cd ../client && npm start

# Cleanup on exit
kill $SERVER_PID 2>/dev/null
