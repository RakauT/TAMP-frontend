//FR‑09: When tracking reaches the final stage, a “Trip Complete — Leave a Rating” button links to rating.js,
//  which provides a 5‑star clickable rating and an optional comment. addRating() stores the rating in state.ratings and
//  logs the action.

export function renderRating(state, matchId) {
  const homeLink = `
    <div class="home-link">
      <a href="#dashboard"><button>← Back to Home</button></a>
      <button id="logoutBtn">Logout</button>
    </div>
  `;

  const match = state.matches.find((m) => m.id === matchId);
  const load = state.loads.find((l) => l.id === match?.loadId);
  const truck = state.trucks.find((t) => t.id === match?.truckId);

  // Whichever role you're logged in as, you rate the OTHER party in this match
  const reviewedId = state.currentUser.role === "freight_owner" ? truck?.transporterId : load?.ownerId;
  const reviewedName = state.users.find((u) => u.id === reviewedId)?.name ?? "the other party";

  return `
    <div class="screen">
      <h1>Rate ${reviewedName}</h1>
      <form id="ratingForm" class="form">
        <div class="stars">
          ${[1, 2, 3, 4, 5].map(() => `<button type="button" class="star">★</button>`).join("")}
        </div>
        <label>Comment (optional)<textarea id="comment"></textarea></label>
        <button type="submit">Submit Rating</button>
      </form>
      ${homeLink}
    </div>
  `;
}