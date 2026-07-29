export function renderRating(matchId) {
  return `
    <div class="screen">
      <h1>Rate this trip</h1>
      <form id="ratingForm" class="form">
        <div class="stars">
          ${[1, 2, 3, 4, 5].map(() => `<button type="button" class="star">★</button>`).join("")}
        </div>
        <label>Comment (optional)<textarea id="comment"></textarea></label>
        <button type="submit">Submit Rating</button>
      </form>
      <div class="home-link">
       <a href="#dashboard"><button>← Back to Home</button></a>
     </div>
    </div>
  `;
}