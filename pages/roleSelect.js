/* export function renderRoleSelect() {
  return `
    <div class="screen">
      <h1>🚛 TAMP </h1>
      <hr/>
      <p class="app-subtitle">Truck Asset Matchmaking Platform</p>
      </div>

      <div class="hero">
        <p class="hero-text">
          Empty trucks cost everyone money. TAMP connects
          <strong>Freight Owners</strong> with cargo to move and
          <strong>Transporters</strong> with space to fill — matching loads to
          trucks automatically, cutting empty return trips, and getting cargo
          moving faster.
        </p>
      <p>Select a role to continue:</p>
      <div class="role-buttons">
        <button data-role="freight_owner">Continue as Freight Owner</button>
        <button data-role="transporter">Continue as Transporter</button>
        <button data-role="admin">Continue as Admin</button>
      </div>
    </div>
  `;
}*/
export function renderRoleSelect() {
  return `
    <div class="screen role-select-screen">
      <div class="app-header">
        <h1>🚛 TAMP</h1>
        <hr/>
        <p class="app-subtitle">Truck Asset Matchmaking Platform</p>
      </div>

      <div class="hero">
        <p class="hero-text">
          Empty trucks cost everyone money. TAMP connects
          <strong>Freight Owners</strong> with cargo to move and
          <strong>Transporters</strong> with space to fill — matching loads to
          trucks automatically, cutting empty return trips, and getting cargo
          moving faster.
        </p>

        <div class="how-it-works">
          <div class="step">
            <span class="step-icon">📦</span>
            <p><strong>Post</strong><br/>a load or truck</p>
          </div>
          <div class="step">
            <span class="step-icon">🤝</span>
            <p><strong>Match</strong><br/>with the right fit</p>
          </div>
          <div class="step">
            <span class="step-icon">📍</span>
            <p><strong>Track</strong><br/>the trip in real time</p>
          </div>
          <div class="step">
            <span class="step-icon">⭐</span>
            <p><strong>Rate</strong><br/>and build trust</p>
          </div>
        </div>
      </div>

      <p class="cta-label">Select a role to get started:</p>
      <div class="role-buttons">
        <button data-role="freight_owner">🏭 Continue as Freight Owner</button>
        <button data-role="transporter">🚚 Continue as Transporter</button>
        <button data-role="admin">🛠️ Continue as Admin</button>
      </div>
    </div>
  `;
}