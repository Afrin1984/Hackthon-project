
const API_BASE = "http://127.0.0.1:8000";

let latestTeamResults = null;
let participantNumber = 0;

// Utility: safely display text returned by the backend
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Convert comma-separated input into an array
function splitValues(value) {
    return value
        .split(",")
        .map(item => item.trim())
        .filter(item => item.length > 0);
}

// Add participant card
function addParticipant() {
    participantNumber++;

    const container = document.getElementById("participantList");

    const card = document.createElement("div");
    card.className = "participant-card";

    card.innerHTML = `
        <div class="participant-card-top">
            <span>Participant ${participantNumber}</span>
            <button type="button" class="remove-btn">Remove</button>
        </div>

        <div class="participant-fields">
            <input
                type="number"
                class="participant-id"
                placeholder="Participant ID"
                min="1"
                required
            >

            <input
                type="text"
                class="participant-name"
                placeholder="Participant Name"
                required
            >

            <input
                type="text"
                class="participant-skills"
                placeholder="Skills: Python, ML"
            >

            <input
                type="text"
                class="participant-interests"
                placeholder="Interests: AI, Web Development"
            >
        </div>
    `;

    card.querySelector(".remove-btn").addEventListener("click", () => {
        card.remove();
        updateParticipantCount();
    });

    container.appendChild(card);
    updateParticipantCount();
}

// Update participant counter
function updateParticipantCount() {
    const cards = document.querySelectorAll(".participant-card");
    document.getElementById("participantCount").textContent = cards.length;
}

// Get participant information
function collectParticipants() {
    const cards = document.querySelectorAll(".participant-card");

    return Array.from(cards).map(card => ({
        id: Number(card.querySelector(".participant-id").value),
        name: card.querySelector(".participant-name").value.trim(),
        skills: splitValues(
            card.querySelector(".participant-skills").value
        ),
        interests: splitValues(
            card.querySelector(".participant-interests").value
        )
    }));
}

// Display loading state
function setLoading(button, loadingText, originalText, loading) {
    button.disabled = loading;
    button.textContent = loading ? loadingText : originalText;
}

// Show errors
function showError(container, message) {
    container.innerHTML = `
        <div class="error-message">${escapeHTML(message)}</div>
    `;
}

// Check backend health
async function checkBackend() {
    const status = document.getElementById("backendStatus");
    const dot = document.querySelector(".status-dot");

    try {
        const response = await fetch(`${API_BASE}/health`);

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        status.textContent = "Backend Connected";
        dot.classList.remove("offline");

    } catch (error) {
        status.textContent = "Backend Disconnected";
        dot.classList.add("offline");
    }
}

// Generate teams
document.getElementById("teamForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const button = document.getElementById("generateBtn");
        const results = document.getElementById("teamResults");

        const participants = collectParticipants();

        const teamSize = Number(
            document.getElementById("teamSize").value
        );

        const requiredSkills = splitValues(
            document.getElementById("requiredSkills").value
        );

        if (participants.length === 0) {
            showError(results, "Please add at least one participant.");
            return;
        }

        if (!Number.isInteger(teamSize) || teamSize <= 0) {
            showError(results, "Please enter a valid team size.");
            return;
        }

        if (participants.some(p =>
            !Number.isInteger(p.id) || p.id <= 0 || !p.name
        )) {
            showError(results, "Every participant needs a valid ID and name.");
            return;
        }

        const ids = participants.map(p => p.id);

        if (new Set(ids).size !== ids.length) {
            showError(results, "Participant IDs must be unique.");
            return;
        }

        if (teamSize > participants.length) {
            showError(
                results,
                "Team size cannot exceed the number of participants."
            );
            return;
        }

        const payload = {
            participants: participants,
            team_size: teamSize,
            required_skills: requiredSkills
        };

        setLoading(
            button,
            "Generating Teams...",
            "Generate Balanced Teams →",
            true
        );

        results.innerHTML = `
            <p>⚡ Optimizing participant distribution...</p>
        `;

        try {

            const response = await fetch(
                `${API_BASE}/v1/teams/generate`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Team generation failed."
                );
            }

            latestTeamResults = data;

            displayTeams(data);

            document.getElementById("teamCount").textContent =
                data.teams.length;

            document.getElementById("skillCount").textContent =
                requiredSkills.length;

            // Clear previous Copilot answer after new teams are generated
            document.getElementById("copilotResults").innerHTML = `
                <p>New teams generated. Ask the Copilot to analyze them.</p>
            `;

        } catch (error) {

            showError(
                results,
                error.message + " Check that your backend is running."
            );

        } finally {

            setLoading(
                button,
                "Generating Teams...",
                "Generate Balanced Teams →",
                false
            );
        }
    }
);

