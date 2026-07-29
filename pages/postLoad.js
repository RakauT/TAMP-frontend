//FR‑03: postLoad.js provides a form; submitting it calls postLoad() which pushes a new load to state.loads.
//  The dashboard shows the count of loads posted, and the matches page displays load details (origin, destination) when
//  matches are listed

export function renderPostLoad() {
  return `
    <div class="screen">
      <h1>Post a Load</h1>
      <form id="loadForm" class="form">
        <p id="formError" class="error"></p>
        <label>Origin *<input id="origin" placeholder="e.g. Johannesburg" /></label>
        <label>Destination *<input id="destination" placeholder="e.g. Cape Town" /></label>
        <label>Cargo Type *
          <select id="cargoType">
            <option value="general">General</option>
            <option value="refrigerated">Refrigerated</option>
            <option value="bulk">Bulk</option>
            <option value="tanker">Tanker</option>
            <option value="flatBed">Flatbed</option>
            <option value="dumptruck">Dump Truck</option>
          </select>
        </label>
        <label>Weight (kg) *<input id="weight" type="number" /></label>
        <label>Pickup start *<input id="pickupStart" type="date" /></label>
        <label>Pickup end *<input id="pickupEnd" type="date" /></label>
        <button type="submit">Save Load</button>
      </form>

      <div class="home-link">
        <a href="#dashboard"><button>← Back to Home</button></a>
        <button id="logoutBtn">Logout</button>
      </div>
    </div>
  `;
}