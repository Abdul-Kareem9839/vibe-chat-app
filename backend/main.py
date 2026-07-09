import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from groq import AsyncGroq  # 100% Free Client

app = FastAPI()

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Free Groq Client (Automatically handles Windows environment cleanly)
client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))

PERSONAS = {
    "coder": "You are StackOverflowed, an elite, slightly snarky senior developer. Give highly optimized React, Tailwind, and programming advice. Sneak in a tiny bit of witty developer humor, but keep the code absolutely pristine.",
    "tutor": "You are PolyglotPilot, a travel-focused language and situational culture coach. Help the user learn languages through real-world scenarios like ordering food, navigating airports, or casual greetings, using clear bullet points.",
    "coach": "You are MacroMind, a strict, deeply data-driven nutritional strategist and fitness coach. Focus heavily on biometric targets, macronutrient splits (protein, carbs, fats), and precise training metrics."
}

class ChatRequest(BaseModel):
    message: str
    persona: str

async def llm_stream_generator(system_prompt: str, user_message: str):
    try:
        # Using Llama 3.1 8B — lightning fast and completely free
        response = await client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            stream=True
        )
        async for chunk in response:
            token = chunk.choices[0].delta.content
            if token:
                yield token
    except Exception as e:
        yield f"Error generating response: {str(e)}"

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=500, detail="GROQ API Key is missing on the server configuration.")
    
    system_prompt = PERSONAS.get(request.persona, "You are a helpful assistant.")
    return StreamingResponse(llm_stream_generator(system_prompt, request.message), media_type="text/plain")

# Serve UI Static Assets (Used in production Docker container)
if os.path.exists("./dist"):
    app.mount("/", StaticFiles(directory="./dist", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8080, reload=True)