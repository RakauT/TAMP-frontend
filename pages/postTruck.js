 //FR‑04: postTruck() action, dashboard shows truck count, matches show truck location and type.

export function renderPostTruck() {
  return `
    <div class="screen">
      <h1>Post an Available Truck</h1>
      <form id="truckForm" class="form">
        <p id="formError" class="error"></p>
        <label>Vehicle Type *
          <select id="type">
            <option value="general">General</option>
            <option value="refrigerated">Refrigerated</option>
            <option value="bulk">Bulk</option>
            <option value="tanker">Tanker</option>
            <option value="flatBed">Flatbed</option>
            <option value="dumptruck">Dump Truck</option>
          </select>
        </label>
        <label>Capacity (kg) *<input id="capacity" type="number" /></label>
        <label>Current Location *<input id="location" placeholder="e.g. Johannesburg" /></label>
        <label>Availability start *<input id="availStart" type="date" /></label>
        <label>Availability end *<input id="availEnd" type="date" /></label>
        <button type="submit">Save Truck</button>
      </form>

      <div class="home-link">
        <a href="#dashboard"><button>← Back to Home</button></a>
        <button id="logoutBtn">Logout</button>
      </div>
    </div>
  `;
}