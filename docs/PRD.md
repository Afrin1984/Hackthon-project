# TeamForge AI — Project Proposal

## 1. Project Title

**TeamForge AI: An LLM-Powered Hackathon Team Formation and Optimization Platform**

## 2. Domain

Artificial Intelligence, Large Language Models, Natural Language Processing, Algorithmic Optimization and Full-Stack Software Engineering.

## 3. Problem Statement

Hackathon organizers often form teams manually based on participants' skills, experience, interests and project preferences. This process is time-consuming and can result in unbalanced teams, missing skill sets and poor compatibility between participants.

TeamForge AI aims to automate this process through an intelligent team formation system. It combines LLM-based participant profile understanding with deterministic optimization algorithms to generate balanced and explainable hackathon teams.

## 4. Project Objectives

1. Collect participant information, including skills, interests, experience and preferred roles.
2. Use an LLM to extract structured information from natural-language participant descriptions.
3. Calculate skill complementarity and participant compatibility.
4. Generate balanced teams using an optimization algorithm.
5. Explain team assignments using AI-generated explanations grounded in actual assignment data.
6. Provide an organizer dashboard for reviewing and modifying teams.
7. Introduce an AI Organizer Copilot for querying participant and team information.

## 5. Target Users

- Hackathon organizers.
- University event coordinators.
- Student innovation clubs.
- Participants registering for hackathons.

## 6. Project Scope

### Included in the MVP

- Participant registration.
- Structured participant profiles.
- LLM-based skill extraction.
- Participant profile validation.
- Deterministic team formation.
- Skill coverage and team balance scoring.
- AI-generated team explanations.
- Organizer dashboard.
- Basic evaluation and reporting.

### Planned advanced features

- AI Organizer Copilot.
- Semantic matching using embeddings.
- Read-only backend tool calling.
- What-if team reassignment simulations.
- Multiple optimization strategies.

### Out of scope initially

- Automatic participant communication.
- Payments and ticket management.
- Social networking features.
- Autonomous team reassignment without organizer approval.
- Complex multi-agent orchestration.

## 7. Primary Workflow

1. Organizer creates a hackathon event.
2. Participants register and submit their profiles.
3. The LLM extracts skills and interests from descriptions.
4. Participants review and confirm their extracted profiles.
5. The optimization engine calculates compatibility and team balance.
6. The system generates team assignments.
7. The LLM explains why each team was formed.
8. The organizer reviews and approves the recommendations.

## 8. Assumptions

- Participants provide accurate information.
- Participants consent to processing their submitted profiles.
- Each event has a defined team-size range.
- The organizer defines the required skills and constraints.
- The LLM can return structured output, but its results must be validated.
- The optimizer uses verified structured participant profiles.

## 9. Constraints

- Limited LLM API budget.
- Model latency and availability.
- Incomplete or inaccurate participant profiles.
- Optimization complexity as participant numbers grow.
- Privacy and protection of participant information.
- The system must remain usable if the LLM is unavailable.

## 10. Measurable Success Criteria

Initial targets, to be verified through testing:

1. **Assignment validity:** 100% of generated teams satisfy hard constraints, including team-size limits and unique participant assignments.
2. **Skill coverage:** At least 85% of generated teams satisfy their configured minimum skill-role coverage requirements.
3. **LLM extraction quality:** At least 0.85 macro F1 score for skill extraction against a manually labelled evaluation dataset.

## 11. MVP Boundary

The MVP focuses on the complete workflow from participant registration to team generation and organizer approval.

The LLM will handle profile extraction and grounded explanations. The optimization engine will make the final assignments.

The AI Organizer Copilot will be developed as an advanced feature after the MVP is stable.

## 12. Expected Outcome

A deployed web application that enables hackathon organizers to generate balanced teams, understand the reasoning behind recommendations and manage team formation with less manual effort.