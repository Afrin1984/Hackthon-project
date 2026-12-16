
from pydantic import BaseModel, Field


class Participant(BaseModel):
    id: int
    name: str
    skills: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)


class TeamRequest(BaseModel):
    participants: list[Participant]
    team_size: int = Field(gt=0)
    required_skills: list[str] = Field(default_factory=list)


class Team(BaseModel):
    team_id: int
    members: list[Participant]
    skill_coverage: list[str]


class TeamResponse(BaseModel):
    teams: list[Team]
    total_participants: int


class CopilotRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000)
    team_results: TeamResponse


class CopilotResponse(BaseModel):
    answer: str
    recommendations: list[str] = Field(default_factory=list)
    confidence: float = Field(ge=0, le=1)
    fallback_used: bool = False

