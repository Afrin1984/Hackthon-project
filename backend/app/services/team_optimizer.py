
from math import ceil

from backend.app.models.schemas import (
    Team,
    TeamRequest,
    TeamResponse
)


def generate_teams(request: TeamRequest):

    participants = request.participants
    team_size = request.team_size

    if not participants:
        raise ValueError("No participants provided")

    ids = [p.id for p in participants]

    if len(ids) != len(set(ids)):
        raise ValueError("Participant IDs must be unique")

    required = {
        skill.strip().lower()
        for skill in request.required_skills
    }

    # Count skill frequency
    frequency = {}

    for participant in participants:
        skills = {
            s.strip().lower() for s in participant.skills
        }

        for skill in skills & required:
            frequency[skill] = frequency.get(skill, 0) + 1

    # Prioritize rare skills
    def priority(participant):

        skills = {
            s.strip().lower() for s in participant.skills
        } & required

        rarity = sum(
            1 / frequency[s] for s in skills
        )

        return (-rarity, participant.id)

    participants = sorted(participants, key=priority)

    number_of_teams = ceil(len(participants) / team_size)

    teams = [[] for _ in range(number_of_teams)]
    team_skills = [set() for _ in range(number_of_teams)]

    # Assign participants
    for participant in participants:

        skills = {
            s.strip().lower() for s in participant.skills
        }

        best_team = None
        best_score = float("-inf")

        for i in range(number_of_teams):

            if len(teams[i]) >= team_size:
                continue

            new_skills = (skills & required) - team_skills[i]

            score = len(new_skills) * 100 - len(teams[i]) * 10

            if score > best_score:
                best_score = score
                best_team = i

        teams[best_team].append(participant)
        team_skills[best_team].update(skills)

    # Construct response
    result = []

    for i, members in enumerate(teams):

        result.append(
            Team(
                team_id=i + 1,
                members=members,
                skill_coverage=sorted(team_skills[i] & required)
            )
        )

    return TeamResponse(
        teams=result,
        total_participants=len(participants)
    )
