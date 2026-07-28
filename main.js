// ============================================================
// 1.  APPLICATION STATE (Single Source of Truth)
// ============================================================
const state = {
    currentUser: null, // Holds the logged-in user object
    acceptedMatches: [], // { matchId, loadId, truckId, loadOwnerId, truckOwnerId, status, timestamp, progressStatus, coords }
    ratings: [], // { tripId, reviewerId, revieweeId, score, comment, timestamp }
    auditLog: [], // { actor, action, entity, timestamp }
    disputes: [], // { id, loadId, truckId, reason, flaggedBy }
    nextId: 100, // Simple incrementer for generating new IDs
};

// Helper to generate unique IDs
function genId() {
    return 'id_' + state.nextId++;
}

// ============================================================
// 2.  NAVIGATION SYSTEM
// ============================================================

// Switch to a specific view (screen) by its ID
function navigateTo(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach((el) => el.classList.remove('active'));
    // Show the target view
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
    // Re-render the new view with fresh data
    render();
}

// Close the receipt modal
function closeReceipt() {
    document.getElementById('receiptModal').style.display = 'none';
}

// ============================================================
// 3.  MASTER RENDER ENGINE
// ============================================================

// The main render function – call this whenever data changes.
function render() {
    renderNav(); // Build the top navigation buttons
    renderUserBadge(); // Update the top-right user info
    renderCurrentView(); // Draw the content of the currently active screen
}

// Build the navigation menu based on the logged-in user's role
function renderNav() {
    const container = document.getElementById('navLinks');
    let html = '';

    if (state.currentUser) {
        // Logged in – show role-appropriate links
        html +=
            '<button class="nav-btn" onclick="navigateTo(\'view-dashboard\')">Dashboard</button>';

        if (state.currentUser.role === 'Freight Owner') {
            html +=
                '<button class="nav-btn" onclick="navigateTo(\'view-postLoad\')">Post Load</button>';
        }

        if (state.currentUser.role === 'Transporter') {
            html +=
                '<button class="nav-btn" onclick="navigateTo(\'view-postTruck\')">Post Truck</button>';
        }

        // Both Freight Owner and Transporter can see matches and tracking
        html +=
            '<button class="nav-btn" onclick="navigateTo(\'view-matches\')">View Matches</button>';
        html +=
            '<button class="nav-btn" onclick="navigateTo(\'view-tracking\')">Tracking</button>';

        if (state.currentUser.role === 'Admin') {
            html +=
                '<button class="nav-btn" onclick="navigateTo(\'view-admin\')">Admin Console</button>';
        }

        html +=
            '<button class="nav-btn btn-danger" onclick="logout()" style="color:white; background:#dc2626; border-color:#dc2626;">Logout</button>';
    } else {
        // Not logged in – only show Login button
        html +=
            '<button class="nav-btn active" onclick="navigateTo(\'view-login\')">Login</button>';
    }

    container.innerHTML = html;
}

// Update the top-right badge showing the current user's name and role
function renderUserBadge() {
    const badge = document.getElementById('userBadge');
    if (state.currentUser) {
        badge.innerHTML = `👤 ${state.currentUser.name} (${state.currentUser.role})`;
    } else {
        badge.innerHTML = '🔒 Not Logged In';
    }
}

// Determine which view is active and call its specific render function
function renderCurrentView() {
    const activeView = document.querySelector('.view.active');
    if (!activeView) return;

    const id = activeView.id;

    if (id === 'view-login') renderLogin();
    else if (id === 'view-dashboard') renderDashboard();
    else if (id === 'view-matches') renderMatches();
    else if (id === 'view-tracking') renderTracking();
    else if (id === 'view-admin') renderAdmin();
    // PostLoad and PostTruck are handled by their form submit events, not here.
}

// ============================================================
// 4.  LOGIN / LOGOUT
// ============================================================

