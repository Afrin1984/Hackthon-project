
from fastapi import FastAPI, HTTPException

from backend.app.models.schemas import TeamRequest
from backend.app.services.team_optimizer import generate_teams
from backend.app.services.copilot import ask_copilot
from backend.app.models.schemas import CopilotRequest
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="TeamForge AI",
    description="Hackathon Team Formation Optimizer",
    version="0.1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to TeamForge AI",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/v1/teams/generate")
def create_teams(request: TeamRequest):

    try:
        return generate_teams(request)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
@app.post("/v1/copilot/ask")
def copilot(request: CopilotRequest):

    try:
        return ask_copilot(request)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )