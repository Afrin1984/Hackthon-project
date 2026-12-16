
from collections import Counter

from backend.app.models.schemas import (
    CopilotRequest,
    CopilotResponse
)


def ask_copilot(request: CopilotRequest) -> CopilotResponse:

    team_results = request.team_results
    teams = team_results.teams

    total_participants = team_results.total_participants

    if not teams:
        return CopilotResponse(
            answer="No teams are available for analysis. Generate teams first.",
            recommendations=[
                "Add participants.",
                "Generate teams using the team generation endpoint."
            ],
            confidence=0.3,
            fallback_used=True
        )

    # Calculate team sizes
    team_sizes = [len(team.members) for team in teams]

    # Collect team skill coverage
    all_coverage = []

    team_details = []

    for team in teams:

        coverage = team.skill_coverage

        all_coverage.extend(coverage)

        # Collect participant skills
        participant_skills = set()

        for member in team.members:
            participant_skills.update(
                skill.strip().lower()
                for skill in member.skills
            )

        team_details.append(
            f"Team {team.team_id}: "
            f"{len(team.members)} members, "
            f"{len(participant_skills)} distinct participant skills, "
            f"required skill coverage: "
            f"{', '.join(coverage) if coverage else 'No recorded coverage'}."
        )

    # Count how frequently each covered skill appears
    skill_frequency = Counter(
        skill.lower() for skill in all_coverage
    )

    # Generate recommendations
    recommendations = []

    # Check team size balance
    if max(team_sizes) - min(team_sizes) > 1:
        recommendations.append(
            "Team sizes are uneven. Consider redistributing "
            "participants to balance team sizes."
        )
    else:
        recommendations.append(
            "Team sizes are reasonably balanced."
        )

    # Check skill coverage
    teams_without_coverage = [
        team.team_id
        for team in teams
        if not team.skill_coverage
    ]

    if teams_without_coverage:
        recommendations.append(
            "Teams "
            + ", ".join(map(str, teams_without_coverage))
            + " have no recorded required-skill coverage. "
            "Review their skill distribution."
        )
    else:
        recommendations.append(
            "Every team has at least one recorded required skill."
        )

    # Identify skills appearing in multiple teams
    repeated_skills = [
        skill
        for skill, count in skill_frequency.items()
        if count > 1
    ]

    if repeated_skills:
        recommendations.append(
            "The following covered skills appear in multiple teams: "
            + ", ".join(sorted(repeated_skills))
            + ". Review whether this distribution meets your goals."
        )

    # Build team analysis
    analysis = "\n".join(team_details)

    answer = (
        "LOCAL TEAMFORGE COPILOT ANALYSIS\n\n"
        f"Organizer question: {request.question}\n\n"
        f"Total participants: {total_participants}\n"
        f"Total teams generated: {len(teams)}\n\n"
        f"TEAM BREAKDOWN:\n{analysis}\n\n"
        "SKILL ANALYSIS:\n"
        f"Total distinct recorded covered skills: "
        f"{len(skill_frequency)}\n\n"
        "This analysis uses the supplied team data. "
        "The required skill list is not available in the "
        "Copilot request, so unrecorded skill coverage "
        "cannot be identified reliably."
    )

    return CopilotResponse(
        answer=answer,
        recommendations=recommendations,
        confidence=0.75,
        fallback_used=True
    )