// Login a user by their ID – sets currentUser and logs the action
function login(userId) {
    const user = MOCK_USERS.find((u) => u.id === userId);
    if (!user) return;

    state.currentUser = user;

    // FR-12: Audit log entry for login
    state.auditLog.push({
        actor: user.id,
        action: 'Login',
        entity: 'User',
        timestamp: new Date().toISOString(),
    });

    navigateTo('view-dashboard');
}

// Logout – clears the current user and returns to login screen
function logout() {
    state.currentUser = null;
    navigateTo('view-login');
}

// ============================================================
// 5.  SPECIFIC VIEW RENDERERS
// ============================================================

// --- 5a. Login View (FR-01) ---
function renderLogin() {
    const container = document.getElementById('loginOptions');
    container.innerHTML = MOCK_USERS.map(
        (user) =>
            `<button class="btn btn-primary" onclick="login('${user.id}')">
                ${user.name} (${user.role})
            </button>`
    ).join('');
}

// --- 5b. Dashboard View (Role-specific summary) ---
function renderDashboard() {
    const user = state.currentUser;
    if (!user) return;

    document.getElementById('dashboardTitle').innerText = `👋 Welcome, ${user.name}`;
    const container = document.getElementById('dashboardContent');

    // Count stats relevant to the logged-in user
    const myLoads = MOCK_LOADS.filter((l) => l.ownerId === user.id);
    const myTrucks = MOCK_TRUCKS.filter((t) => t.transporterId === user.id);
    const myAccepted = state.acceptedMatches.filter(
        (m) => m.loadOwnerId === user.id || m.truckOwnerId === user.id
    );

    let html = `
        <div class="grid-2">
            <div class="card"><h3>My Loads</h3><div class="value">${myLoads.length}</div></div>
            <div class="card"><h3>My Trucks</h3><div class="value">${myTrucks.length}</div></div>
            <div class="card"><h3>Active Engagements</h3><div class="value">${myAccepted.length}</div></div>
            <div class="card"><h3>Role</h3><div class="value" style="font-size:1.2rem;">${user.role}</div></div>
        </div>
    `;

    // Quick action buttons based on role
    if (user.role === 'Freight Owner') {
        html += `
            <div style="margin-top:20px; display:flex; gap:12px;">
                <button class="btn btn-primary" onclick="navigateTo('view-postLoad')">➕ Post New Load</button>
                <button class="btn btn-outline" onclick="navigateTo('view-matches')">🔍 Find Trucks</button>
            </div>
        `;
    } else if (user.role === 'Transporter') {
        html += `
            <div style="margin-top:20px; display:flex; gap:12px;">
                <button class="btn btn-primary" onclick="navigateTo('view-postTruck')">➕ Register Truck</button>
                <button class="btn btn-outline" onclick="navigateTo('view-matches')">🔍 Find Loads</button>
            </div>
        `;
    } else if (user.role === 'Admin') {
        html += `
            <div style="margin-top:20px;">
                <button class="btn btn-primary" onclick="navigateTo('view-admin')">⚙️ Open Admin Panel</button>
            </div>
        `;
    }

    container.innerHTML = html;
}

// --- 5c. Matchmaking Engine (FR-05) ---
// Generates match recommendations based on simple eligibility rules.
function generateMatches() {
    const matches = [];

    // Loop through all open loads
    MOCK_LOADS.filter((l) => l.status === 'Open').forEach((load) => {
        // Loop through all available trucks
        MOCK_TRUCKS.filter((t) => t.status === 'Available').forEach((truck) => {
            let compatible = true;
            const reasons = [];

            // Rule 1: Truck capacity must be >= load weight
            if (truck.capacity < load.weight) {
                compatible = false;
                reasons.push('❌ Capacity too low');
            } else {
                reasons.push('✅ Capacity fits');
            }

            // Rule 2: Location proximity (simple city match for demo)
            if (truck.location !== load.origin) {
                reasons.push(`📍 ${truck.location} → ${load.origin} (nearby)`);
            }

            // If all rules pass, push the match
            if (compatible) {
                matches.push({
                    loadId: load.id,
                    truckId: truck.id,
                    loadOwnerId: load.ownerId,
                    truckOwnerId: truck.transporterId,
                    score: Math.floor(Math.random() * 20) + 80, // Mock score 80–100
                    reasons: reasons.join(' | '),
                    status: 'Suggested',
                });
            }
        });
    });

    return matches;
}

