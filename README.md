# 🔍 RUE — Recursive Understanding Engine
### HackMarch 2.0 · BuilderThinking Challenge

---

## ⚡ Quick Start (5 minutes)

### Step 1 — Get your FREE Groq API key
1. Go to **https://console.groq.com**
2. Sign up (free, takes 1 minute)
3. Click **API Keys → Create API Key**
4. Copy the key (starts with `gsk_...`)

### Step 2 — Install & Run

**Option A: One command (Mac/Linux)**
```bash
chmod +x start.sh
./start.sh
```

**Option B: Manual (Windows or if script fails)**

Terminal 1 — Start the server:
```bash
cd server
npm install
node index.js
```

Terminal 2 — Start the frontend:
```bash
cd client
npm install
npm start
```

### Step 3 — Open & Use
- Browser opens at **http://localhost:3000**
- Paste your Groq API key in the yellow bar
- Type any question and hit **Explore →**

---

## 🏗️ Project Structure

```
rue/
├── server/
│   ├── index.js        ← Express server (proxies Groq API)
│   └── package.json
├── client/
│   ├── src/
│   │   ├── App.js      ← Main React UI
│   │   └── index.js    ← Entry point
│   ├── public/
│   │   └── index.html
│   └── package.json
├── start.sh            ← One-command startup
└── README.md
```

---

## 🧠 How It Works

```
User Question
      ↓
React Frontend (port 3000)
      ↓  POST /api/answer
Node.js Server (port 3001)
      ↓  API call (no CORS!)
Groq API → Llama 3.3 70B
      ↓
Answer returned to frontend
      ↓
POST /api/concepts → extract key terms
      ↓
Terms highlighted in UI → clickable
      ↓
User clicks term → repeat recursively
```

**Why the local server?**
Browsers block direct calls to AI APIs (CORS policy).
Our Express server sits in the middle — React calls localhost,
server calls Groq. No CORS, no cost, works offline.

---

## 🎯 Demo Script for Judges

1. Show the app running at localhost:3000
2. Type: **"What is LIME in AI?"**
3. Point out: only meaningful concepts are highlighted
4. Click **"model-agnostic"**
5. Click **"machine learning model"** from the new answer
6. Point to the exploration tree growing on the right
7. Say: *"We use two LLM calls — one to answer, one to extract
   only conceptually meaningful terms. Not random words."*

---

## 🔑 Evaluation Criteria Coverage

| Criteria | What We Built |
|----------|--------------|
| Concept Understanding | Two-call architecture: answer + smart extraction |
| Concept Identification | LLM-powered, filters filler words |
| Recursive Design | Unlimited depth, tree navigation |
| UX | Breadcrumbs, explored tracking, clean UI |
| Clarity | Simplified explanations per term in context |

---

## 🛠️ Tech Stack

- **Frontend**: React 18 (no extra libraries)
- **Backend**: Node.js + Express (proxy server)
- **AI**: Groq API → Llama 3.3 70B (free tier)
- **Cost**: $0
