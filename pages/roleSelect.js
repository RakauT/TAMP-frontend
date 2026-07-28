export function renderRoleSelect() {
  return `
    <div class="screen">
      <h1>TAMP — Truck Asset Matchmaking Platform</h1>
      <p>Select a role to continue (simulated login):</p>
      <div class="role-buttons">
        <button data-role="freight_owner">Continue as Freight Owner</button>
        <button data-role="transporter">Continue as Transporter</button>
        <button data-role="admin">Continue as Admin</button>
      </div>
    </div>
  `;
}