// --- 5d. Matches View (FR-06) ---
function renderMatches() {
    const container = document.getElementById('matchesContainer');
    const user = state.currentUser;
    if (!user) return;

    // Generate fresh matches from the current data
    const suggested = generateMatches();

    if (suggested.length === 0) {
        container.innerHTML =
            '<p>No matches available right now. Try posting a load or truck!</p>';
        return;
    }

    let html = `<p>Showing ${suggested.length} recommended matches.</p>`;

    suggested.forEach((match) => {
        const load = MOCK_LOADS.find((l) => l.id === match.loadId);
        const truck = MOCK_TRUCKS.find((t) => t.id === match.truckId);
        if (!load || !truck) return;

        // Check if this match is already accepted
        const isAccepted = state.acceptedMatches.some(
            (am) => am.loadId === match.loadId && am.truckId === match.truckId
        );

        html += `
            <div class="match-card">
                <div class="match-info">
                    <strong>📦 ${load.cargoType}</strong> (${load.weight}t) 
                    from ${load.origin} to ${load.destination} 
                    🚛 ${truck.type} (${truck.capacity}t)
                    <div class="reason">⭐ Match Score: ${match.score}%</div>
                    <div style="font-size:0.9rem; color:#475569;">${match.reasons}</div>
                </div>
                <div style="display:flex; gap:8px;">
                    ${
                        !isAccepted
                            ? `
                                <button class="btn btn-success" onclick="acceptMatch('${match.loadId}', '${match.truckId}')">✅ Accept</button>
                                <button class="btn btn-danger" onclick="rejectMatch('${match.loadId}', '${match.truckId}')">❌ Reject</button>
                            `
                            : `
                                <span style="background:#16a34a; color:white; padding:6px 16px; border-radius:30px;">✔ Accepted</span>
                            `
                    }
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// --- 5e. Accept / Reject Logic (FR-06, FR-07) ---
function acceptMatch(loadId, truckId) {
    const user = state.currentUser;
    if (!user) return alert('Please login first.');

    // Prevent double-booking
    if (state.acceptedMatches.some((m) => m.loadId === loadId && m.truckId === truckId)) {
        return alert('This match is already accepted.');
    }

    // Create the acceptance record
    const matchRecord = {
        matchId: genId(),
        loadId: loadId,
        truckId: truckId,
        loadOwnerId: MOCK_LOADS.find((l) => l.id === loadId)?.ownerId,
        truckOwnerId: MOCK_TRUCKS.find((t) => t.id === truckId)?.transporterId,
        status: 'Accepted',
        timestamp: new Date().toISOString(),
        acceptedBy: user.id,
        // For tracking
        progressStatus: 'Loaded',
        coords: { lat: -26.2 + Math.random() * 0.5, lng: 28.0 + Math.random() * 0.5 },
    };
    state.acceptedMatches.push(matchRecord);

    // Update load and truck statuses to prevent them appearing in future matches
    const load = MOCK_LOADS.find((l) => l.id === loadId);
    const truck = MOCK_TRUCKS.find((t) => t.id === truckId);
    if (load) load.status = 'Matched';
    if (truck) truck.status = 'Booked';

    // FR-12: Audit log
    state.auditLog.push({
        actor: user.id,
        action: 'Accept Match',
        entity: `Load ${loadId} / Truck ${truckId}`,
        timestamp: new Date().toISOString(),
    });

    // Show digital receipt (FR-07)
    showReceipt(matchRecord);

    render();
}

function rejectMatch(loadId, truckId) {
    const user = state.currentUser;
    if (!user) return alert('Please login first.');

    state.auditLog.push({
        actor: user.id,
        action: 'Reject Match',
        entity: `Load ${loadId} / Truck ${truckId}`,
        timestamp: new Date().toISOString(),
    });

    alert('Match rejected successfully.');
    render();
}

// Show the digital receipt modal (FR-07)
function showReceipt(match) {
    const modal = document.getElementById('receiptModal');
    const content = document.getElementById('receiptContent');

    content.innerHTML = `
        <p><strong>Contract ID:</strong> ${match.matchId}</p>
        <p><strong>Load ID:</strong> ${match.loadId}</p>
        <p><strong>Truck ID:</strong> ${match.truckId}</p>
        <p><strong>Status:</strong> ${match.status}</p>
        <p><strong>Accepted By:</strong> ${state.currentUser?.name}</p>
        <p><strong>Timestamp:</strong> ${new Date(match.timestamp).toLocaleString()}</p>
    `;

    modal.style.display = 'flex';
}

// --- 5f. Tracking View (FR-08) ---
function renderTracking() {
    const container = document.getElementById('trackingContainer');
    const user = state.currentUser;
    if (!user) return;

    // Get accepted matches where the user is involved
    const myMatches = state.acceptedMatches.filter(
        (m) => m.loadOwnerId === user.id || m.truckOwnerId === user.id
    );

    if (myMatches.length === 0) {
        container.innerHTML = '<p>No active trips to track. Accept a match first!</p>';
        return;
    }

    let html = `<p>Tracking ${myMatches.length} active trip(s).</p>`;

    myMatches.forEach((match) => {
        const load = MOCK_LOADS.find((l) => l.id === match.loadId);
        const truck = MOCK_TRUCKS.find((t) => t.id === match.truckId);

        // Ensure progressStatus exists
        if (!match.progressStatus) match.progressStatus = 'Loaded';
        if (!match.coords) match.coords = { lat: -26.2, lng: 28.0 };

        // Simulate tiny GPS movement for demo purposes
        match.coords.lat += (Math.random() - 0.5) * 0.02;
        match.coords.lng += (Math.random() - 0.5) * 0.02;

        html += `
            <div class="card" style="margin-bottom:16px;">
                <h3>Trip: ${load?.cargoType} from ${load?.origin} to ${load?.destination}</h3>
                <p><strong>Truck:</strong> ${truck?.type} (${truck?.capacity}t)</p>
                
                <div class="stepper">
                    <span class="step ${match.progressStatus === 'Loaded' ? 'active' : 'done'}">1. Loaded</span>
                    <span class="step ${match.progressStatus === 'In Transit' ? 'active' : match.progressStatus === 'Delivered' ? 'done' : ''}">2. In Transit</span>
                    <span class="step ${match.progressStatus === 'Delivered' ? 'active' : ''}">3. Delivered</span>
                </div>

                <p>📍 Mock GPS: ${match.coords.lat.toFixed(4)}, ${match.coords.lng.toFixed(4)}</p>

                <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
                    ${
                        match.progressStatus === 'Loaded'
                            ? `<button class="btn btn-primary" onclick="advanceTracking('${match.matchId}', 'In Transit')">🚛 Start Trip</button>`
                            : ''
                    }
                    ${
                        match.progressStatus === 'In Transit'
                            ? `<button class="btn btn-success" onclick="advanceTracking('${match.matchId}', 'Delivered')">🏁 Mark Delivered</button>`
                            : ''
                    }
                    ${
                        match.progressStatus === 'Delivered'
                            ? `<button class="btn btn-outline" onclick="showRating('${match.matchId}')">⭐ Rate This Trip</button>`
                            : ''
                    }
                </div>

                <div id="ratingArea_${match.matchId}"></div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Advance the tracking status (FR-08)
function advanceTracking(matchId, newStatus) {
    const match = state.acceptedMatches.find((m) => m.matchId === matchId);
    if (!match) return;

    match.progressStatus = newStatus;

    state.auditLog.push({
        actor: state.currentUser?.id,
        action: `Status Update: ${newStatus}`,
        entity: matchId,
        timestamp: new Date().toISOString(),
    });

    render();
}

// --- 5g. Ratings Logic (FR-09) ---
// Temporary storage for the selected star value before submission
let tempRatingValue = {};

// Show the rating UI for a given match
function showRating(matchId) {
    const area = document.getElementById(`ratingArea_${matchId}`);
    if (!area) return;

    area.innerHTML = `
        <div style="margin-top:12px; background:#f1f5f9; padding:12px; border-radius:12px;">
            <p><strong>Rate this trip:</strong></p>
            <div class="star-rating" id="stars_${matchId}">
                ${[1, 2, 3, 4, 5]
                    .map(
                        (i) =>
                            `<span class="star" data-value="${i}" onclick="setRating('${matchId}', ${i})">★</span>`
                    )
                    .join('')}
            </div>
            <input 
                type="text" 
                id="ratingComment_${matchId}" 
                placeholder="Leave a comment (optional)" 
                style="width:100%; padding:8px; margin-top:8px; border-radius:8px; border:1px solid #cbd5e1;"
            />
            <button class="btn btn-primary" style="margin-top:8px;" onclick="submitRating('${matchId}')">
                Submit Rating
            </button>
        </div>
    `;

    // Reset temp value for this match
    tempRatingValue[matchId] = 0;
}

// Set the selected star value and update the UI
function setRating(matchId, value) {
    tempRatingValue[matchId] = value;

    const container = document.getElementById(`stars_${matchId}`);
    if (container) {
        container.querySelectorAll('.star').forEach((el) => {
            const v = parseInt(el.dataset.value);
            el.classList.toggle('active', v <= value);
        });
    }
}

// Submit the rating and store it in the state
function submitRating(matchId) {
    const user = state.currentUser;
    if (!user) return alert('Login required');

    const score = tempRatingValue[matchId] || 0;
    if (score === 0) return alert('Please select a star rating.');

    const comment = document.getElementById(`ratingComment_${matchId}`)?.value || '';
    const match = state.acceptedMatches.find((m) => m.matchId === matchId);
    if (!match) return;

    // Determine the reviewee (the other party)
    const revieweeId = user.id === match.loadOwnerId ? match.truckOwnerId : match.loadOwnerId;

    state.ratings.push({
        tripId: matchId,
        reviewerId: user.id,
        revieweeId: revieweeId,
        score: score,
        comment: comment,
        timestamp: new Date().toISOString(),
    });

    state.auditLog.push({
        actor: user.id,
        action: 'Submit Rating',
        entity: matchId,
        timestamp: new Date().toISOString(),
    });

    alert(`✅ Thank you! You rated this trip ${score}/5.`);
    render();
}

// --- 5h. Admin View (FR-10, FR-11, FR-12) ---
function renderAdmin() {
    const container = document.getElementById('adminContainer');
    const user = state.currentUser;

    if (!user || user.role !== 'Admin') {
        container.innerHTML = `<p style="color:red;">Access denied. Admin only.</p>`;
        return;
    }

    // Calculate KPIs (FR-11)
    const totalUsers = MOCK_USERS.length;
    const totalLoads = MOCK_LOADS.length;
    const totalTrucks = MOCK_TRUCKS.length;
    const totalMatches = state.acceptedMatches.length;
    const totalRatings = state.ratings.length;

    let html = `
        <h3>📊 Key Performance Indicators</h3>
        <div class="grid-2">
            <div class="card"><h3>Total Users</h3><div class="value">${totalUsers}</div></div>
            <div class="card"><h3>Total Loads</h3><div class="value">${totalLoads}</div></div>
            <div class="card"><h3>Total Trucks</h3><div class="value">${totalTrucks}</div></div>
            <div class="card"><h3>Confirmed Matches</h3><div class="value">${totalMatches}</div></div>
            <div class="card"><h3>Ratings Given</h3><div class="value">${totalRatings}</div></div>
            <div class="card"><h3>Disputes</h3><div class="value">${state.disputes.length}</div></div>
        </div>

        <h3 style="margin-top:24px;">👥 User Management & Compliance (FR-10)</h3>
        <table style="width:100%; border-collapse:collapse; margin-top:10px;">
            <thead>
                <tr style="background:#e2e8f0;">
                    <th style="padding:10px; text-align:left;">Name</th>
                    <th>Role</th>
                    <th>Verified</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                ${MOCK_USERS.map(
                    (u) => `
                        <tr style="border-bottom:1px solid #e2e8f0;">
                            <td style="padding:10px;">${u.name}</td>
                            <td>${u.role}</td>
                            <td>${u.verified ? '✅ Yes' : '⏳ Pending'}</td>
                            <td><button class="btn btn-outline" onclick="alert('Toggle verification for ${u.name} (mock)')">Toggle</button></td>
                        </tr>
                    `
                ).join('')}
            </tbody>
        </table>

        <h3 style="margin-top:24px;">📜 Recent Audit Trail (FR-12)</h3>
        <div style="background:#f8fafc; padding:12px; border-radius:12px; max-height:200px; overflow-y:auto; font-size:0.9rem;">
            ${
                state.auditLog.length === 0
                    ? '<p>No actions logged yet.</p>'
                    : state.auditLog
                          .slice(-5)
                          .reverse()
                          .map(
                              (log) =>
                                  `<div>🕒 ${new Date(log.timestamp).toLocaleTimeString()} - <strong>${log.actor}</strong> did ${log.action} on ${log.entity}</div>`
                          )
                          .join('')
            }
        </div>

        <button class="btn btn-outline" style="margin-top:12px;" onclick="alert('Flagged disputes are handled here (mock).')">
            🚩 View Flagged Disputes
        </button>
    `;

    container.innerHTML = html;
}

// ============================================================
// 6.  FORM EVENT HANDLERS (FR-03, FR-04)
// ============================================================

// Handle "Post Load" form submission
document.getElementById('loadForm').addEventListener('submit', function (e) {
    e.preventDefault();

    if (!state.currentUser) return alert('Please login first.');

    const newLoad = {
        id: genId(),
        ownerId: state.currentUser.id,
        origin: document.getElementById('loadOrigin').value,
        destination: document.getElementById('loadDest').value,
        cargoType: document.getElementById('loadCargo').value,
        weight: parseFloat(document.getElementById('loadWeight').value),
        pickupDate: document.getElementById('loadDate').value,
        status: 'Open',
    };

    MOCK_LOADS.push(newLoad);

    state.auditLog.push({
        actor: state.currentUser.id,
        action: 'Post Load',
        entity: newLoad.id,
        timestamp: new Date().toISOString(),
    });

    document.getElementById('loadPostResult').innerHTML =
        `<div style="color:#16a34a;">✅ Load posted successfully! ID: ${newLoad.id}</div>`;
    this.reset();
    render();
});

// Handle "Post Truck" form submission
document.getElementById('truckForm').addEventListener('submit', function (e) {
    e.preventDefault();

    if (!state.currentUser) return alert('Please login first.');

    const newTruck = {
        id: genId(),
        transporterId: state.currentUser.id,
        type: document.getElementById('truckType').value,
        capacity: parseFloat(document.getElementById('truckCapacity').value),
        location: document.getElementById('truckLocation').value,
        availDate: document.getElementById('truckDate').value,
        status: 'Available',
    };

    MOCK_TRUCKS.push(newTruck);

    state.auditLog.push({
        actor: state.currentUser.id,
        action: 'Post Truck',
        entity: newTruck.id,
        timestamp: new Date().toISOString(),
    });

    document.getElementById('truckPostResult').innerHTML =
        `<div style="color:#16a34a;">✅ Truck registered successfully! ID: ${newTruck.id}</div>`;
    this.reset();
    render();
});

// ============================================================
// 7.  INITIAL BOOT – Start the app on the Login screen
// ============================================================
navigateTo('view-login');