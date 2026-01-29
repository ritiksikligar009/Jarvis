Bank Statements CTA Update (n8n Generate HTML Report node)

Overview
- Add two call-to-action sections in the Bank Statements tab:
  1) Analytical Data (existing analytics flow)
  2) Raw Statements (non-analytics payload)


1) Replace the Bank Statements HTML block with:

<div id="bank" class="tab-content">
  <div class="card">
    <h2>Bank Statements</h2>

    <div style="margin-bottom: 16px;">
      <h3 style="margin: 0 0 8px 0;">Analytical Data</h3>
      <p class="compact-summary">Summary from Ignosis analytics.</p>
      <button class="btn" onclick="fetchBankStatements()" id="bankBtn">Load Analytics</button>
      <button class="btn" onclick="downloadBankStatementsExcel()" id="downloadBankBtn" style="background: #28a745;">Download Excel</button>
      <div id="bankResult"></div>
    </div>

    <div style="margin-top: 18px;">
      <h3 style="margin: 0 0 8px 0;">Raw Statements</h3>
      <p class="compact-summary">Raw response without analytics.</p>
      <button class="btn" onclick="fetchBankStatementsRaw()" id="bankRawBtn" style="background: #17a2b8;">Load Raw Statements</button>
      <div id="bankRawResult"></div>
    </div>
  </div>
</div>


2) Add a browser-side helper and the raw statements function:

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function fetchBankStatementsRaw() {
  const btn = document.getElementById("bankRawBtn");
  const div = document.getElementById("bankRawResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading raw statement data...</div>';

  try {
    const res = await fetch("/webhook/verification-portal/ignosis-data?uuid=" + uuid + "&analyticsData=false");
    const respData = await res.json();

    if (res.ok && respData) {
      const payload = respData.data ? respData.data : respData;
      let h = '<div class="success">Raw statement data loaded successfully</div>';
      h += '<div class="dropdown" style="margin-top: 12px;">';
      h += '<div class="dropdown-header" onclick="toggleDropdown(\\'bankRawPayload\\')">';
      h += '<span><strong>Raw Payload</strong></span><span>▼</span>';
      h += '</div>';
      h += '<div class="dropdown-content open" id="bankRawPayload">';
      h += '<pre style="white-space: pre-wrap; font-size: 11px; background: white; padding: 10px; border-radius: 6px; max-height: 400px; overflow: auto;">' + escapeHtml(JSON.stringify(payload, null, 2)) + '</pre>';
      h += '</div></div>';
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load raw statements: ' + (respData.message || 'Unknown error') + '</div>';
    }
  } catch (e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}
