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
          </select>
        </label>
        <label>Weight (kg) *<input id="weight" type="number" /></label>
        <label>Volume (m3)<input id="volume" type="number" /></label>
        <label>Pickup start *<input id="pickupStart" type="date" /></label>
        <label>Pickup end *<input id="pickupEnd" type="date" /></label>
        <button type="submit">Save Load</button>
      </form>
    </div>
  `;
}