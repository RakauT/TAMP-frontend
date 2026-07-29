import {
  initialUsers, initialLoads, initialTrucks,
  initialMatches, initialReceipts, initialRatings, initialAuditLog,
} from "./data.js";
import { findMatches } from "./utils.js";

import { renderRoleSelect } from "./pages/roleSelect.js";
import { renderDashboard } from "./pages/dashboard.js";
import { renderPostLoad } from "./pages/postLoad.js";
import { renderPostTruck } from "./pages/postTruck.js";
import { renderMatches } from "./pages/matches.js";
import { renderReceipt } from "./pages/receipt.js";
import { renderTracking } from "./pages/tracking.js";
import { renderRating } from "./pages/rating.js";
import { renderAdmin } from "./pages/admin.js";

// STATE: single source of truth for the whole app
export const state = {
  currentUser: null,
  users: initialUsers,
  loads: initialLoads,
  trucks: initialTrucks,
  matches: initialMatches,
  receipts: initialReceipts,
  ratings: initialRatings,
  auditLog: initialAuditLog,
};

export function logAction(action, entity, metadata = {}) {
  state.auditLog.push({
    actorId: state.currentUser?.id ?? "unknown",
    action, entity,
    timestamp: new Date().toISOString(),
    metadata,
  });
}

// --- ACTIONS: the only functions allowed to change state ---

export function selectRole(user) {
  state.currentUser = user;
  logAction("login", "user", { role: user.role });
  location.hash = "dashboard";
}

export function logout() {
  logAction("logout", "user", { userId: state.currentUser?.id });
  state.currentUser = null;
  location.hash = "role-select";
  render();
}

export function postLoad(loadData) {
  const newLoad = { id: `l${state.loads.length + 1}`, status: "open", ...loadData };
  state.loads.push(newLoad);
  logAction("post_load", "load", { loadId: newLoad.id });

  const found = findMatches(newLoad, state.trucks);
  found.forEach((f) => {
    state.matches.push({
      id: `m${state.matches.length + 1}`,
      loadId: newLoad.id, truckId: f.truck.id,
      score: f.score, reasons: f.reasons,
      status: "pending", createdDate: new Date().toISOString(),
    });
  });
  location.hash = "dashboard";
}

export function postTruck(truckData) {
  const newTruck = { id: `t${state.trucks.length + 1}`, status: "available", ...truckData };
  state.trucks.push(newTruck);
  logAction("post_truck", "truck", { truckId: newTruck.id });

  const openLoads = state.loads.filter((l) => l.status === "open");
  openLoads.forEach((load) => {
    const found = findMatches(load, [newTruck]);
    found.forEach((f) => {
      state.matches.push({
        id: `m${state.matches.length + 1}`,
        loadId: load.id, truckId: newTruck.id,
        score: f.score, reasons: f.reasons,
        status: "pending", createdDate: new Date().toISOString(),
      });
    });
  });
  location.hash = "dashboard";
}

export function decideMatch(matchId, decision) {
  const match = state.matches.find((m) => m.id === matchId);
  match.status = decision;
  logAction(decision === "accepted" ? "accept_match" : "reject_match", "match", { matchId });

  if (decision === "accepted") {
    state.receipts.push({
      contractId: `C-${Date.now()}`,
      matchId, decision,
      actorId: state.currentUser?.id,
      timestamp: new Date().toISOString(),
    });
  }
  render();
}

export function addRating(tripId, reviewedId, score, comment) {
  state.ratings.push({
    tripId, reviewerId: state.currentUser?.id, reviewedId, score, comment,
    timestamp: new Date().toISOString(),
  });
  logAction("submit_rating", "rating", { tripId, score });
}

