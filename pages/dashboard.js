
export function renderDashboard(state) {
  const user = state.currentUser;
  const myLoads = state.loads.filter(() => user.role === "freight_owner");
  const myTrucks = state.trucks.filter(() => user.role === "transporter");
  const pendingMatches = state.matches.filter((m) => m.status === "pending");
  const recentActivity = state.auditLog.slice(-5).reverse();

  return `
    <div class="screen">
    <div class="dashboard-header">
    <div>
      <h1>Welcome, ${user.name}</h1>
      <p>MManage your loads. trucks and matches from one place</p>
</div>
<div class="user-role">

                    ${user.role.replace("_", " ")}

                </div>

            </div>
      <div class="cards">
        ${user.role === "freight_owner" ? `<div class="card"><h2>Loads posted: ${myLoads.length}</h2></div>` : ""}
        ${user.role === "transporter" ? `<div class="card"><h2>Trucks posted: ${myTrucks.length}</h2></div>` : ""}
        <div class="card"><h2>Pending matches: ${pendingMatches.length}</h2></div>
      </div>

      <div class="actions">
        ${user.role === "freight_owner" ? `<a href="#post-load"><button> Post a Load</button></a>` : ""}
        ${user.role === "transporter" ? `<a href="#post-truck"><button>Register Truck</button></a>` : ""}
        <a href="#matches"><button>View Matches</button></a>
        ${user.role === "admin" ? `<a href="#admin"><button>Admin Console</button></a>` : ""}
      </div>

      <h3>Recent Activity</h3>
      ${recentActivity.length === 0
        ? `<p class="empty-state">No activity yet: post a load or truck to get started.</p>`
        : `<ul>${recentActivity.map((a) => `<li>${a.action} — ${a.entity} — ${new Date(a.timestamp).toLocaleString()}</li>`).join("")}</ul>`
      }

        <div class="home-link">

                <button id="logoutBtn">

                    Logout

                </button>

            </div>

        </div>
    `;
}