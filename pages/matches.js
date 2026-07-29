//FR‑05: Rule‑based matching (compatibility, location, availability) 
//utils.js implements evaluateMatch() with explicit checks for capacity, cargo type, location match (case‑insensitive), and time‑window overlap. It generates a score and a list of reasons.

export function renderMatches(state) {
  
  const homeLink = `
    <div class="home-link">
      <a href="#dashboard"><button>← Back to Home</button></a>
      <button id="logoutBtn">Logout</button>
    </div>
  `;

  if (state.matches.length === 0) {
    return `
      <div class="screen">
        <h1>Matches</h1>
        <p class="empty-state">No matches yet — post a load and a truck to see suggestions here.</p>
        ${homeLink}
      </div>
    `;
  }

  const cards = state.matches.map((m) => {
    const load = state.loads.find((l) => l.id === m.loadId);
    const truck = state.trucks.find((t) => t.id === m.truckId);
    return `
      <div class="match-card">
        <p><strong>${load?.origin} → ${load?.destination}</strong> matched with truck ${truck?.id} (${truck?.location})</p>
        <p>Score: ${m.score}/4</p>
        <ul>${m.reasons.map((r) => `<li>${r}</li>`).join("")}</ul>
        <p>Status: <span class="badge badge-${m.status}">${m.status}</span></p>
        ${m.status === "pending"
          ? `<button data-accept="${m.id}">Accept</button> <button data-reject="${m.id}">Reject</button>`
          : m.status === "accepted"
            ? `<a href="#receipt/${m.id}"><button>View Receipt</button></a>`
            : ""
        }
      </div>
    `;
  }).join("");

  return `<div class="screen"><h1>Matches</h1>${cards}${homeLink}</div>`;
}