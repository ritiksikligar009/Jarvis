# Verification Portal workflow update: Bank Statements

The following snippets update the "Bank Statements" section so it has two
side-by-side call-to-action buttons (analytics vs raw) under the header, plus
the existing Excel download button. The raw (non-analytics) path renders a
single table only.

## 1) HTML replacement (Bank Statements section)

Replace the existing Bank Statements block with:

```html
<div id="bank" class="tab-content">
  <div class="card">
    <h2>Bank Statements</h2>
    <div class="cta-row">
      <button class="btn" onclick="fetchBankStatements(true)" id="bankAnalyticsBtn">
        Load Analytical Data
      </button>
      <button class="btn btn-outline" onclick="fetchBankStatements(false)" id="bankRawBtn">
        Load Raw Data
      </button>
    </div>
    <button class="btn" onclick="downloadBankStatementsExcel()" id="downloadBankBtn" style="background: #28a745;">
      Download Excel
    </button>
    <div id="bankResult"></div>
  </div>
</div>
```

## 2) CSS additions (inside the `<style>` block)

```css
.cta-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.btn-outline {
  background: #ffffff;
  color: #667eea;
  border: 2px solid #667eea;
}
.btn-outline:hover {
  background: #f5f7ff;
}
```

## 3) JavaScript updates

### Replace `fetchBankStatements()` with a dual-mode version

```js
async function fetchBankStatements(useAnalytics) {
  const btnAnalytics = document.getElementById("bankAnalyticsBtn");
  const btnRaw = document.getElementById("bankRawBtn");
  const div = document.getElementById("bankResult");

  btnAnalytics.disabled = true;
  btnRaw.disabled = true;

  const loadingLabel = useAnalytics
    ? "Loading analytics data..."
    : "Loading raw bank data...";
  div.innerHTML = '<div class="loader"></div><div class="loading-text">' + loadingLabel + '</div>';

  try {
    const res = await fetch(
      "/webhook/verification-portal/ignosis-data?uuid=" +
        uuid +
        "&analyticsData=" +
        (useAnalytics ? "true" : "false")
    );
    const respData = await res.json();

    if (!res.ok) {
      throw new Error(respData.message || "Failed to load bank data");
    }

    if (useAnalytics) {
      // Keep the existing analytics rendering logic here (unchanged).
      // This is the current code path that uses `respData.data.analyticsData`.
    } else {
      if (respData.data) {
        div.innerHTML = renderRawBankTable(respData.data);
      } else {
        div.innerHTML = '<div class="error">No raw data found</div>';
      }
    }
  } catch (e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + "</div>";
  } finally {
    btnAnalytics.disabled = false;
    btnRaw.disabled = false;
  }
}
```

### Add raw-table helpers (place these near other helpers)

```js
function escapeHtml(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function normalizeRows(rows) {
  return rows.map((row) => {
    if (row && typeof row === "object" && !Array.isArray(row)) {
      return row;
    }
    return { value: row };
  });
}

function extractRawRows(rawData) {
  if (!rawData) return { rows: [], columns: [] };

  if (Array.isArray(rawData)) {
    const rows = normalizeRows(rawData);
    return { rows, columns: collectColumns(rows) };
  }

  const candidates = [
    rawData.allTransactions,
    rawData.transactions,
    rawData.statementTransactions,
    rawData.txns,
    rawData.data && rawData.data.allTransactions,
    rawData.data && rawData.data.transactions,
    rawData.data && rawData.data.statementTransactions,
  ];

  const firstArray = candidates.find((arr) => Array.isArray(arr) && arr.length > 0);
  if (firstArray) {
    const rows = normalizeRows(firstArray);
    return { rows, columns: collectColumns(rows) };
  }

  const rows = Object.keys(rawData).map((key) => ({
    key: key,
    value: rawData[key],
  }));
  return { rows, columns: ["key", "value"] };
}

function collectColumns(rows) {
  const colSet = new Set();
  rows.forEach((row) => {
    if (row && typeof row === "object" && !Array.isArray(row)) {
      Object.keys(row).forEach((key) => colSet.add(key));
    } else {
      colSet.add("value");
    }
  });
  return Array.from(colSet);
}

function renderRawBankTable(rawData) {
  const extracted = extractRawRows(rawData);
  const rows = extracted.rows;
  const columns = extracted.columns;

  if (!rows.length) {
    return '<div class="error">No raw data available</div>';
  }

  let h = '<table>';
  h += "<thead><tr>";
  columns.forEach((col) => {
    h += "<th>" + escapeHtml(col) + "</th>";
  });
  h += "</tr></thead><tbody>";

  rows.forEach((row) => {
    h += "<tr>";
    columns.forEach((col) => {
      let value =
        row && typeof row === "object" && !Array.isArray(row) ? row[col] : row;
      if (value && typeof value === "object") {
        value = JSON.stringify(value);
      }
      h += "<td>" + escapeHtml(value) + "</td>";
    });
    h += "</tr>";
  });

  h += "</tbody></table>";
  return h;
}
```

## 4) Button IDs updated

If you have any code that references `bankBtn`, update it to use:
- `bankAnalyticsBtn` (analytics button)
- `bankRawBtn` (raw button)
