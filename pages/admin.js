//FR‑10 – Admin can manage users, compliance status, and flagged/disputed items
//The admin console (admin.js) displays a list of users with their verification status and a placeholder for disputes/flags.
//  However, there is no UI to change verification status or to actively manage disputes (e.g., resolve or flag)

export function renderAdmin(state) {
  const accepted = state.matches.filter((m) => m.status === "accepted").length;
  const rate = state.matches.length ? Math.round((accepted / state.matches.length) * 100) : 0;

  return `
    <div class="screen">
      <h1>Admin Console</h1>

      <h3>Platform Metrics</h3>
      <div class="cards">
        <div class="card">Total loads: ${state.loads.length}</div>
        <div class="card">Total trucks: ${state.trucks.length}</div>
        <div class="card">Total matches: ${state.matches.length}</div>
        <div class="card">Acceptance rate: ${rate}%</div>
      </div>

      <h3>Users</h3>
      <table>
        <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>
          ${state.users.map((u) => `<tr><td>${u.name}</td><td>${u.role}</td><td>${u.verificationStatus}</td></tr>`).join("")}
        </tbody>
      </table>

      <h3>Disputes / Flags</h3>
      <p class="empty-state">No disputes raised yet. (Placeholder — flagging not triggered in this MVP flow.)</p>

      <h3>Audit Log</h3>
      ${state.auditLog.length === 0
        ? `<p class="empty-state">No actions logged yet.</p>`
        : `<table><thead><tr><th>Action</th><th>Entity</th><th>Timestamp</th></tr></thead>
           <tbody>${state.auditLog.slice().reverse().map((a) => `<tr><td>${a.action}</td><td>${a.entity}</td><td>${new Date(a.timestamp).toLocaleString()}</td></tr>`).join("")}</tbody></table>`
      }

      <div class="home-link">
        <a href="#dashboard"><button>← Back to Home</button></a>
        <button id="logoutBtn">Logout</button>
      </div>
    </div>
  `;
}