// Display generated teams
function displayTeams(data) {

    const container = document.getElementById("teamResults");

    if (!data.teams || data.teams.length === 0) {
        container.innerHTML = `
            <p>No teams were generated.</p>
        `;
        return;
    }

    let html = `
        <p class="team-summary">
            Total Participants: ${data.total_participants}
            · Total Teams: ${data.teams.length}
        </p>

        <div class="team-grid">
    `;

    data.teams.forEach(team => {

        const members = team.members.map(member => `
            <li>
                <strong>${escapeHTML(member.name)}</strong>
                <br>
                ID: ${escapeHTML(member.id)}
                <br>
                Skills: ${escapeHTML(member.skills.join(", ") || "Not specified")}
            </li>
        `).join("");

        const skills = team.skill_coverage.length
            ? team.skill_coverage.map(skill => `
                <span class="skill-tag">${escapeHTML(skill)}</span>
            `).join("")
            : `<span class="skill-tag">No required skills covered</span>`;

        html += `
            <div class="team-card">

                <h3>Team ${escapeHTML(team.team_id)}</h3>

                <p class="team-summary">
                    ${team.members.length} Participants
                </p>

                <h4>Team Members</h4>
                <ul>${members}</ul>

                <h4 style="margin-top:15px;">Skill Coverage</h4>
                <div class="skill-tags">
                    ${skills}
                </div>

            </div>
        `;
    });

    html += `</div>`;

    container.innerHTML = html;

    document.getElementById("resultsSection").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Ask AI Copilot
document.getElementById("copilotForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const button = document.getElementById("copilotBtn");
        const results = document.getElementById("copilotResults");

        const question = document.getElementById(
            "copilotQuestion"
        ).value.trim();

        if (!latestTeamResults) {
            showError(
                results,
                "Please generate teams before asking the AI Copilot."
            );
            return;
        }

        if (question.length < 3) {
            showError(results, "Please enter a meaningful question.");
            return;
        }

        const payload = {
            question: question,
            team_results: latestTeamResults
        };

        setLoading(
            button,
            "Analyzing...",
            "Analyze with AI →",
            true
        );

        results.innerHTML = `
            <p>🤖 AI Copilot is analyzing your teams...</p>
        `;

        try {

            const response = await fetch(
                `${API_BASE}/v1/copilot/ask`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Copilot request failed."
                );
            }

            displayCopilotResponse(data);

        } catch (error) {

            showError(
                results,
                error.message + " Check your backend connection."
            );

        } finally {

            setLoading(
                button,
                "Analyzing...",
                "Analyze with AI →",
                false
            );
        }
    }
);

// Display AI response
function displayCopilotResponse(data) {

    const container = document.getElementById("copilotResults");

    const recommendations = (data.recommendations || [])
        .map(item => `<li>${escapeHTML(item)}</li>`)
        .join("");

    container.innerHTML = `
        <h3>AI Analysis</h3>

        <div class="copilot-answer">
            ${escapeHTML(data.answer)}
        </div>

        <h3>Recommendations</h3>

        <ul>
            ${recommendations || "<li>No recommendations provided.</li>"}
        </ul>

        <p class="confidence">
            Confidence: ${(Number(data.confidence) * 100).toFixed(0)}%
        </p>

        <p class="success-message">
            ${data.fallback_used
                ? "✓ Free local fallback used"
                : "✓ AI response generated"}
        </p>
    `;

    container.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

// Event listeners
document.getElementById("addParticipant")
    .addEventListener("click", addParticipant);

// Initialize application
addParticipant();
checkBackend();