// --- ROUTER ---
export function render() {
  const route = location.hash.replace("#", "") || "role-select";
  const app = document.getElementById("app");

  if (!state.currentUser && route !== "role-select") {
    location.hash = "role-select";
    return;
  }

  if (route === "role-select") app.innerHTML = renderRoleSelect();
  else if (route === "dashboard") app.innerHTML = renderDashboard(state);
  else if (route === "post-load") app.innerHTML = renderPostLoad();
  else if (route === "post-truck") app.innerHTML = renderPostTruck();
  else if (route === "matches") app.innerHTML = renderMatches(state);
  else if (route.startsWith("receipt/")) app.innerHTML = renderReceipt(state, route.split("/")[1]);
  else if (route.startsWith("tracking/")) app.innerHTML = renderTracking(state, route.split("/")[1]);
  else if (route.startsWith("rating/")) app.innerHTML = renderRating(state, route.split("/")[1]);
  else if (route === "admin") app.innerHTML = renderAdmin(state);
  else app.innerHTML = `<p>Page not found.</p>`;

  attachPageListeners(route);
}

// --- LISTENERS: wired up AFTER innerHTML exists ---
function attachPageListeners(route) {
  // Logout works on ANY page that includes a button with id="logoutBtn" —
  // this runs first, before any route-specific checks below.
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  if (route === "role-select") {
    document.querySelectorAll("[data-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const role = btn.dataset.role;
        const user = state.users.find((u) => u.role === role);
        selectRole(user);
      });
    });
  }

  if (route === "post-load") {
    document.getElementById("loadForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const errorBox = document.getElementById("formError");
      const origin = document.getElementById("origin").value;
      const destination = document.getElementById("destination").value;
      const cargoType = document.getElementById("cargoType").value;
      const weight = document.getElementById("weight").value;
      const pickupStart = document.getElementById("pickupStart").value;
      const pickupEnd = document.getElementById("pickupEnd").value;

      if (!origin || !destination || !weight || !pickupStart || !pickupEnd) {
        errorBox.textContent = "Please fill in all required fields.";
        return;
      }
      postLoad({
        ownerId: "u1", origin, destination, cargoType,
        weight: Number(weight),
        pickupWindow: { start: pickupStart, end: pickupEnd },
      });
    });
  }

  if (route === "post-truck") {
    document.getElementById("truckForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const errorBox = document.getElementById("formError");
      const type = document.getElementById("type").value;
      const capacity = document.getElementById("capacity").value;
      const location_ = document.getElementById("location").value;
      const availStart = document.getElementById("availStart").value;
      const availEnd = document.getElementById("availEnd").value;

      if (!capacity || !location_ || !availStart || !availEnd) {
        errorBox.textContent = "Please fill in all required fields.";
        return;
      }
      postTruck({
        transporterId: "u2", type, capacity: Number(capacity), location: location_,
        availabilityWindow: { start: availStart, end: availEnd },
      });
    });
  }

  if (route === "matches") {
    document.querySelectorAll("[data-accept]").forEach((btn) =>
      btn.addEventListener("click", () => decideMatch(btn.dataset.accept, "accepted"))
    );
    document.querySelectorAll("[data-reject]").forEach((btn) =>
      btn.addEventListener("click", () => decideMatch(btn.dataset.reject, "rejected"))
    );
  }

  if (route.startsWith("tracking/")) {
    const advanceBtn = document.getElementById("advanceStage");
    if (advanceBtn) {
      advanceBtn.addEventListener("click", () => {
        const matchId = route.split("/")[1];
        window.trackingStage = (window.trackingStage ?? 0) + 1;
        location.hash = `tracking/${matchId}`;
        render();
      });
    }
  }

  if (route.startsWith("rating/")) {
    const form = document.getElementById("ratingForm");
    if (form) {
      let score = 0;
      document.querySelectorAll(".star").forEach((star, i) => {
        star.addEventListener("click", () => {
          score = i + 1;
          document.querySelectorAll(".star").forEach((s, j) => {
            s.classList.toggle("star-filled", j < score);
          });
        });
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (score === 0) return;
        const matchId = route.split("/")[1];
        const match = state.matches.find((m) => m.id === matchId);
        const load = state.loads.find((l) => l.id === match.loadId);
        const truck = state.trucks.find((t) => t.id === match.truckId);
        const reviewedId = state.currentUser.role === "freight_owner" ? truck.transporterId : load.ownerId;
        const comment = document.getElementById("comment").value;
        addRating(matchId, reviewedId, score, comment);
        location.hash = "dashboard";
      });
    }
  }
}

// --- START THE APP ---
window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", render);