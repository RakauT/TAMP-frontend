// FR‑08: tracking.js displays a progress bar with four stages (Pending → Picked Up → In Transit → Delivered). 
// The user can click “Advance” to move through stages. Mock coordinates are shown


const STAGES = ["Pending", "Picked Up", "In Transit", "Delivered"];

export function renderTracking(state, matchId) {
  const homeLink = `
    <div class="home-link">
      <a href="#dashboard"><button>← Back to Home</button></a>
      <button id="logoutBtn">Logout</button>
    </div>
  `;

  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return `<div class="screen"><p>Match not found.</p>${homeLink}</div>`;

  const stageIndex = window.trackingStage ?? 0;

  return `
    <div class="screen">
      <h1>Trip Tracking</h1>
      <div class="progress-bar">
        ${STAGES.map((s, i) => `<div class="stage ${i <= stageIndex ? "stage-active" : ""}">${s}</div>`).join("")}
      </div>
      <p>Mock coordinates: lat -26.2041, lng 28.0473 (simulated, not live GPS)</p>
      ${stageIndex < STAGES.length - 1
        ? `<button id="advanceStage">Advance to "${STAGES[stageIndex + 1]}"</button>`
        : `<a href="#rating/${matchId}"><button>Trip Complete — Leave a Rating</button></a>`
      }
      ${homeLink}
    </div>
  `;
}