# PersonaAI Workspace 🚀

PersonaAI Workspace is a high-performance, real-time AI chatting interface that allows users to seamlessly interact with specialized, domain-specific AI personas. Powered by **FastAPI** on the backend and **React (Vite)** on the frontend, the application bypasses standard slow LLM responses by leveraging **Groq LPUs (Language Processing Units)** to stream text tokens asynchronously.

---

## ✨ Features

- **Context-Aware Prompt Routing:** Hidden system parameters automatically adjust based on active frontend navigation, swapping personalities instantly.
- **Real-Time Token Streaming:** Implements asynchronous `StreamingResponse` layout to push data character-by-character to the frontend with zero lag.
- **Modern UI/UX Design:** Built using Tailwind CSS, fluid Framer Motion animations, clean Lucide React vector icons, and a custom hidden-scrollbar dynamic viewing panel.
- **Robust Empty States:** Conversational fields feature guide vectors to assist users when message indexes are cleared.

---

## 🎭 The Personas

The application includes three highly stylized, custom-engineered AI personalities:

1. **CodeForge (💻):** An elite, slightly snarky senior frontend and architecture developer specializing in debugging, optimal state management, and modern styling.
2. **LinguaGuide (🌍):** A travel-focused language and situational culture coach built to help users practice real-world communication scenarios.
3. **PeakPulse (🔥):** A strict, data-driven nutritional strategist and biometric tracking advisor focused heavily on macronutrient breakdowns and performance.

---

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Lucide React
- **Backend:** Python, FastAPI, Uvicorn, AsyncIO
- **Inference Engine:** Groq Cloud API (`llama-3.1-8b-instant`)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Python (3.10+)
- A Free Groq API Key

### 1. Backend Setup

Navigate into the backend directory, configure your environment, and spin up the server:

```bash
cd backend
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Set your Groq API Key
# On Windows (CMD): set GROQ_API_KEY=your_api_key_here
# On macOS/Linux: export GROQ_API_KEY=your_api_key_here

uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```
