export function renderReceipt(state, matchId) {
  const homeLink = `
    <div class="home-link">
      <a href="#dashboard"><button>← Back to Home</button></a>
      <button id="logoutBtn">Logout</button>
    </div>
  `;

  const receipt = state.receipts.find((r) => r.matchId === matchId);
  if (!receipt) {
    return `<div class="screen"><p>No receipt found for this match.</p>${homeLink}</div>`;
  }

  return `
    <div class="screen">
      <h1>Digital Confirmation Receipt</h1>
      <div class="receipt">
        <p><strong>Contract ID:</strong> ${receipt.contractId}</p>
        <p><strong>Match ID:</strong> ${receipt.matchId}</p>
        <p><strong>Decision:</strong> ${receipt.decision}</p>
        <p><strong>Timestamp:</strong> ${new Date(receipt.timestamp).toLocaleString()}</p>
      </div>
      <a href="#tracking/${matchId}"><button>Go to Tracking</button></a>
      ${homeLink}
    </div>
  `;
}