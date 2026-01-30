const data = $input.first().json;
const holderMap = data.aaHolderMap || {};

const esc = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN');
  } catch (e) {
    return dateStr;
  }
};

let html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Verification Portal - ${esc(data.name)}</title>
<script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; font-size: 12px; }
body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f5f7fa; padding: 20px; }
.container { max-width: 1400px; margin: 0 auto; }
.header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 12px; margin-bottom: 25px; }
.header h1 { font-size: 20px; margin-bottom: 8px; }
.uuid { font-size: 11px; opacity: 0.9; font-family: monospace; }
.tabs { display: flex; gap: 8px; margin-bottom: 18px; border-bottom: 2px solid #e1e8ed; }
.tab { padding: 8px 16px; background: white; border: none; cursor: pointer; font-size: 12px; font-weight: 500; color: #666; border-radius: 8px 8px 0 0; border-bottom: 3px solid transparent; }
.tab:hover { color: #667eea; }
.tab.active { color: #667eea; border-bottom-color: #667eea; }
.tab-content { display: none; }
.tab-content.active { display: block; }
.card { background: white; border-radius: 10px; padding: 15px; margin-bottom: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
.card h2 { font-size: 15px; color: #2c3e50; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #f0f0f0; }
.info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 15px; }
.info-item { padding: 6px 0; }
.info-label { font-size: 10px; color: #666; font-weight: 500; margin-bottom: 3px; text-transform: uppercase; }
.info-value { font-size: 12px; color: #2c3e50; font-weight: 500; }
.btn { padding: 7px 14px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 500; margin-right: 8px; margin-bottom: 8px; }
.btn:hover { background: #5568d3; }
.btn:disabled { background: #ccc; cursor: not-allowed; }
.dropdown { margin-top: 8px; padding: 12px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #667eea; }
.dropdown-header { cursor: pointer; font-weight: 600; color: #667eea; display: flex; justify-content: space-between; padding: 6px; }
.dropdown-content { display: none; margin-top: 8px; }
.dropdown-content.open { display: block; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
table th { background: #f8f9fa; padding: 3px 5px; text-align: left; font-size: 10px; font-weight: 600; color: #666; text-transform: uppercase; }
table td { padding: 3px 5px; border-bottom: 1px solid #f0f0f0; font-size: 11px; }
table tbody tr[onclick]:hover { background: #f8f9fa; cursor: pointer; }
.loader { border: 3px solid #f3f3f3; border-top: 3px solid #667eea; border-radius: 50%; width: 35px; height: 35px; animation: spin 1s linear infinite; margin: 15px auto; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.loading-text { text-align: center; color: #666; margin-top: 12px; font-size: 11px; }
.error { background: #fee; color: #c33; padding: 10px; border-radius: 8px; border-left: 4px solid #c33; margin: 12px 0; font-size: 11px; }
.success { background: #efe; color: #3c3; padding: 10px; border-radius: 8px; border-left: 4px solid #3c3; margin: 12px 0; font-size: 11px; }
.badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600; text-transform: uppercase; }
.badge.success { background: #d4edda; color: #155724; }
.badge.warning { background: #fff3cd; color: #856404; }
.badge.danger { background: #f8d7da; color: #721c24; }
.badge.info { background: #d1ecf1; color: #0c5460; }
.image-container { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 18px; }
.image-container img { max-width: 280px; border-radius: 8px; }
h3 { font-size: 13px; color: #2c3e50; margin-top: 15px; margin-bottom: 8px; font-weight: 600; }
.compact-summary { font-size: 11px; color: #666; margin: 8px 0; }
.holder-info { margin-bottom: 10px; padding: 8px; background: white; border-radius: 4px; border-left: 3px solid #667eea; }
</style>
</head>
<body>

<div class="container">
<div class="header">
  <h1>🔍 Verification Portal</h1>
  <div class="uuid">UUID: ${esc(data.uuid)}</div>
</div>

<div class="tabs">
  <button class="tab active" onclick="showTab('overview')">Overview</button>
  <button class="tab" onclick="showTab('vkyc')">Video KYC</button>
  <button class="tab" onclick="showTab('bank')">Bank Statements</button>
  <button class="tab" onclick="showTab('bureau')">Bureau Reports</button>
  <button class="tab" onclick="showTab('risk')">Risk Policy</button>
</div>

<div id="overview" class="tab-content active">
  <div class="card">
    <h2>👤 User Details</h2>
    <div class="info-grid">
      <div class="info-item"><div class="info-label">Aadhaar Name</div><div class="info-value">${esc(data.poaName || data.name)}</div></div>
      <div class="info-item"><div class="info-label">Mobile</div><div class="info-value">${esc(data.mobile)}</div></div>
      <div class="info-item"><div class="info-label">Status</div><div class="info-value">${esc(data.applicationStatus)}</div></div>
      <div class="info-item"><div class="info-label">Start Date</div><div class="info-value">${esc(data.applicationCreatedAt)}</div></div>
      <div class="info-item"><div class="info-label">DOB</div><div class="info-value">${esc(data.dateOfBirth)}</div></div>
      <div class="info-item"><div class="info-label">PAN</div><div class="info-value">${esc(data.panNumber)}</div></div>
      <div class="info-item"><div class="info-label">Gender</div><div class="info-value">${esc(data.gender)}</div></div>
      <div class="info-item"><div class="info-label">Father's Name</div><div class="info-value">${esc(data.poaFatherName)}</div></div>
      <div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Aadhaar Address</div><div class="info-value">${esc(data.poaAddress)}</div></div>
      <div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Current Address</div><div class="info-value">${esc(data.currentAddress)} ${esc(data.currentCity)} ${esc(data.currentState)} ${esc(data.currentPinCode)}</div></div>
      <div class="info-item"><div class="info-label">vKYC Latitude</div><div class="info-value">${esc(data.vkycLatitude)}</div></div>
      <div class="info-item"><div class="info-label">vKYC Longitude</div><div class="info-value">${esc(data.vkycLongitude)}</div></div>
    </div>
  </div>

  <div class="card">
    <h2>🏢 Business Details</h2>
    <div class="info-grid">
      <div class="info-item"><div class="info-label">Business Name</div><div class="info-value">${esc(data.businessName)}</div></div>
      <div class="info-item"><div class="info-label">Category</div><div class="info-value">${esc(data.businessCategory)}</div></div>
      <div class="info-item"><div class="info-label">Annual Income</div><div class="info-value">${esc(data.annualIncome)}</div></div>
      <div class="info-item"><div class="info-label">Annual Turnover</div><div class="info-value">${esc(data.annualTurnover)}</div></div>
      <div class="info-item"><div class="info-label">Loan Amount</div><div class="info-value">${esc(data.loanAmount)}</div></div>
      <div class="info-item"><div class="info-label">Loan Purpose</div><div class="info-value">${esc(data.loanPurpose)}</div></div>`;

if (data.businessRegisteredAddress) {
  const regAddr = data.businessRegisteredAddress;
  const regAddrStr = [regAddr.addressLine1, regAddr.city, regAddr.state, regAddr.country, regAddr.pinCode].filter(a => a).join(', ');
  if (regAddrStr) {
    html += `<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Registered Business Address</div><div class="info-value">${esc(regAddrStr)}</div></div>`;
  }
}

if (data.businessPresentAddress) {
  const presAddr = data.businessPresentAddress;
  const presAddrStr = [presAddr.addressLine1, presAddr.city, presAddr.state, presAddr.country, presAddr.pinCode].filter(a => a).join(', ');
  if (presAddrStr) {
    html += `<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Present Business Address</div><div class="info-value">${esc(presAddrStr)}</div></div>`;
  }
}

html += `
    </div>`;

if (data.businessImages && data.businessImages.length > 0) {
  html += `
    <div style="margin-top: 18px;">
      <h3>Business Documents</h3>
      <div style="display: flex; flex-direction: column; gap: 12px;">`;
  
  const businessDocs = [];
  data.businessImages.forEach(img => {
    if (img.documentId) {
      businessDocs.push({ id: esc(img.documentId), type: esc(img.documentType || 'Document'), verified: img.verified || false });
      const verifiedBadge = img.verified ? '<span class="badge success" style="margin-left: 8px; font-size: 9px;">✓ Verified</span>' : '<span class="badge warning" style="margin-left: 8px; font-size: 9px;">Unverified</span>';
      html += `
        <div style="padding: 12px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #667eea;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 11px; color: #666; font-weight: 600;">${esc(img.documentType || 'Document')}:</span>
            <a href="#" id="business-doc-link-${esc(img.documentId)}" target="_blank" rel="noopener noreferrer" style="color: #667eea; font-size: 12px; text-decoration: none; font-weight: 500;">Loading...</a>
            ${verifiedBadge}
            <span id="business-doc-status-${esc(img.documentId)}" style="font-size: 11px; color: #999; margin-left: 8px;">⏳</span>
          </div>
        </div>`;
    }
  });
  
  html += `
      </div>
    </div>
    <script>
      (function() {
        const businessDocuments = ${JSON.stringify(businessDocs)};
        const userUuid = '${esc(data.uuid)}';
        
        businessDocuments.forEach(function(doc) {
          const linkEl = document.getElementById('business-doc-link-' + doc.id);
          const statusEl = document.getElementById('business-doc-status-' + doc.id);
          
          fetch('/webhook/verification-portal/document?documentId=' + doc.id + '&uuid=' + userUuid)
            .then(function(res) { return res.json(); })
            .then(function(data) {
              if (data.success && data.data && data.data.url) {
                linkEl.href = data.data.url;
                linkEl.textContent = '📄 View Document';
                linkEl.style.textDecoration = 'underline';
                statusEl.textContent = '✓';
                statusEl.style.color = '#28a745';
              } else {
                linkEl.textContent = 'Failed to load';
                linkEl.style.color = '#c33';
                linkEl.style.cursor = 'not-allowed';
                linkEl.onclick = function(e) { e.preventDefault(); };
                statusEl.textContent = '✗';
                statusEl.style.color = '#c33';
              }
            })
            .catch(function(e) {
              console.error('Failed to load business document:', e);
              linkEl.textContent = 'Error loading';
              linkEl.style.color = '#c33';
              linkEl.style.cursor = 'not-allowed';
              linkEl.onclick = function(e) { e.preventDefault(); };
              statusEl.textContent = '✗';
              statusEl.style.color = '#c33';
            });
        });
      })();
    </script>`;
}

html += `
  </div>`;

if (data.gstNumber) {
  html += `
  <div class="card">
    <h2>📋 GST Details</h2>
    <div class="info-grid">
      <div class="info-item"><div class="info-label">GST Number</div><div class="info-value">${esc(data.gstNumber)}</div></div>
      <div class="info-item"><div class="info-label">Legal Name of Business</div><div class="info-value">${esc(data.gstBusinessName)}</div></div>
      <div class="info-item"><div class="info-label">Trade Name of Business</div><div class="info-value">${esc(data.gstTradeName)}</div></div>
      <div class="info-item"><div class="info-label">Status</div><div class="info-value"><span class="badge success">${esc(data.gstStatus)}</span></div></div>
      <div class="info-item"><div class="info-label">Registration Date</div><div class="info-value">${formatDate(data.gstRegistrationDate)}</div></div>
      <div class="info-item"><div class="info-label">Constitution</div><div class="info-value">${esc(data.gstConstitution)}</div></div>`;
  
  if (data.gstTurnoverRange && (data.gstTurnoverRange.minimum || data.gstTurnoverRange.maximum)) {
    const turnoverStr = `₹${parseFloat(data.gstTurnoverRange.minimum || 0).toLocaleString('en-IN')} - ₹${parseFloat(data.gstTurnoverRange.maximum || 0).toLocaleString('en-IN')}`;
    html += `<div class="info-item"><div class="info-label">Turnover Range</div><div class="info-value">${turnoverStr}</div></div>`;
  }
  
  if (data.gstAnnualAggregateTurnover) {
    html += `<div class="info-item"><div class="info-label">Annual Aggregate Turnover</div><div class="info-value">${esc(data.gstAnnualAggregateTurnover)}</div></div>`;
  }
  
  html += `<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Business Address</div><div class="info-value">${esc(data.gstBusinessAddress)}</div></div>`;
  
  if (data.gstRegistrationNames && data.gstRegistrationNames.length > 0) {
    html += `<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Registration Name(s)</div><div class="info-value">${data.gstRegistrationNames.map(n => esc(n)).join(', ')}</div></div>`;
  }
  
  html += `
    </div>`;
    
  if (data.gstBusinessDetails && data.gstBusinessDetails.length > 0) {
    html += `
    <div style="margin-top: 12px;">
      <div class="dropdown">
        <div class="dropdown-header" onclick="toggleDropdown('gstBusinessDetails')">
          <span><strong>Business Activities</strong> (${data.gstBusinessDetails.length} items)</span><span>▼</span>
        </div>
        <div class="dropdown-content" id="gstBusinessDetails">
          <table style="margin-top: 5px; background: white;"><thead><tr>
            <th>HSN Code</th><th>Description</th>
          </tr></thead><tbody>`;
    
    data.gstBusinessDetails.forEach(item => {
      html += `<tr><td>${esc(item.hsnCode)}</td><td>${esc(item.description)}</td></tr>`;
    });
    
    html += `</tbody></table>
        </div>
      </div>
    </div>`;
  }
  
  if (data.gstFilingStatus && data.gstFilingStatus.length > 0) {
    html += `
    <div style="margin-top: 8px;">
      <div class="dropdown">
        <div class="dropdown-header" onclick="toggleDropdown('gstFilingStatus')">
          <span><strong>Filing History</strong> (${data.gstFilingStatus.length} records)</span><span>▼</span>
        </div>
        <div class="dropdown-content" id="gstFilingStatus">
          <table style="margin-top: 5px; background: white;"><thead><tr>
            <th>Month</th><th>Type</th><th>Status</th><th>Date</th><th>Method</th>
          </tr></thead><tbody>`;
    
    data.gstFilingStatus.forEach(filing => {
      const statusClass = filing.gstStatus === 'Filed' ? 'success' : 'warning';
      html += `<tr>
        <td>${esc(filing.monthOfFiling)} ${esc(filing.filingYear)}</td>
        <td>${esc(filing.gstType)}</td>
        <td><span class="badge ${statusClass}">${esc(filing.gstStatus)}</span></td>
        <td>${formatDate(filing.dateOfFiling)}</td>
        <td>${esc(filing.methodOfFilling)}</td>
      </tr>`;
    });
    
    html += `</tbody></table>
        </div>
      </div>
    </div>`;
  }
  
  html += `</div>`;
}

if (data.udyamNumber) {
  html += `
  <div class="card">
    <h2>🏭 Udyam Details</h2>
    <p style="margin-bottom: 8px; color: #666; font-size: 11px;">Udyam Number: <strong>${esc(data.udyamNumber)}</strong></p>
    <button class="btn" onclick="fetchUdyamDetails()" id="udyamBtn">📥 Load Udyam Details</button>
    <div id="udyamResult"></div>
  </div>`;
}

html += `</div>

<div id="vkyc" class="tab-content">
  <div class="card">
    <h2>🎥 Video KYC</h2>`;

if (!data.hasVkycSession) {
  html += `
    <div style="padding: 20px; text-align: center; color: #666;">
      <p style="font-size: 14px;">⚠️ No vKYC session found for this user</p>
    </div>`;
} else {
  html += `
    <div class="info-grid" style="margin-bottom: 18px;">
      <div class="info-item"><div class="info-label">Status</div><div class="info-value"><span class="badge success">${esc(data.vkycStatus)}</span></div></div>
      <div class="info-item"><div class="info-label">Product Flow</div><div class="info-value">${esc(data.vkycProductFlow)}</div></div>
      <div class="info-item"><div class="info-label">Rejection Reason</div><div class="info-value">${esc(data.vkycRejectionReason)}</div></div>
      <div class="info-item"><div class="info-label">Review Status</div><div class="info-value"><span class="badge info">${esc(data.vkycReviewStatus)}</span></div></div>
      <div class="info-item"><div class="info-label">Session Started</div><div class="info-value">${formatDate(data.vkycSessionStartedAt)}</div></div>
      <div class="info-item"><div class="info-label">Session Ended</div><div class="info-value">${formatDate(data.vkycSessionEndedAt)}</div></div>
      <div class="info-item"><div class="info-label">Agent Name</div><div class="info-value">${esc(data.vkycAgentName)}</div></div>
      <div class="info-item"><div class="info-label">Reviewer Name</div><div class="info-value">${esc(data.vkycReviewerName)}</div></div>
      <div class="info-item"><div class="info-label">Latitude</div><div class="info-value">${esc(data.vkycLatitude)}</div></div>
      <div class="info-item"><div class="info-label">Longitude</div><div class="info-value">${esc(data.vkycLongitude)}</div></div>
      <div class="info-item"><div class="info-label">City</div><div class="info-value">${esc(data.vkycCity)}</div></div>
      <div class="info-item"><div class="info-label">Liveness Status</div><div class="info-value"><span class="badge ${data.vkycLivenessStatus ? 'success' : 'danger'}">${data.vkycLivenessStatus ? 'Passed' : 'Failed'}</span></div></div>
      <div class="info-item"><div class="info-label">PAN Face Match Score</div><div class="info-value">${esc(data.vkycPanFaceMatchScore)}%</div></div>
      <div class="info-item"><div class="info-label">Aadhaar Face Match Score</div><div class="info-value">${esc(data.vkycAadhaarFaceMatchScore)}%</div></div>
    </div>`;

  if (data.vkycRecordingUrl) {
    html += `
    <div style="margin-top: 18px;">
      <h3>Video Recording</h3>
      <video controls style="max-width: 100%; border-radius: 8px; margin-top: 8px;">
        <source src="${data.vkycRecordingUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
      <p style="margin-top: 8px; font-size: 11px; color: #666;"><a href="${data.vkycRecordingUrl}" target="_blank" style="color: #667eea;">📥 Download Video</a></p>
    </div>`;
  }

  if (data.allVkycSessions && data.allVkycSessions.length > 0) {
    html += `
    <div style="margin-top: 18px;">
      <h3>All vKYC Sessions (${data.allVkycSessions.length})</h3>`;
    
    data.allVkycSessions.forEach((session, idx) => {
      const statusClass = session.status === 'APPROVED' ? 'success' : session.status === 'REJECTED' ? 'danger' : 'warning';
      const isFirst = idx === 0;
      
      // Get detailed session data
      const sessionDetail = data.allVkycSessionDetails && data.allVkycSessionDetails[idx] ? data.allVkycSessionDetails[idx].data : null;
      
      html += `
      <div class="dropdown" style="margin-top: 8px;">
        <div class="dropdown-header" onclick="toggleDropdown('vkyc_session_${idx}')">
          <span><strong>Session ${idx + 1}</strong> - ${formatDate(session.sessionStartedAt)} - <span class="badge ${statusClass}">${esc(session.status)}</span> ${session.productFlow ? '(' + esc(session.productFlow) + ')' : ''}</span>
          <span>▼</span>
        </div>
        <div class="dropdown-content ${isFirst ? 'open' : ''}" id="vkyc_session_${idx}">
          <div style="padding: 12px;">`;
      
      if (sessionDetail) {
        const sessionStatusClass = sessionDetail.vkycStatus === 'APPROVED' ? 'success' : sessionDetail.vkycStatus === 'REJECTED' ? 'danger' : 'warning';
        html += `
            <div class="info-grid" style="margin-top: 12px;">
              <div class="info-item"><div class="info-label">Status</div><div class="info-value"><span class="badge ${sessionStatusClass}">${esc(sessionDetail.vkycStatus || 'N/A')}</span></div></div>
              <div class="info-item"><div class="info-label">Product Flow</div><div class="info-value">${esc(sessionDetail.productFlow || 'N/A')}</div></div>
              <div class="info-item"><div class="info-label">Agent Name</div><div class="info-value">${esc(sessionDetail.agentName || 'N/A')}</div></div>
              <div class="info-item"><div class="info-label">Reviewer Name</div><div class="info-value">${esc(sessionDetail.reviewerName || 'N/A')}</div></div>
              <div class="info-item"><div class="info-label">Review Status</div><div class="info-value">${esc(sessionDetail.reviewStatus || 'N/A')}</div></div>
              <div class="info-item"><div class="info-label">Session Started</div><div class="info-value">${sessionDetail.sessionStartedAt ? formatDate(sessionDetail.sessionStartedAt) : 'N/A'}</div></div>
              <div class="info-item"><div class="info-label">Session Ended</div><div class="info-value">${sessionDetail.sessionEndedAt ? formatDate(sessionDetail.sessionEndedAt) : 'N/A'}</div></div>
              <div class="info-item"><div class="info-label">City</div><div class="info-value">${esc(sessionDetail.city || 'N/A')}</div></div>`;
        
        // Show rejection reason if present
        if (sessionDetail.rejectionReason) {
          html += `
              <div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Rejection Reason</div><div class="info-value" style="color: #721c24; font-weight: 600;">${esc(sessionDetail.rejectionReason)}</div></div>`;
        }
        
        // Show decline reasons if present
        if (sessionDetail.declineReasons && sessionDetail.declineReasons.length > 0) {
          html += `
              <div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Decline Reasons</div><div class="info-value" style="color: #721c24;">${sessionDetail.declineReasons.map(r => esc(r)).join(', ')}</div></div>`;
        }
        
        html += `
            </div>`;
        
        if (sessionDetail.recordingUrl) {
          html += `
            <div style="margin-top: 15px;">
              <h3 style="font-size: 12px;">Video Recording</h3>
              <video controls style="max-width: 100%; max-height: 300px; border-radius: 8px; margin-top: 8px;">
                <source src="${sessionDetail.recordingUrl}" type="video/mp4">
                Your browser does not support the video tag.
              </video>
              <p style="margin-top: 8px; font-size: 11px; color: #666;"><a href="${sessionDetail.recordingUrl}" target="_blank" style="color: #667eea;">📥 Download Video</a></p>
            </div>`;
        }
      } else {
        html += `<p style="font-size: 11px; color: #666;">No detailed session data available</p>`;
      }
      
      html += `
          </div>
        </div>
      </div>`;
    });
    
    html += `
    </div>`;
  }
}

if (data.vkycPanCardUrl || data.vkycSelfieUrl || data.vkycAadhaarImageUrl) {
  html += '<div class="image-container">';
  if (data.vkycPanCardUrl) html += `<div><h3>PAN Card</h3><img src="${data.vkycPanCardUrl}" alt="PAN"></div>`;
  if (data.vkycSelfieUrl) html += `<div><h3>Selfie</h3><img src="${data.vkycSelfieUrl}" alt="Selfie"></div>`;
  if (data.vkycAadhaarImageUrl) html += `<div><h3>Aadhaar Photo</h3><img src="${data.vkycAadhaarImageUrl}" alt="Aadhaar"></div>`;
  html += '</div>';
}

html += `
  </div>
</div>

<div id="bank" class="tab-content">
  <div class="card">
    <h2>🏦 Bank Statements</h2>

    <div style="margin-bottom: 16px;">
      <h3 style="margin: 0 0 8px 0;">Analytical Data</h3>
      <p class="compact-summary">Summary from Ignosis analytics.</p>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <button class="btn" onclick="fetchBankStatementsRaw()" id="bankRawBtn" style="background: #17a2b8;">📥 Load Raw Statements</button>
        <button class="btn" onclick="fetchBankStatements()" id="bankBtn">📥 Load Analytics</button>
        <button class="btn" onclick="downloadBankStatementsExcel()" id="downloadBankBtn" style="background: #28a745;">📊 Download Excel</button>
      </div>
      <div id="bankResult"></div>
    </div>

    <div style="margin-top: 18px;">
      <h3 style="margin: 0 0 8px 0;">Raw Statements</h3>
      <p class="compact-summary">Raw response without analytics.</p>
      <div id="bankRawResult"></div>
    </div>
  </div>
</div>

<div id="bureau" class="tab-content">
  <div class="card">
    <h2>📊 Bureau Reports</h2>
    <p style="font-size: 11px; color: #666; margin-bottom: 12px;">Click on a bureau button to load the complete credit report with tradelines, enquiry history, and more.</p>
    <button class="btn" onclick="fetchCRIFReport()" id="crifBtn" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">📥 Load CRIF Report</button>
    <button class="btn" onclick="fetchCIBILReport()" id="cibilBtn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">📥 Load CIBIL Report</button>
    <div id="crifResult" style="margin-top: 15px;"></div>
    <div id="cibilResult" style="margin-top: 15px;"></div>
  </div>
</div>

<div id="risk" class="tab-content">
  <div class="card">
    <h2>⚠️ Risk Policy Evaluation</h2>
    <button class="btn" onclick="fetchRiskPolicy()" id="riskBtn">📊 Run Risk Policy</button>
    <button class="btn" onclick="approveWorkflow()" id="approveBtn" style="background: #28a745; display: none; margin-left: 8px;">✅ Approve & Retrigger Workflow</button>
    <div id="riskResult"></div>
  </div>
</div>

</div>

<script>
const uuid = "${esc(data.uuid)}";
const udyamNumber = "${esc(data.udyamNumber)}";
const aaHolderMap = ${JSON.stringify(holderMap)};
const applicationId = "${esc(data.applicationId)}";
const applicationStatus = "${esc(data.applicationStatus)}";
const userAnnualTurnover = "${esc(data.annualTurnover)}";
const overviewAnnualTurnover = "${esc(data.annualTurnover)}";
const allVkycSessions = ${JSON.stringify(data.allVkycSessions || [])};
const allVkycSessionDetails = ${JSON.stringify(data.allVkycSessionDetails || [])};

function showTab(name) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
  event.target.classList.add("active");
  document.getElementById(name).classList.add("active");
}

function toggleDropdown(id) {
  const el = document.getElementById(id);
  if (el.tagName === 'TR') {
    el.style.display = el.style.display === 'none' ? 'table-row' : 'none';
  } else {
    el.classList.toggle("open");
  }
}

function showCrifTab(tab) {
  const tab12m = document.getElementById('crifTab12m');
  const tabAll = document.getElementById('crifTabAll');
  const content12m = document.getElementById('crifContent12m');
  const contentAll = document.getElementById('crifContentAll');
  
  if (tab === 'crif12m') {
    tab12m.style.color = '#667eea';
    tab12m.style.borderBottomColor = '#667eea';
    tabAll.style.color = '#666';
    tabAll.style.borderBottomColor = 'transparent';
    content12m.style.display = 'block';
    contentAll.style.display = 'none';
  } else {
    tabAll.style.color = '#667eea';
    tabAll.style.borderBottomColor = '#667eea';
    tab12m.style.color = '#666';
    tab12m.style.borderBottomColor = 'transparent';
    contentAll.style.display = 'block';
    content12m.style.display = 'none';
  }
}

function showCibilTab(tab) {
  const tab12m = document.getElementById('cibilTab12m');
  const tabAll = document.getElementById('cibilTabAll');
  const content12m = document.getElementById('cibilContent12m');
  const contentAll = document.getElementById('cibilContentAll');
  
  if (tab === 'cibil12m') {
    tab12m.style.color = '#667eea';
    tab12m.style.borderBottomColor = '#667eea';
    tabAll.style.color = '#666';
    tabAll.style.borderBottomColor = 'transparent';
    content12m.style.display = 'block';
    contentAll.style.display = 'none';
  } else {
    tabAll.style.color = '#667eea';
    tabAll.style.borderBottomColor = '#667eea';
    tab12m.style.color = '#666';
    tab12m.style.borderBottomColor = 'transparent';
    contentAll.style.display = 'block';
    content12m.style.display = 'none';
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatRawValue(value) {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function renderRawTable(data) {
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return '<table><thead><tr><th>Value</th></tr></thead><tbody><tr><td>No data</td></tr></tbody></table>';
    }
    const isObjectRows = data.every(row => row && typeof row === 'object' && !Array.isArray(row));
    if (isObjectRows) {
      const columns = [];
      data.forEach(row => {
        Object.keys(row).forEach(key => {
          if (!columns.includes(key)) columns.push(key);
        });
      });
      let tableHtml = '<table><thead><tr>';
      columns.forEach(col => {
        tableHtml += '<th>' + escapeHtml(col) + '</th>';
      });
      tableHtml += '</tr></thead><tbody>';
      data.forEach(row => {
        tableHtml += '<tr>';
        columns.forEach(col => {
          const cellValue = formatRawValue(row[col]);
          tableHtml += '<td>' + escapeHtml(cellValue) + '</td>';
        });
        tableHtml += '</tr>';
      });
      tableHtml += '</tbody></table>';
      return tableHtml;
    }
    let simpleTable = '<table><thead><tr><th>#</th><th>Value</th></tr></thead><tbody>';
    data.forEach((value, index) => {
      simpleTable += '<tr><td>' + (index + 1) + '</td><td>' + escapeHtml(formatRawValue(value)) + '</td></tr>';
    });
    simpleTable += '</tbody></table>';
    return simpleTable;
  }

  if (data && typeof data === 'object') {
    const entries = Object.entries(data);
    if (entries.length === 0) {
      return '<table><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody><tr><td colspan="2">No data</td></tr></tbody></table>';
    }
    let tableHtml = '<table><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>';
    entries.forEach(([key, value]) => {
      tableHtml += '<tr><td>' + escapeHtml(key) + '</td><td>' + escapeHtml(formatRawValue(value)) + '</td></tr>';
    });
    tableHtml += '</tbody></table>';
    return tableHtml;
  }

  return '<table><thead><tr><th>Value</th></tr></thead><tbody><tr><td>' + escapeHtml(formatRawValue(data)) + '</td></tr></tbody></table>';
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
      const tableHtml = renderRawTable(payload);
      let h = '<div class="success">✅ Raw statement data loaded successfully</div>';
      h += '<div class="dropdown" style="margin-top: 12px;">';
      h += '<div class="dropdown-header" onclick="toggleDropdown(\\'bankRawPayload\\')">';
      h += '<span><strong>Raw Payload</strong></span><span>▼</span>';
      h += '</div>';
      h += '<div class="dropdown-content open" id="bankRawPayload">';
      h += '<div style="max-height: 400px; overflow: auto;">' + tableHtml + '</div>';
      h += '</div></div>';
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load raw statements: ' + (respData.message || 'Unknown error') + '</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function fetchBankStatements() {
  const btn = document.getElementById("bankBtn");
  const div = document.getElementById("bankResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading Ignosis Analytics Data...</div>';
  
  try {
    const res = await fetch("/webhook/verification-portal/ignosis-data?uuid=" + uuid + "&analyticsData=true");
    const respData = await res.json();
    
    if (res.ok && respData.data && respData.data.analyticsData) {
      // analyticsData is an array - get first element
      const analyticsDataArr = respData.data.analyticsData;
      const analyticsData = Array.isArray(analyticsDataArr) ? analyticsDataArr[0] : analyticsDataArr;
      
      if (!analyticsData) {
        div.innerHTML = '<div class="error">No analytics data found in response</div>';
        return;
      }
      
      const allTransactions = analyticsData.allTransactions || [];
      const accountProfiles = analyticsData.accountProfiles || [];
      
      // Create a map of linkedAccRef to account profile for quick lookup
      // accountProfiles structure: { Account: { acctype, linkedAccRef, number, bank }, Holders: {...}, summary: {...} }
      const accountProfileMap = {};
      accountProfiles.forEach(profile => {
        const acct = profile.Account || {};
        if (acct.linkedAccRef) {
          accountProfileMap[acct.linkedAccRef] = {
            accType: acct.acctype || profile.summary?.Type || 'N/A',
            accountNumber: acct.number || 'N/A',
            bank: acct.bank || 'N/A',
            ifsc: profile.summary?.ifsc || 'N/A',
            branch: profile.summary?.branch || 'N/A',
            currentBalance: profile.summary?.CurrentBalance || 0,
            openingDate: profile.summary?.openingDate || 'N/A',
            holders: profile.Holders?.Holder || []
          };
        }
      });
      
      // Group transactions by bank and account
      const bankAccountMap = {};
      allTransactions.forEach(txn => {
        const bankName = txn.bank || 'attach Bank';
        const accountNum = txn.account || 'Unknown';
        const linkedAccRef = txn.linkedAccRef || '';
        const accountKey = bankName + '|' + accountNum + '|' + linkedAccRef;
        
        if (!bankAccountMap[bankName]) {
          bankAccountMap[bankName] = {};
        }
        if (!bankAccountMap[bankName][accountKey]) {
          const profile = accountProfileMap[linkedAccRef] || {};
          bankAccountMap[bankName][accountKey] = {
            accountNum: accountNum,
            linkedAccRef: linkedAccRef,
            accType: profile.accType || 'N/A',
            ifsc: profile.ifsc || 'N/A',
            branch: profile.branch || 'N/A',
            openingDate: profile.openingDate || 'N/A',
            holders: profile.holders || [],
            transactions: [],
            latestBalance: parseFloat(profile.currentBalance) || 0
          };
        }
        bankAccountMap[bankName][accountKey].transactions.push(txn);
        // Track latest balance from most recent transaction
        if (txn.balance !== undefined && txn.balance !== null) {
          bankAccountMap[bankName][accountKey].latestBalance = parseFloat(txn.balance) || 0;
        }
      });
      
      // Count totals
      let totalAccounts = 0;
      let totalTransactions = allTransactions.length;
      const bankNames = Object.keys(bankAccountMap).sort();
      bankNames.forEach(bankName => {
        totalAccounts += Object.keys(bankAccountMap[bankName]).length;
      });
      
      let h = '<div class="success">✅ Ignosis Analytics Data loaded successfully</div>';
      h += '<p class="compact-summary">Banks: ' + bankNames.length + ' | Accounts: ' + totalAccounts + ' | Transactions: ' + totalTransactions + '</p>';
      
      // Store processed data globally for Excel download
      window.ignosisProcessedData = bankAccountMap;
      window.ignosisAccountProfileMap = accountProfileMap;
      
      bankNames.forEach((bankName, bankIdx) => {
        const accounts = Object.values(bankAccountMap[bankName]);
        
        h += '<h3>' + bankName + ' (' + accounts.length + ' account' + (accounts.length !== 1 ? 's' : '') + ')</h3>';
        h += '<table><thead><tr>';
        h += '<th>Account Number</th><th>Type</th><th>Opened</th><th>Balance</th><th>IFSC</th><th>Txns</th>';
        h += '</tr></thead><tbody>';
        
        accounts.forEach((account, accIdx) => {
          const balance = account.latestBalance ? '₹' + parseFloat(account.latestBalance).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : 'N/A';
          const txnCount = account.transactions.length;
          const openedDate = account.openingDate && account.openingDate !== 'N/A' ? new Date(account.openingDate).toLocaleDateString('en-IN') : 'N/A';
          
          h += '<tr onclick="toggleDropdown(\\'bank_' + bankIdx + '_acc_' + accIdx + '\\')">';
          h += '<td style="font-weight: 600; font-family: monospace;">' + account.accountNum + '</td>';
          h += '<td><span class="badge ' + (account.accType === 'SAVINGS' ? 'info' : account.accType === 'CURRENT' ? 'success' : 'warning') + '">' + account.accType + '</span></td>';
          h += '<td style="white-space: nowrap;">' + openedDate + '</td>';
          h += '<td>' + balance + '</td>';
          h += '<td style="font-size: 10px;">' + (account.ifsc || 'N/A') + '</td>';
          h += '<td>' + txnCount + '</td>';
          h += '</tr>';
          
          h += '<tr id="bank_' + bankIdx + '_acc_' + accIdx + '" style="display: none;"><td colspan="6" style="padding: 0;">';
          h += '<div style="padding: 8px; background: #f8f9fa;">';
          
          // Show account holder info if available
          if (account.holders && account.holders.length > 0) {
            h += '<div class="holder-info" style="margin-bottom: 10px;">';
            h += '<strong style="font-size: 11px; display: block; margin-bottom: 5px;">👤 Account Holder Information:</strong>';
            account.holders.forEach((holder, hIdx) => {
              h += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; font-size: 11px; padding: 5px; background: white; border-radius: 4px; margin-bottom: 5px;">';
              h += '<div><span style="color: #666;">Name:</span> <strong>' + (holder.name || 'N/A') + '</strong></div>';
              h += '<div><span style="color: #666;">PAN:</span> <strong>' + (holder.PAN || 'N/A') + '</strong></div>';
              h += '<div><span style="color: #666;">DOB:</span> <strong>' + (holder.Dob || 'N/A') + '</strong></div>';
              h += '<div><span style="color: #666;">Mobile:</span> <strong>' + (holder.mobile || 'N/A') + '</strong></div>';
              if (holder.email) h += '<div><span style="color: #666;">Email:</span> <strong>' + holder.email + '</strong></div>';
              h += '</div>';
            });
            h += '<div style="font-size: 10px; color: #666; margin-top: 5px;">Branch: ' + (account.branch || 'N/A') + '</div>';
            h += '</div>';
          }
          
          if (account.transactions && account.transactions.length > 0) {
            // Sort transactions by valueDate descending
            const txns = account.transactions.sort((a, b) => new Date(b.valueDate || 0) - new Date(a.valueDate || 0));
            
            h += '<strong style="font-size: 11px; display: block; margin-top: 10px;">💳 Transactions (' + txns.length + '):</strong>';
            h += '<div style="overflow-x: auto;">';
            h += '<table style="margin-top: 5px; background: white; min-width: 1200px;"><thead><tr>';
            h += '<th>Date</th><th>Type</th><th>Amount</th><th>Balance</th><th>Mode</th><th>Category</th><th>Subcategory</th><th>Counter Party</th><th style="min-width: 400px;">Narration</th>';
            h += '</tr></thead><tbody>';
            
            txns.forEach(txn => {
              const txnDate = txn.valueDate ? new Date(txn.valueDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A';
              const txnAmt = txn.amount ? '₹' + parseFloat(txn.amount).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : 'N/A';
              const txnBalance = txn.balance ? '₹' + parseFloat(txn.balance).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : 'N/A';
              const txnType = (txn.type || 'N/A').toUpperCase();
              const typeClass = txnType === 'CREDIT' ? 'success' : txnType === 'DEBIT' ? 'danger' : 'info';
              
              h += '<tr>';
              h += '<td style="white-space: nowrap;">' + txnDate + '</td>';
              h += '<td><span class="badge ' + typeClass + '">' + txnType + '</span></td>';
              h += '<td style="white-space: nowrap;">' + txnAmt + '</td>';
              h += '<td style="white-space: nowrap;">' + txnBalance + '</td>';
              h += '<td>' + (txn.paymentMode || 'N/A') + '</td>';
              h += '<td>' + (txn.category || 'N/A') + '</td>';
              h += '<td>' + (txn.subcategory || 'N/A') + '</td>';
              h += '<td>' + (txn.counterParty || 'N/A') + '</td>';
              h += '<td style="min-width: 400px; word-wrap: break-word;" title="' + (txn.naration || txn.narration || '').replace(/\"/g, '&quot;') + '">' + (txn.naration || txn.narration || 'N/A') + '</td>';
              h += '</tr>';
            });
            
            h += '</tbody></table>';
            h += '</div>';
          } else {
            h += '<p style="font-size: 11px; margin-top: 10px;">No transactions available</p>';
          }
          
          h += '</div></td></tr>';
        });
        
        h += '</tbody></table>';
      });
      
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load Ignosis data: ' + (respData.message || 'No analytics data found') + '</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function fetchUdyamDetails() {
  const btn = document.getElementById("udyamBtn");
  const div = document.getElementById("udyamResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading...</div>';
  
  try {
    const res = await fetch("/webhook/verification-portal/udyam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uuid: uuid,
        udyamReferenceNumber: udyamNumber,
        consent: true,
        flow: "los_onboarding"
      })
    });
    
    if (!res.ok) {
      throw new Error('API request failed with status ' + res.status);
    }
    
    const responseText = await res.text();
    if (!responseText) {
      throw new Error('Empty response from server');
    }
    
    const respData = JSON.parse(responseText);
    
    if (respData.success && respData.data && respData.data.details) {
      const details = respData.data.details;
      const address = details.address || {};
      const nic = details.nicData || {};
      
      const addressParts = [
        address.door_no,
        address.building,
        address.street,
        address.area,
        address.city,
        address.district,
        address.state,
        address.pincode
      ].filter(p => p).join(', ');
      
      let h = '<div class="success">✅ Loaded successfully</div>';
      h += '<div class="info-grid" style="margin-top: 12px;">';
      h += '<div class="info-item"><div class="info-label">Udyam Number</div><div class="info-value">' + (details.documentId || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Business Name</div><div class="info-value">' + (details.name || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Organization Type</div><div class="info-value">' + (details.organizationType || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Enterprise Type</div><div class="info-value">' + (details.enterpriseType || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Major Activity</div><div class="info-value">' + (details.majorActivity || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Date of Incorporation</div><div class="info-value">' + (details.dateOfIncorporation ? new Date(details.dateOfIncorporation).toLocaleDateString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Date of Commencement</div><div class="info-value">' + (details.dateOfCommencement ? new Date(details.dateOfCommencement).toLocaleDateString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Date of Registration</div><div class="info-value">' + (details.dateOfUdyamRegistration ? new Date(details.dateOfUdyamRegistration).toLocaleDateString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">Business Address</div><div class="info-value">' + (addressParts || 'N/A') + '</div></div>';
      
      if (nic.nic_2_digit || nic.nic_4_digit || nic.nic_5_digit) {
        h += '<div class="info-item" style="grid-column: 1 / -1;"><div class="info-label">NIC Codes</div>';
        h += '<div class="info-value" style="font-size: 11px; line-height: 1.6;">';
        if (nic.nic_2_digit) h += '• 2-Digit: ' + nic.nic_2_digit + '<br>';
        if (nic.nic_4_digit) h += '• 4-Digit: ' + nic.nic_4_digit + '<br>';
        if (nic.nic_5_digit) h += '• 5-Digit: ' + nic.nic_5_digit;
        h += '</div></div>';
      }
      
      h += '</div>';
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load Udyam details</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function fetchCRIFReport() {
  const btn = document.getElementById("crifBtn");
  const div = document.getElementById("crifResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading CRIF Report...</div>';
  
  try {
    const res = await fetch("/webhook/verification-portal/credit-report?uuid=" + uuid + "&type=crif");
    const data = await res.json();
    
    if (res.ok && data.success && data.report) {
      const report = data.report;
      let h = '<div class="success" style="border-left-color: #11998e;">✅ CRIF Report loaded successfully</div>';
      
      // Credit Score Section
      const creditScore = report.creditScore?.[0]?.score?.[0];
      if (creditScore) {
        const score = parseInt(creditScore.scoreValue) || 0;
        const scoreColor = score >= 750 ? '#d4edda' : score >= 650 ? '#fff3cd' : '#f8d7da';
        const scoreTextColor = score >= 750 ? '#155724' : score >= 650 ? '#856404' : '#721c24';
        h += '<div style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 15px; border-radius: 10px; margin: 15px 0;">';
        h += '<h3 style="color: white; margin: 0 0 12px 0;">📊 CRIF Credit Score</h3>';
        h += '<div style="display: flex; gap: 15px; flex-wrap: wrap;">';
        h += '<div style="background: ' + scoreColor + '; padding: 15px 25px; border-radius: 8px; text-align: center;">';
        h += '<div style="font-size: 28px; font-weight: 700; color: ' + scoreTextColor + ';">' + score + '</div>';
        h += '<div style="font-size: 10px; color: #666; text-transform: uppercase;">' + (creditScore.scoreType || 'Credit Score') + '</div>';
        h += '</div></div></div>';
      }
      
      // Account Summary
      const accSummary = report.accountSummary?.[0];
      if (accSummary) {
        const primary = accSummary.primaryAccountsSummary?.[0] || {};
        const derived = accSummary.derivedAttributes?.[0] || {};
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">📋 Account Summary</h3>';
        h += '<div class="info-grid">';
        h += '<div class="info-item"><div class="info-label">Total Accounts</div><div class="info-value">' + (primary.primaryNumberOfAccounts || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Active Accounts</div><div class="info-value">' + (primary.primaryActiveNumberOfAccounts || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Overdue Accounts</div><div class="info-value">' + (primary.primaryOverdueNumberOfAccounts || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Current Balance</div><div class="info-value">₹' + (primary.primaryCurrentBalance || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Disbursed Amount</div><div class="info-value">₹' + (primary.primaryDisbursedAmount || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Secured Accounts</div><div class="info-value">' + (primary.primarySecuredNumberOfAccounts || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Unsecured Accounts</div><div class="info-value">' + (primary.primaryUnsecuredNumberOfAccounts || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Enquiries (6 Months)</div><div class="info-value">' + (derived.inquriesInLastSixMonths || '0') + '</div></div>';
        h += '<div class="info-item"><div class="info-label">Credit History Length</div><div class="info-value">' + (derived.lengthOfCreditHistoryYear || '0') + ' yrs ' + (derived.lengthOfCreditHistoryMonth || '0') + ' mos</div></div>';
        h += '</div></div>';
      }
      
      // Loan Details (Tradelines)
      const responses = report.responses?.[0]?.response || [];
      if (responses.length > 0) {
        // Date 12 months ago for filtering
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
        
        // Helper function to calculate Max DPD from CRIF payment history (last 12 months only)
        const calcCrifMaxDpd = (paymentHistory, filterByDate = true) => {
          if (!paymentHistory || paymentHistory.length === 0) return 'N/A';
          let maxDpd = 0;
          let hasValidEntry = false;
          paymentHistory.forEach(ph => {
            // Only consider entries from the last 12 months if filtering is enabled
            if (filterByDate && ph.paymentDate) {
              const payDate = new Date(ph.paymentDate);
              if (payDate < twelveMonthsAgo) return; // Skip older entries
            }
            const dpd = ph.DPD;
            if (dpd) {
              hasValidEntry = true;
              const dpdNum = dpd === 'XXX' ? 0 : (parseInt(dpd) || 0);
              if (dpdNum > maxDpd) maxDpd = dpdNum;
            }
          });
          return hasValidEntry ? maxDpd : 'N/A';
        };
        
        // Helper function to check if tradeline has payment in last 12 months
        const hasRecentPayment = (loan) => {
          // Check formattedPaymentHistory dates
          if (loan.formattedPaymentHistory && loan.formattedPaymentHistory.length > 0) {
            for (const ph of loan.formattedPaymentHistory) {
              if (ph.paymentDate) {
                const payDate = new Date(ph.paymentDate);
                if (payDate >= twelveMonthsAgo) return true;
              }
            }
          }
          // Check lastPaymentDate (format: "DD-MM-YYYY")
          if (loan.lastPaymentDate) {
            const parts = loan.lastPaymentDate.split('-');
            if (parts.length === 3) {
              const payDate = new Date(parts[2], parts[1] - 1, parts[0]);
              if (payDate >= twelveMonthsAgo) return true;
            }
          }
          // Check dateReported (format: "DD-MM-YYYY")
          if (loan.dateReported) {
            const parts = loan.dateReported.split('-');
            if (parts.length === 3) {
              const reportDate = new Date(parts[2], parts[1] - 1, parts[0]);
              if (reportDate >= twelveMonthsAgo) return true;
            }
          }
          return false;
        };
        
        // Separate active and closed, filter by last 12 months
        let activeLoans12m = [];
        let closedLoans12m = [];
        let activeLoansAll = [];
        let closedLoansAll = [];
        let filteredCount = 0;
        responses.forEach((resp, idx) => {
          const loan = resp[0]?.loanDetails?.[0];
          if (loan) {
            const loanCopy = { ...loan };
            loanCopy._idx = idx;
            loanCopy._maxDpdAll = calcCrifMaxDpd(loan.formattedPaymentHistory, false);
            
            // Add to all tradelines list
            if (loan.accountStatus === 'Active') {
              activeLoansAll.push({ ...loanCopy });
            } else {
              closedLoansAll.push({ ...loanCopy });
            }
            
            // Add to 12 month list if has recent payment
            if (hasRecentPayment(loan)) {
              loanCopy._maxDpd = calcCrifMaxDpd(loan.formattedPaymentHistory, true);
              if (loan.accountStatus === 'Active') {
                activeLoans12m.push(loanCopy);
              } else {
                closedLoans12m.push(loanCopy);
              }
            } else {
              filteredCount++;
            }
          }
        });
        
        const totalShown12m = activeLoans12m.length + closedLoans12m.length;
        const totalAll = activeLoansAll.length + closedLoansAll.length;
        
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">💳 CRIF Tradelines</h3>';
        
        // Sub-tabs for 12 months vs All
        h += '<div style="display: flex; gap: 8px; margin-bottom: 15px; border-bottom: 2px solid #e1e8ed;">';
        h += '<button class="tab active" onclick="showCrifTab(\\'crif12m\\')" id="crifTab12m" style="padding: 6px 12px; background: white; border: none; cursor: pointer; font-size: 11px; font-weight: 500; color: #667eea; border-radius: 6px 6px 0 0; border-bottom: 3px solid #667eea;">Last 12 Months (' + totalShown12m + ')</button>';
        h += '<button class="tab" onclick="showCrifTab(\\'crifAll\\')" id="crifTabAll" style="padding: 6px 12px; background: white; border: none; cursor: pointer; font-size: 11px; font-weight: 500; color: #666; border-radius: 6px 6px 0 0; border-bottom: 3px solid transparent;">All Tradelines (' + totalAll + ')</button>';
        h += '</div>';
        
        // 12 Months Content
        h += '<div id="crifContent12m">';
        if (filteredCount > 0) {
          h += '<p style="font-size: 10px; color: #666; margin-bottom: 10px;">(' + filteredCount + ' older tradelines hidden)</p>';
        }
        
        // Active Tradelines (12 months)
        if (activeLoans12m.length > 0) {
          h += '<h4 style="color: #155724; margin: 15px 0 8px 0;">Active Accounts (' + activeLoans12m.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Lender</th><th>Account #</th><th>Disbursed</th><th>Disbursed Dt</th><th>Current Bal</th><th>EMI</th><th>Rate</th><th>Max DPD</th>';
          h += '</tr></thead><tbody>';
          
          activeLoans12m.forEach((loan, i) => {
            const maxDpdVal = loan._maxDpd;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRate = loan.interestRate && loan.interestRate !== '-1' ? loan.interestRate + '%' : 'N/A';
            h += '<tr onclick="toggleDropdown(\\'crif_active_12m_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + (loan.acctType || 'N/A') + '</td>';
            h += '<td>' + (loan.creditGuarantor || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (loan.acctNumber || 'N/A') + '</td>';
            h += '<td>₹' + (loan.disbursedAmt || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (loan.disbursedDt || 'N/A') + '</td>';
            h += '<td>₹' + (loan.currentBal || '0') + '</td>';
            h += '<td>' + (loan.installmentAmt || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '</tr>';
            
            // Payment history dropdown
            h += '<tr id="crif_active_12m_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            h += '<div class="info-grid" style="margin-bottom: 10px;">';
            h += '<div class="info-item"><div class="info-label">Last Payment</div><div class="info-value">' + (loan.lastPaymentDate || 'N/A') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Overdue Amount</div><div class="info-value">₹' + (loan.overdueAmt || '0') + '</div></div>';
            h += '</div>';
            
            if (loan.formattedPaymentHistory && loan.formattedPaymentHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Payment History (Last 12 Months):</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Date</th><th>DPD</th><th>ACL</th></tr></thead><tbody>';
              loan.formattedPaymentHistory.slice(0, 12).forEach(ph => {
                const phDate = ph.paymentDate ? new Date(ph.paymentDate).toLocaleDateString('en-IN') : 'N/A';
                const dpd = ph.DPD || 'XXX';
                const dpdNum = parseInt(dpd) || 0;
                const dpdClass = dpd === 'XXX' || dpd === '000' ? 'success' : dpdNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + phDate + '</td><td><span class="badge ' + dpdClass + '">' + dpd + '</span></td><td>' + (ph.ACL || 'N/A') + '</td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        
        // Closed Tradelines (12 months)
        if (closedLoans12m.length > 0) {
          h += '<h4 style="color: #666; margin: 15px 0 8px 0;">Closed Accounts (' + closedLoans12m.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Lender</th><th>Account #</th><th>Disbursed</th><th>Disbursed Dt</th><th>EMI</th><th>Rate</th><th>Max DPD</th><th>Closed Date</th>';
          h += '</tr></thead><tbody>';
          
          closedLoans12m.forEach((loan, i) => {
            const maxDpdVal = loan._maxDpd;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRate = loan.interestRate && loan.interestRate !== '-1' ? loan.interestRate + '%' : 'N/A';
            h += '<tr onclick="toggleDropdown(\\'crif_closed_12m_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + (loan.acctType || 'N/A') + '</td>';
            h += '<td>' + (loan.creditGuarantor || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (loan.acctNumber || 'N/A') + '</td>';
            h += '<td>₹' + (loan.disbursedAmt || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (loan.disbursedDt || 'N/A') + '</td>';
            h += '<td>' + (loan.installmentAmt || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '<td>' + (loan.closedDate || 'N/A') + '</td>';
            h += '</tr>';
            
            h += '<tr id="crif_closed_12m_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            if (loan.formattedPaymentHistory && loan.formattedPaymentHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Payment History (Last 12 Months):</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Date</th><th>DPD</th><th>ACL</th></tr></thead><tbody>';
              loan.formattedPaymentHistory.slice(0, 12).forEach(ph => {
                const phDate = ph.paymentDate ? new Date(ph.paymentDate).toLocaleDateString('en-IN') : 'N/A';
                const dpd = ph.DPD || 'XXX';
                const dpdNum = parseInt(dpd) || 0;
                const dpdClass = dpd === 'XXX' || dpd === '000' ? 'success' : dpdNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + phDate + '</td><td><span class="badge ' + dpdClass + '">' + dpd + '</span></td><td>' + (ph.ACL || 'N/A') + '</td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        h += '</div>'; // End of 12 months content
        
        // All Tradelines Content (hidden by default)
        h += '<div id="crifContentAll" style="display: none;">';
        
        // Active Tradelines (All)
        if (activeLoansAll.length > 0) {
          h += '<h4 style="color: #155724; margin: 15px 0 8px 0;">Active Accounts (' + activeLoansAll.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Lender</th><th>Account #</th><th>Disbursed</th><th>Disbursed Dt</th><th>Current Bal</th><th>EMI</th><th>Rate</th><th>Max DPD</th>';
          h += '</tr></thead><tbody>';
          
          activeLoansAll.forEach((loan, i) => {
            const maxDpdVal = loan._maxDpdAll;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRate = loan.interestRate && loan.interestRate !== '-1' ? loan.interestRate + '%' : 'N/A';
            h += '<tr onclick="toggleDropdown(\\'crif_active_all_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + (loan.acctType || 'N/A') + '</td>';
            h += '<td>' + (loan.creditGuarantor || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (loan.acctNumber || 'N/A') + '</td>';
            h += '<td>₹' + (loan.disbursedAmt || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (loan.disbursedDt || 'N/A') + '</td>';
            h += '<td>₹' + (loan.currentBal || '0') + '</td>';
            h += '<td>' + (loan.installmentAmt || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '</tr>';
            
            // Payment history dropdown
            h += '<tr id="crif_active_all_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            h += '<div class="info-grid" style="margin-bottom: 10px;">';
            h += '<div class="info-item"><div class="info-label">Last Payment</div><div class="info-value">' + (loan.lastPaymentDate || 'N/A') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Overdue Amount</div><div class="info-value">₹' + (loan.overdueAmt || '0') + '</div></div>';
            h += '</div>';
            
            if (loan.formattedPaymentHistory && loan.formattedPaymentHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Full Payment History:</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Date</th><th>DPD</th><th>ACL</th></tr></thead><tbody>';
              loan.formattedPaymentHistory.forEach(ph => {
                const phDate = ph.paymentDate ? new Date(ph.paymentDate).toLocaleDateString('en-IN') : 'N/A';
                const dpd = ph.DPD || 'XXX';
                const dpdNum = parseInt(dpd) || 0;
                const dpdClass = dpd === 'XXX' || dpd === '000' ? 'success' : dpdNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + phDate + '</td><td><span class="badge ' + dpdClass + '">' + dpd + '</span></td><td>' + (ph.ACL || 'N/A') + '</td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        
        // Closed Tradelines (All)
        if (closedLoansAll.length > 0) {
          h += '<h4 style="color: #666; margin: 15px 0 8px 0;">Closed Accounts (' + closedLoansAll.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Lender</th><th>Account #</th><th>Disbursed</th><th>Disbursed Dt</th><th>EMI</th><th>Rate</th><th>Max DPD</th><th>Closed Date</th>';
          h += '</tr></thead><tbody>';
          
          closedLoansAll.forEach((loan, i) => {
            const maxDpdVal = loan._maxDpdAll;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRate = loan.interestRate && loan.interestRate !== '-1' ? loan.interestRate + '%' : 'N/A';
            h += '<tr onclick="toggleDropdown(\\'crif_closed_all_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + (loan.acctType || 'N/A') + '</td>';
            h += '<td>' + (loan.creditGuarantor || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (loan.acctNumber || 'N/A') + '</td>';
            h += '<td>₹' + (loan.disbursedAmt || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (loan.disbursedDt || 'N/A') + '</td>';
            h += '<td>' + (loan.installmentAmt || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '<td>' + (loan.closedDate || 'N/A') + '</td>';
            h += '</tr>';
            
            h += '<tr id="crif_closed_all_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            if (loan.formattedPaymentHistory && loan.formattedPaymentHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Full Payment History:</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Date</th><th>DPD</th><th>ACL</th></tr></thead><tbody>';
              loan.formattedPaymentHistory.forEach(ph => {
                const phDate = ph.paymentDate ? new Date(ph.paymentDate).toLocaleDateString('en-IN') : 'N/A';
                const dpd = ph.DPD || 'XXX';
                const dpdNum = parseInt(dpd) || 0;
                const dpdClass = dpd === 'XXX' || dpd === '000' ? 'success' : dpdNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + phDate + '</td><td><span class="badge ' + dpdClass + '">' + dpd + '</span></td><td>' + (ph.ACL || 'N/A') + '</td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        h += '</div>'; // End of all tradelines content
        
        h += '</div>'; // End of card
      }
      
      // Enquiry History (filter to last 12 months)
      const enquiryHistory = report.enquiryHistory?.[0]?.history || [];
      if (enquiryHistory.length > 0) {
        const twelveMonthsAgoCrif = new Date();
        twelveMonthsAgoCrif.setMonth(twelveMonthsAgoCrif.getMonth() - 12);
        
        // Filter enquiries by date (format: "DD-MM-YYYY")
        const recentEnquiries = enquiryHistory.filter(enqArr => {
          const enq = enqArr[0];
          if (enq && enq.inquiryDate) {
            const parts = enq.inquiryDate.split('-');
            if (parts.length === 3) {
              const enqDate = new Date(parts[2], parts[1] - 1, parts[0]);
              return enqDate >= twelveMonthsAgoCrif;
            }
          }
          return false;
        });
        
        const filteredEnqCount = enquiryHistory.length - recentEnquiries.length;
        
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">🔍 Enquiry History (' + recentEnquiries.length + ' in last 12 months)</h3>';
        if (filteredEnqCount > 0) {
          h += '<p style="font-size: 10px; color: #666; margin-bottom: 10px;">(' + filteredEnqCount + ' older enquiries hidden)</p>';
        }
        h += '<table><thead><tr>';
        h += '<th>Date</th><th>Institution</th><th>Purpose</th><th>Amount</th><th>Type</th>';
        h += '</tr></thead><tbody>';
        
        recentEnquiries.forEach(enqArr => {
          const enq = enqArr[0];
          if (enq) {
            h += '<tr>';
            h += '<td>' + (enq.inquiryDate || 'N/A') + '</td>';
            h += '<td>' + (enq.memberName || 'N/A') + '</td>';
            h += '<td>' + (enq.purpose || 'N/A') + '</td>';
            h += '<td>₹' + (enq.amount || '0') + '</td>';
            h += '<td>' + (enq.ownershipType || 'N/A') + '</td>';
            h += '</tr>';
          }
        });
        h += '</tbody></table></div>';
      }
      
      // Address Variations
      const personalInfo = report.personalInforVariation?.[0];
      if (personalInfo?.addressVariations?.[0]?.variation) {
        const addresses = personalInfo.addressVariations[0].variation;
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<div class="dropdown">';
        h += '<div class="dropdown-header" onclick="toggleDropdown(\\'crifAddressVariations\\')">';
        h += '<span><strong>📍 Address Variations</strong> (' + addresses.length + ' addresses)</span><span>▼</span>';
        h += '</div>';
        h += '<div class="dropdown-content" id="crifAddressVariations">';
        h += '<ul style="margin: 8px 0 0 0; padding-left: 20px; font-size: 11px; line-height: 1.8;">';
        addresses.forEach(addrArr => {
          const addr = addrArr[0];
          if (addr) {
            h += '<li><strong>' + (addr.reportedDate || 'N/A') + ':</strong> ' + (addr.value || 'N/A') + '</li>';
          }
        });
        h += '</ul></div></div></div>';
      }
      
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load CRIF report: ' + (data.message || 'Unknown error') + '</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function fetchCIBILReport() {
  const btn = document.getElementById("cibilBtn");
  const div = document.getElementById("cibilResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading CIBIL Report...</div>';
  
  try {
    const res = await fetch("/webhook/verification-portal/credit-report?uuid=" + uuid + "&type=cibil");
    const data = await res.json();
    
    if (res.ok && data.success && data.report) {
      const report = data.report;
      let h = '<div class="success" style="border-left-color: #667eea;">✅ CIBIL Report loaded successfully</div>';
      
      // Credit Score from Borrower
      const borrower = report.Borrower?.[0];
      const creditScoreData = borrower?.['ns4:CreditScore']?.[0];
      if (creditScoreData) {
        const score = parseInt(creditScoreData.dollar?.riskScore) || 0;
        const scoreColor = score >= 750 ? '#d4edda' : score >= 650 ? '#fff3cd' : '#f8d7da';
        const scoreTextColor = score >= 750 ? '#155724' : score >= 650 ? '#856404' : '#721c24';
        h += '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 15px; border-radius: 10px; margin: 15px 0;">';
        h += '<h3 style="color: white; margin: 0 0 12px 0;">📊 CIBIL TransUnion Score</h3>';
        h += '<div style="display: flex; gap: 15px; flex-wrap: wrap; align-items: center;">';
        h += '<div style="background: ' + scoreColor + '; padding: 15px 25px; border-radius: 8px; text-align: center;">';
        h += '<div style="font-size: 28px; font-weight: 700; color: ' + scoreTextColor + ';">' + score + '</div>';
        h += '<div style="font-size: 10px; color: #666; text-transform: uppercase;">' + (creditScoreData.dollar?.scoreName || 'Credit Score') + '</div>';
        h += '</div>';
        h += '<div style="background: white; padding: 10px 15px; border-radius: 8px;">';
        h += '<div style="font-size: 10px; color: #666;">Population Rank</div>';
        h += '<div style="font-size: 14px; font-weight: 600;">' + (creditScoreData.dollar?.populationRank || 'N/A') + '%</div>';
        h += '</div></div></div>';
      }
      
      // Borrower Details
      if (borrower) {
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">👤 Borrower Details</h3>';
        h += '<div class="info-grid">';
        
        // Name
        const nameData = borrower['ns4:BorrowerName']?.[0]?.['ns4:Name']?.[0];
        if (nameData) {
          h += '<div class="info-item"><div class="info-label">Name</div><div class="info-value">' + ((nameData['ns2:Forename']?.[0] || '') + ' ' + (nameData['ns2:Surname']?.[0] || '')).trim() + '</div></div>';
        }
        
        // DOB
        const birthData = borrower['ns4:Birth']?.[0]?.['ns4:BirthDate']?.[0]?.dollar;
        if (birthData) {
          h += '<div class="info-item"><div class="info-label">Date of Birth</div><div class="info-value">' + (birthData.day || '') + '/' + (birthData.month || '') + '/' + (birthData.year || '') + '</div></div>';
        }
        
        // Gender
        h += '<div class="info-item"><div class="info-label">Gender</div><div class="info-value">' + (borrower['ns4:Gender']?.[0] || 'N/A') + '</div></div>';
        
        // Phone numbers
        const phones = borrower['ns4:BorrowerTelephone'] || [];
        phones.forEach((phone, i) => {
          const num = phone['ns4:PhoneNumber']?.[0]?.['ns2:Number']?.[0];
          if (num) {
            h += '<div class="info-item"><div class="info-label">Phone ' + (i + 1) + '</div><div class="info-value">' + num + '</div></div>';
          }
        });
        
        h += '</div>';
        
        // Address
        const address = borrower['ns4:BorrowerAddress']?.[0]?.['ns4:CreditAddress']?.[0];
        if (address) {
          h += '<div style="margin-top: 12px; padding: 10px; background: #f8f9fa; border-radius: 8px;">';
          h += '<div class="info-label">Address</div>';
          h += '<div class="info-value">' + (address['ns2:StreetAddress']?.[0] || '') + ', ' + (address['ns2:City']?.[0] || '') + ' - ' + (address['ns2:PostalCode']?.[0] || '') + '</div>';
          h += '</div>';
        }
        h += '</div>';
      }
      
      // Tradeline Partition
      const tradelines = report.TradeLinePartition || [];
      if (tradelines.length > 0) {
        // Get inquiry date from report (when the report was pulled)
        const inquiryDateStr = report.Sources?.[0]?.['ns4:Source']?.[0]?.['ns4:InquiryDate']?.[0];
        const reportDate = inquiryDateStr ? new Date(inquiryDateStr.split('T')[0]) : new Date();
        
        // Calculate 12 months ago from report date (inclusive of the month 12 months ago)
        const twelveMonthsAgoCibil = new Date(reportDate);
        twelveMonthsAgoCibil.setMonth(twelveMonthsAgoCibil.getMonth() - 12);
        twelveMonthsAgoCibil.setDate(1); // Set to 1st of the month to include entire month
        
        // Helper function to calculate Max DPD from CIBIL payment history
        const calcCibilMaxDpd = (payHistory, filterByDate = true) => {
          if (!payHistory || payHistory.length === 0) return 'N/A';
          let maxDpd = 0;
          let hasValidEntry = false;
          payHistory.forEach(ps => {
            // Only consider entries from the last 12 months (inclusive) if filtering
            if (filterByDate && ps.dollar?.date) {
              const payDate = new Date(ps.dollar.date.split('+')[0]);
              if (payDate < twelveMonthsAgoCibil) return; // Skip entries older than 12 months
            }
            const status = ps.dollar?.status;
            // Treat 'XXX' as 0 DPD (no data = assumed on-time payment)
            if (status) {
              hasValidEntry = true;
              const statusNum = status === 'XXX' ? 0 : (parseInt(status) || 0);
              if (statusNum > maxDpd) maxDpd = statusNum;
            }
          });
          return hasValidEntry ? maxDpd : 'N/A';
        };
        
        // Helper function to check if CIBIL tradeline has activity in last 12 months
        const hasRecentCibilActivity = (partition) => {
          const tradeline = partition['ns4:Tradeline']?.[0];
          if (!tradeline) return false;
          
          const d = tradeline.dollar || {};
          
          // Check dateReported (format: "YYYY-MM-DD+05:30")
          if (d.dateReported) {
            const repDate = new Date(d.dateReported.split('+')[0]);
            if (repDate >= twelveMonthsAgoCibil) return true;
          }
          
          // Check payment history dates
          const granted = tradeline['ns4:GrantedTrade']?.[0];
          const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
          if (payHistory && payHistory.length > 0) {
            for (const ps of payHistory) {
              if (ps.dollar?.date) {
                const payDate = new Date(ps.dollar.date.split('+')[0]);
                if (payDate >= twelveMonthsAgoCibil) return true;
              }
            }
          }
          
          return false;
        };
        
        let activeAccounts12m = [];
        let closedAccounts12m = [];
        let activeAccountsAll = [];
        let closedAccountsAll = [];
        let filteredCibilCount = 0;
        
        tradelines.forEach((partition, idx) => {
          const tradeline = partition['ns4:Tradeline']?.[0];
          if (tradeline) {
            const tlCopy = { ...tradeline };
            tlCopy._idx = idx;
            tlCopy._accountTypeSymbol = partition.dollar?.accountTypeSymbol || 'N/A';
            const granted = tradeline['ns4:GrantedTrade']?.[0];
            const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
            tlCopy._maxDpdAll = calcCibilMaxDpd(payHistory, false);
            
            // Add to all tradelines list
            if (tradeline.dollar?.dateClosed) {
              closedAccountsAll.push({ ...tlCopy });
            } else {
              activeAccountsAll.push({ ...tlCopy });
            }
            
            // Add to 12 month list if has recent activity
            if (hasRecentCibilActivity(partition)) {
              tlCopy._maxDpd = calcCibilMaxDpd(payHistory, true);
              if (tradeline.dollar?.dateClosed) {
                closedAccounts12m.push(tlCopy);
              } else {
                activeAccounts12m.push(tlCopy);
              }
            } else {
              filteredCibilCount++;
            }
          }
        });
        
        const totalCibilShown12m = activeAccounts12m.length + closedAccounts12m.length;
        const totalCibilAll = activeAccountsAll.length + closedAccountsAll.length;
        
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">💳 CIBIL Tradelines</h3>';
        
        // Sub-tabs for 12 months vs All
        h += '<div style="display: flex; gap: 8px; margin-bottom: 15px; border-bottom: 2px solid #e1e8ed;">';
        h += '<button class="tab active" onclick="showCibilTab(\\'cibil12m\\')" id="cibilTab12m" style="padding: 6px 12px; background: white; border: none; cursor: pointer; font-size: 11px; font-weight: 500; color: #667eea; border-radius: 6px 6px 0 0; border-bottom: 3px solid #667eea;">Last 12 Months (' + totalCibilShown12m + ')</button>';
        h += '<button class="tab" onclick="showCibilTab(\\'cibilAll\\')" id="cibilTabAll" style="padding: 6px 12px; background: white; border: none; cursor: pointer; font-size: 11px; font-weight: 500; color: #666; border-radius: 6px 6px 0 0; border-bottom: 3px solid transparent;">All Tradelines (' + totalCibilAll + ')</button>';
        h += '</div>';
        
        // 12 Months Content
        h += '<div id="cibilContent12m">';
        if (filteredCibilCount > 0) {
          h += '<p style="font-size: 10px; color: #666; margin-bottom: 10px;">(' + filteredCibilCount + ' older tradelines hidden)</p>';
        }
        
        // Active Accounts (12 months)
        if (activeAccounts12m.length > 0) {
          h += '<h4 style="color: #155724; margin: 15px 0 8px 0;">Active Accounts (' + activeAccounts12m.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Creditor</th><th>Account #</th><th>High Bal</th><th>Opened</th><th>Current Bal</th><th>Past Due</th><th>EMI</th><th>Rate</th><th>Max DPD</th>';
          h += '</tr></thead><tbody>';
          
          activeAccounts12m.forEach((tl, i) => {
            const d = tl.dollar || {};
            const granted = tl['ns4:GrantedTrade']?.[0];
            const maxDpdVal = tl._maxDpd;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRateRaw = granted?.dollar?.interestRate;
            const interestRate = interestRateRaw && interestRateRaw !== '-1.00' && interestRateRaw !== '-1' ? interestRateRaw + '%' : 'N/A';
            const dateOpened = d.dateOpened ? d.dateOpened.split('+')[0] : 'N/A';
            const amountPastDue = granted?.dollar?.amountPastDue || '0';
            const pastDueClass = parseInt(amountPastDue) > 0 ? 'danger' : 'success';
            h += '<tr onclick="toggleDropdown(\\'cibil_active_12m_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + tl._accountTypeSymbol + '</td>';
            h += '<td>' + (d.creditorName || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (d.accountNumber || 'N/A') + '</td>';
            h += '<td>₹' + (d.highBalance || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + dateOpened + '</td>';
            h += '<td>₹' + (d.currentBalance || '0') + '</td>';
            h += '<td><span class="badge ' + pastDueClass + '">₹' + amountPastDue + '</span></td>';
            h += '<td>₹' + (granted?.['ns4:EMIAmount']?.[0] || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '</tr>';
            
            // Payment history dropdown
            h += '<tr id="cibil_active_12m_' + i + '" style="display: none;"><td colspan="10" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            h += '<div class="info-grid" style="margin-bottom: 10px;">';
            h += '<div class="info-item"><div class="info-label">Date Reported</div><div class="info-value">' + (d.dateReported ? d.dateReported.split('+')[0] : 'N/A') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Amount Past Due</div><div class="info-value">₹' + (granted?.dollar?.amountPastDue || '0') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Term (Months)</div><div class="info-value">' + (granted?.dollar?.termMonths || 'N/A') + '</div></div>';
            h += '</div>';
            
            const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
            if (payHistory && payHistory.length > 0) {
              const recentPayHistory = payHistory.filter(ps => {
                if (ps.dollar?.date) {
                  const payDate = new Date(ps.dollar.date.split('+')[0]);
                  return payDate >= twelveMonthsAgoCibil;
                }
                return false;
              });
              
              if (recentPayHistory.length > 0) {
                h += '<strong style="font-size: 11px;">Payment History (DPD - Last 12 Months):</strong>';
                h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Month</th><th>DPD</th></tr></thead><tbody>';
                recentPayHistory.forEach(ps => {
                  const psDate = ps.dollar?.date ? ps.dollar.date.split('+')[0] : 'N/A';
                  const status = ps.dollar?.status || 'XXX';
                  const statusNum = parseInt(status) || 0;
                  const statusClass = status === 'XXX' || status === '0' ? 'success' : statusNum <= 30 ? 'warning' : 'danger';
                  h += '<tr><td>' + psDate + '</td><td><span class="badge ' + statusClass + '">' + status + '</span></td></tr>';
                });
                h += '</tbody></table>';
              }
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        
        // Closed Accounts (12 months)
        if (closedAccounts12m.length > 0) {
          h += '<h4 style="color: #666; margin: 15px 0 8px 0;">Closed Accounts (' + closedAccounts12m.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Creditor</th><th>Account #</th><th>High Bal</th><th>Opened</th><th>Past Due</th><th>Rate</th><th>Max DPD</th><th>Closed</th>';
          h += '</tr></thead><tbody>';
          
          closedAccounts12m.forEach((tl, i) => {
            const d = tl.dollar || {};
            const granted = tl['ns4:GrantedTrade']?.[0];
            const maxDpdVal = tl._maxDpd;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRateRaw = granted?.dollar?.interestRate;
            const interestRate = interestRateRaw && interestRateRaw !== '-1.00' && interestRateRaw !== '-1' ? interestRateRaw + '%' : 'N/A';
            const amountPastDueClosed = granted?.dollar?.amountPastDue || '0';
            const pastDueClosedClass = parseInt(amountPastDueClosed) > 0 ? 'danger' : 'success';
            h += '<tr onclick="toggleDropdown(\\'cibil_closed_12m_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + tl._accountTypeSymbol + '</td>';
            h += '<td>' + (d.creditorName || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (d.accountNumber || 'N/A') + '</td>';
            h += '<td>₹' + (d.highBalance || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (d.dateOpened ? d.dateOpened.split('+')[0] : 'N/A') + '</td>';
            h += '<td><span class="badge ' + pastDueClosedClass + '">₹' + amountPastDueClosed + '</span></td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '<td style="white-space: nowrap;">' + (d.dateClosed ? d.dateClosed.split('+')[0] : 'N/A') + '</td>';
            h += '</tr>';
            
            h += '<tr id="cibil_closed_12m_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
            if (payHistory && payHistory.length > 0) {
              const recentPayHistory = payHistory.filter(ps => {
                if (ps.dollar?.date) {
                  const payDate = new Date(ps.dollar.date.split('+')[0]);
                  return payDate >= twelveMonthsAgoCibil;
                }
                return false;
              });
              
              if (recentPayHistory.length > 0) {
                h += '<strong style="font-size: 11px;">Payment History (DPD - Last 12 Months):</strong>';
                h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Month</th><th>DPD</th></tr></thead><tbody>';
                recentPayHistory.forEach(ps => {
                  const psDate = ps.dollar?.date ? ps.dollar.date.split('+')[0] : 'N/A';
                  const status = ps.dollar?.status || 'XXX';
                  const statusNum = parseInt(status) || 0;
                  const statusClass = status === 'XXX' || status === '0' ? 'success' : statusNum <= 30 ? 'warning' : 'danger';
                  h += '<tr><td>' + psDate + '</td><td><span class="badge ' + statusClass + '">' + status + '</span></td></tr>';
                });
                h += '</tbody></table>';
              }
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        h += '</div>'; // End of 12 months content
        
        // All Tradelines Content (hidden by default)
        h += '<div id="cibilContentAll" style="display: none;">';
        
        // Active Accounts (All)
        if (activeAccountsAll.length > 0) {
          h += '<h4 style="color: #155724; margin: 15px 0 8px 0;">Active Accounts (' + activeAccountsAll.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Creditor</th><th>Account #</th><th>High Bal</th><th>Opened</th><th>Current Bal</th><th>Past Due</th><th>EMI</th><th>Rate</th><th>Max DPD</th>';
          h += '</tr></thead><tbody>';
          
          activeAccountsAll.forEach((tl, i) => {
            const d = tl.dollar || {};
            const granted = tl['ns4:GrantedTrade']?.[0];
            const maxDpdVal = tl._maxDpdAll;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRateRaw = granted?.dollar?.interestRate;
            const interestRate = interestRateRaw && interestRateRaw !== '-1.00' && interestRateRaw !== '-1' ? interestRateRaw + '%' : 'N/A';
            const dateOpened = d.dateOpened ? d.dateOpened.split('+')[0] : 'N/A';
            const amountPastDue = granted?.dollar?.amountPastDue || '0';
            const pastDueClass = parseInt(amountPastDue) > 0 ? 'danger' : 'success';
            h += '<tr onclick="toggleDropdown(\\'cibil_active_all_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + tl._accountTypeSymbol + '</td>';
            h += '<td>' + (d.creditorName || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (d.accountNumber || 'N/A') + '</td>';
            h += '<td>₹' + (d.highBalance || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + dateOpened + '</td>';
            h += '<td>₹' + (d.currentBalance || '0') + '</td>';
            h += '<td><span class="badge ' + pastDueClass + '">₹' + amountPastDue + '</span></td>';
            h += '<td>₹' + (granted?.['ns4:EMIAmount']?.[0] || 'N/A') + '</td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '</tr>';
            
            // Payment history dropdown
            h += '<tr id="cibil_active_all_' + i + '" style="display: none;"><td colspan="10" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            h += '<div class="info-grid" style="margin-bottom: 10px;">';
            h += '<div class="info-item"><div class="info-label">Date Reported</div><div class="info-value">' + (d.dateReported ? d.dateReported.split('+')[0] : 'N/A') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Amount Past Due</div><div class="info-value">₹' + (granted?.dollar?.amountPastDue || '0') + '</div></div>';
            h += '<div class="info-item"><div class="info-label">Term (Months)</div><div class="info-value">' + (granted?.dollar?.termMonths || 'N/A') + '</div></div>';
            h += '</div>';
            
            const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
            if (payHistory && payHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Full Payment History:</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Month</th><th>DPD</th></tr></thead><tbody>';
              payHistory.forEach(ps => {
                const psDate = ps.dollar?.date ? ps.dollar.date.split('+')[0] : 'N/A';
                const status = ps.dollar?.status || 'XXX';
                const statusNum = parseInt(status) || 0;
                const statusClass = status === 'XXX' || status === '0' ? 'success' : statusNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + psDate + '</td><td><span class="badge ' + statusClass + '">' + status + '</span></td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        
        // Closed Accounts (All)
        if (closedAccountsAll.length > 0) {
          h += '<h4 style="color: #666; margin: 15px 0 8px 0;">Closed Accounts (' + closedAccountsAll.length + ')</h4>';
          h += '<table><thead><tr>';
          h += '<th>Type</th><th>Creditor</th><th>Account #</th><th>High Bal</th><th>Opened</th><th>Past Due</th><th>Rate</th><th>Max DPD</th><th>Closed</th>';
          h += '</tr></thead><tbody>';
          
          closedAccountsAll.forEach((tl, i) => {
            const d = tl.dollar || {};
            const granted = tl['ns4:GrantedTrade']?.[0];
            const maxDpdVal = tl._maxDpdAll;
            const maxDpdClass = maxDpdVal === 'N/A' || maxDpdVal === 0 ? 'success' : maxDpdVal <= 30 ? 'warning' : 'danger';
            const interestRateRaw = granted?.dollar?.interestRate;
            const interestRate = interestRateRaw && interestRateRaw !== '-1.00' && interestRateRaw !== '-1' ? interestRateRaw + '%' : 'N/A';
            const amountPastDueClosed = granted?.dollar?.amountPastDue || '0';
            const pastDueClosedClass = parseInt(amountPastDueClosed) > 0 ? 'danger' : 'success';
            h += '<tr onclick="toggleDropdown(\\'cibil_closed_all_' + i + '\\')" style="cursor: pointer;">';
            h += '<td>' + tl._accountTypeSymbol + '</td>';
            h += '<td>' + (d.creditorName || 'N/A') + '</td>';
            h += '<td style="font-size: 10px;">' + (d.accountNumber || 'N/A') + '</td>';
            h += '<td>₹' + (d.highBalance || '0') + '</td>';
            h += '<td style="white-space: nowrap;">' + (d.dateOpened ? d.dateOpened.split('+')[0] : 'N/A') + '</td>';
            h += '<td><span class="badge ' + pastDueClosedClass + '">₹' + amountPastDueClosed + '</span></td>';
            h += '<td>' + interestRate + '</td>';
            h += '<td><span class="badge ' + maxDpdClass + '">' + maxDpdVal + '</span></td>';
            h += '<td style="white-space: nowrap;">' + (d.dateClosed ? d.dateClosed.split('+')[0] : 'N/A') + '</td>';
            h += '</tr>';
            
            h += '<tr id="cibil_closed_all_' + i + '" style="display: none;"><td colspan="9" style="padding: 0;">';
            h += '<div style="padding: 10px; background: #f8f9fa;">';
            const payHistory = granted?.['ns4:PayStatusHistory']?.[0]?.['ns4:MonthlyPayStatus'];
            if (payHistory && payHistory.length > 0) {
              h += '<strong style="font-size: 11px;">Full Payment History:</strong>';
              h += '<table style="margin-top: 5px; background: white;"><thead><tr><th>Month</th><th>DPD</th></tr></thead><tbody>';
              payHistory.forEach(ps => {
                const psDate = ps.dollar?.date ? ps.dollar.date.split('+')[0] : 'N/A';
                const status = ps.dollar?.status || 'XXX';
                const statusNum = parseInt(status) || 0;
                const statusClass = status === 'XXX' || status === '0' ? 'success' : statusNum <= 30 ? 'warning' : 'danger';
                h += '<tr><td>' + psDate + '</td><td><span class="badge ' + statusClass + '">' + status + '</span></td></tr>';
              });
              h += '</tbody></table>';
            }
            h += '</div></td></tr>';
          });
          h += '</tbody></table>';
        }
        h += '</div>'; // End of all tradelines content
        
        h += '</div>'; // End of card
      }
      
      // Inquiry Partition (filter to last 12 months)
      const inquiries = report.InquiryPartition || [];
      if (inquiries.length > 0) {
        const twelveMonthsAgoCibilEnq = new Date();
        twelveMonthsAgoCibilEnq.setMonth(twelveMonthsAgoCibilEnq.getMonth() - 12);
        
        // Filter enquiries by date (format: "YYYY-MM-DD+05:30")
        const recentCibilEnquiries = inquiries.filter(inqPartition => {
          const inq = inqPartition['ns4:Inquiry']?.[0];
          if (inq && inq.dollar?.inquiryDate) {
            const enqDate = new Date(inq.dollar.inquiryDate.split('+')[0]);
            return enqDate >= twelveMonthsAgoCibilEnq;
          }
          return false;
        });
        
        const filteredCibilEnqCount = inquiries.length - recentCibilEnquiries.length;
        
        h += '<div class="card" style="margin-top: 15px;">';
        h += '<h3 style="margin-top: 0;">🔍 Enquiry History (' + recentCibilEnquiries.length + ' in last 12 months)</h3>';
        if (filteredCibilEnqCount > 0) {
          h += '<p style="font-size: 10px; color: #666; margin-bottom: 10px;">(' + filteredCibilEnqCount + ' older enquiries hidden)</p>';
        }
        h += '<table><thead><tr>';
        h += '<th>Date</th><th>Institution</th><th>Purpose</th><th>Amount</th>';
        h += '</tr></thead><tbody>';
        
        recentCibilEnquiries.forEach(inqPartition => {
          const inq = inqPartition['ns4:Inquiry']?.[0];
          if (inq) {
            const d = inq.dollar || {};
            h += '<tr>';
            h += '<td>' + (d.inquiryDate ? d.inquiryDate.split('+')[0] : 'N/A') + '</td>';
            h += '<td>' + (d.subscriberName || 'N/A') + '</td>';
            h += '<td>' + (d.inquiryType || 'N/A') + '</td>';
            h += '<td>₹' + (d.amount || '0') + '</td>';
            h += '</tr>';
          }
        });
        h += '</tbody></table></div>';
      }
      
      div.innerHTML = h;
    } else {
      div.innerHTML = '<div class="error">Failed to load CIBIL report: ' + (data.message || 'Unknown error') + '</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function downloadBankStatementsExcel() {
  const btn = document.getElementById("downloadBankBtn");
  btn.disabled = true;
  btn.textContent = '⏳ Downloading...';
  
  try {
    // Check if we have cached data from fetchBankStatements, otherwise fetch fresh
    let bankAccountMap = window.ignosisProcessedData;
    
    if (!bankAccountMap) {
      // Fetch fresh data
      const res = await fetch("/webhook/verification-portal/ignosis-data?uuid=" + uuid + "&analyticsData=true");
      const respData = await res.json();
      
      if (!res.ok || !respData.data || !respData.data.analyticsData) {
        alert('Failed to fetch Ignosis analytics data');
        return;
      }
      
      // analyticsData is an array - get first element
      const analyticsDataArr = respData.data.analyticsData;
      const analyticsData = Array.isArray(analyticsDataArr) ? analyticsDataArr[0] : analyticsDataArr;
      
      if (!analyticsData) {
        alert('No analytics data found in response');
        return;
      }
      
      const allTransactions = analyticsData.allTransactions || [];
      const accountProfiles = analyticsData.accountProfiles || [];
      
      // Create a map of linkedAccRef to account profile
      // accountProfiles structure: { Account: { acctype, linkedAccRef, number, bank }, Holders: {...}, summary: {...} }
      const accountProfileMap = {};
      accountProfiles.forEach(profile => {
        const acct = profile.Account || {};
        if (acct.linkedAccRef) {
          accountProfileMap[acct.linkedAccRef] = {
            accType: acct.acctype || profile.summary?.Type || 'N/A',
            accountNumber: acct.number || 'N/A',
            bank: acct.bank || 'N/A',
            ifsc: profile.summary?.ifsc || 'N/A',
            branch: profile.summary?.branch || 'N/A',
            currentBalance: profile.summary?.CurrentBalance || 0,
            openingDate: profile.summary?.openingDate || 'N/A',
            holders: profile.Holders?.Holder || []
          };
        }
      });
      
      // Store profile map for holder worksheet
      window.ignosisAccountProfileMap = accountProfileMap;
      
      // Group transactions by bank and account
      bankAccountMap = {};
      allTransactions.forEach(txn => {
        const bankName = txn.bank || 'Unknown Bank';
        const accountNum = txn.account || 'Unknown';
        const linkedAccRef = txn.linkedAccRef || '';
        const accountKey = bankName + '|' + accountNum + '|' + linkedAccRef;
        
        if (!bankAccountMap[bankName]) {
          bankAccountMap[bankName] = {};
        }
        if (!bankAccountMap[bankName][accountKey]) {
          const profile = accountProfileMap[linkedAccRef] || {};
          bankAccountMap[bankName][accountKey] = {
            accountNum: accountNum,
            linkedAccRef: linkedAccRef,
            accType: profile.accType || 'N/A',
            ifsc: profile.ifsc || 'N/A',
            branch: profile.branch || 'N/A',
            openingDate: profile.openingDate || 'N/A',
            holders: profile.holders || [],
            transactions: [],
            latestBalance: parseFloat(profile.currentBalance) || 0
          };
        }
        bankAccountMap[bankName][accountKey].transactions.push(txn);
        if (txn.balance !== undefined && txn.balance !== null) {
          bankAccountMap[bankName][accountKey].latestBalance = parseFloat(txn.balance) || 0;
        }
      });
    }
    
    // Create a new workbook
    const wb = XLSX.utils.book_new();
    
    // Sort banks alphabetically
    const banks = Object.keys(bankAccountMap).sort();
    
    // Track sheet names to handle duplicates
    const usedSheetNames = {};
    
    // Create a sheet for EACH account (not just each bank)
    banks.forEach((bankName) => {
      const accounts = Object.values(bankAccountMap[bankName]);
      
      accounts.forEach((account, accIdx) => {
        // Prepare data for this account's sheet
        const sheetData = [];
        
        // Add header row with all new fields
        sheetData.push([
          'Bank Name',
          'Account (Last 4)',
          'Account Type',
          'Value Date',
          'Transaction Type',
          'Amount',
          'Balance',
          'Payment Mode',
          'Category',
          'Subcategory',
          'Counter Party',
          'Narration'
        ]);
        
        if (account.transactions && account.transactions.length > 0) {
          // Sort transactions by valueDate descending
          const txns = account.transactions.sort((a, b) => 
            new Date(b.valueDate || 0) - new Date(a.valueDate || 0)
          );
          
          txns.forEach(txn => {
            // Parse valueDate and create Excel date serial number for proper date formatting
            let dateValue = txn.valueDate || '';
            let excelDate = null;
            
            if (dateValue) {
              const txnDate = new Date(dateValue);
              if (!isNaN(txnDate.getTime())) {
                // Convert to Excel serial number (days since 1899-12-30)
                // Excel uses 1900 date system where day 1 = Jan 1, 1900
                const excelEpoch = new Date(1899, 11, 30);
                excelDate = (txnDate - excelEpoch) / (24 * 60 * 60 * 1000);
              }
            }
            
            // Parse amounts as numbers
            const amount = parseFloat(txn.amount) || 0;
            const balance = parseFloat(txn.balance) || 0;
            
            sheetData.push([
              bankName,
              account.accountNum,
              account.accType,
              excelDate !== null ? excelDate : dateValue,
              (txn.type || 'N/A').toUpperCase(),
              amount,
              balance,
              txn.paymentMode || 'N/A',
              txn.category || 'N/A',
              txn.subcategory || 'N/A',
              txn.counterParty || 'N/A',
              txn.naration || txn.narration || 'N/A'
            ]);
          });
        } else {
          // Add row even if no transactions
          sheetData.push([
            bankName,
            account.accountNum,
            account.accType,
            'No transactions',
            '-',
            0,
            account.latestBalance || 0,
            '-',
            '-',
            '-',
            '-',
            '-'
          ]);
        }
        
        // Create worksheet from data
        const ws = XLSX.utils.aoa_to_sheet(sheetData);
        
        // Set column widths
        ws['!cols'] = [
          { wch: 20 }, // Bank Name
          { wch: 20 }, // Account Number
          { wch: 12 }, // Account Type
          { wch: 20 }, // Value Date
          { wch: 12 }, // Transaction Type
          { wch: 15 }, // Amount
          { wch: 15 }, // Balance
          { wch: 15 }, // Payment Mode
          { wch: 20 }, // Category
          { wch: 20 }, // Subcategory
          { wch: 25 }, // Counter Party
          { wch: 60 }  // Narration
        ];
        
        // Apply date format to Value Date column (column D, index 3)
        // Skip header row (row 0), start from row 1
        for (let rowIdx = 1; rowIdx < sheetData.length; rowIdx++) {
          const cellRef = XLSX.utils.encode_cell({ r: rowIdx, c: 3 }); // Column D (Value Date)
          if (ws[cellRef] && typeof ws[cellRef].v === 'number') {
            ws[cellRef].t = 'n'; // number type
            ws[cellRef].z = 'dd/mm/yyyy hh:mm:ss'; // date-time format
          }
        }
        
        // Generate unique sheet name: BankName_AccNum (max 31 chars)
        let baseSheetName = (bankName.substring(0, 20) + '_' + account.accountNum).replace(/[:\\/?*\[\]]/g, '');
        let sheetName = baseSheetName.substring(0, 31);
        
        // Handle duplicate sheet names
        if (usedSheetNames[sheetName]) {
          usedSheetNames[sheetName]++;
          sheetName = (baseSheetName.substring(0, 28) + '_' + usedSheetNames[sheetName]).substring(0, 31);
        } else {
          usedSheetNames[sheetName] = 1;
        }
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      });
    });
    
    // Create Account Holders worksheet
    const holdersSheetData = [];
    holdersSheetData.push([
      'Bank Name',
      'Account Number',
      'Account Type',
      'IFSC',
      'Branch',
      'Current Balance',
      'Holder Name',
      'PAN',
      'Date of Birth',
      'Mobile',
      'Email',
      'Address',
      'Nominee Status'
    ]);
    
    // Collect all account holder information
    banks.forEach((bankName) => {
      const accounts = Object.values(bankAccountMap[bankName]);
      accounts.forEach((account) => {
        const holders = account.holders || [];
        if (holders.length > 0) {
          holders.forEach((holder) => {
            holdersSheetData.push([
              bankName,
              account.accountNum,
              account.accType,
              account.ifsc || 'N/A',
              account.branch || 'N/A',
              account.latestBalance || 0,
              holder.name || 'N/A',
              holder.PAN || 'N/A',
              holder.Dob || 'N/A',
              holder.mobile || 'N/A',
              holder.email || 'N/A',
              holder.address || 'N/A',
              holder.Nominee || 'N/A'
            ]);
          });
        } else {
          // Add row even if no holders
          holdersSheetData.push([
            bankName,
            account.accountNum,
            account.accType,
            account.ifsc || 'N/A',
            account.branch || 'N/A',
            account.latestBalance || 0,
            'N/A',
            'N/A',
            'N/A',
            'N/A',
            'N/A',
            'N/A',
            'N/A'
          ]);
        }
      });
    });
    
    // Create holders worksheet
    const holdersWs = XLSX.utils.aoa_to_sheet(holdersSheetData);
    holdersWs['!cols'] = [
      { wch: 20 }, // Bank Name
      { wch: 22 }, // Account Number
      { wch: 12 }, // Account Type
      { wch: 15 }, // IFSC
      { wch: 25 }, // Branch
      { wch: 15 }, // Current Balance
      { wch: 30 }, // Holder Name
      { wch: 12 }, // PAN
      { wch: 12 }, // Date of Birth
      { wch: 15 }, // Mobile
      { wch: 30 }, // Email
      { wch: 60 }, // Address
      { wch: 15 }  // Nominee Status
    ];
    
    // Add holders worksheet at the beginning (will appear first)
    XLSX.utils.book_append_sheet(wb, holdersWs, 'Account Holders');
    
    // Move Account Holders sheet to the first position
    const sheetNames = wb.SheetNames;
    const holdersIdx = sheetNames.indexOf('Account Holders');
    if (holdersIdx > 0) {
      sheetNames.splice(holdersIdx, 1);
      sheetNames.unshift('Account Holders');
    }
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = 'Bank_Statements_Ignosis_' + uuid.substring(0, 8) + '_' + timestamp + '.xlsx';
    
    // Write and download the file
    XLSX.writeFile(wb, filename);
    
    alert('✅ Excel file downloaded successfully!');
  } catch(e) {
    alert('Error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '📊 Download Excel';
  }
}

async function fetchRiskPolicy() {
  const btn = document.getElementById("riskBtn");
  const div = document.getElementById("riskResult");
  btn.disabled = true;
  div.innerHTML = '<div class="loader"></div><div class="loading-text">Loading...</div>';
  
  try {
    const res = await fetch("/webhook/verification-portal/risk-policy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uuid: uuid,
        application_id: applicationId,
        touch_point: "test"
      })
    });
    
    if (!res.ok) {
      throw new Error('API request failed with status ' + res.status);
    }
    
    const respData = await res.json();
    
    if (respData.success) {
      const data = respData.data || {};
      const addInfo = respData.additional_info || {};
      
      let h = '<div class="success">✅ Risk policy evaluated successfully</div>';
      
      h += '<div style="margin-top: 18px;">';
      
      // Key Highlights Section
      h += '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 15px; border-radius: 10px; margin-bottom: 18px;">';
      h += '<h3 style="color: white; margin: 0 0 12px 0;">🎯 Key Decision Metrics</h3>';
      h += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">';
      
      // Decision
      const decisionColor = data.decision === 'approve' ? '#d4edda' : data.decision === 'decline' ? '#f8d7da' : '#fff3cd';
      const decisionTextColor = data.decision === 'approve' ? '#155724' : data.decision === 'decline' ? '#721c24' : '#856404';
      h += '<div style="background: ' + decisionColor + '; padding: 10px; border-radius: 8px;">';
      h += '<div style="font-size: 10px; color: #666; font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">Decision</div>';
      h += '<div style="font-size: 16px; font-weight: 700; color: ' + decisionTextColor + ';">' + (data.decision || 'N/A').toUpperCase() + '</div>';
      h += '</div>';
      
      // Credit Limit
      h += '<div style="background: white; padding: 10px; border-radius: 8px;">';
      h += '<div style="font-size: 10px; color: #666; font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">Credit Limit</div>';
      h += '<div style="font-size: 16px; font-weight: 700; color: #2c3e50;">' + (data.creditLimit ? '₹' + parseFloat(data.creditLimit).toLocaleString('en-IN') : 'N/A') + '</div>';
      h += '</div>';
      
      // CRIF Score
      const crifScore = addInfo.crif_score || 0;
      const crifColor = crifScore >= 750 ? '#d4edda' : crifScore >= 650 ? '#fff3cd' : '#f8d7da';
      const crifTextColor = crifScore >= 750 ? '#155724' : crifScore >= 650 ? '#856404' : '#721c24';
      h += '<div style="background: ' + crifColor + '; padding: 10px; border-radius: 8px;">';
      h += '<div style="font-size: 10px; color: #666; font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">CRIF Score</div>';
      h += '<div style="font-size: 16px; font-weight: 700; color: ' + crifTextColor + ';">' + (crifScore || 'N/A') + '</div>';
      h += '</div>';
      
      // TU Score
      const tuScore = addInfo.tu_credit_score || 0;
      const tuColor = tuScore >= 750 ? '#d4edda' : tuScore >= 650 ? '#fff3cd' : '#f8d7da';
      const tuTextColor = tuScore >= 750 ? '#155724' : tuScore >= 650 ? '#856404' : '#721c24';
      h += '<div style="background: ' + tuColor + '; padding: 10px; border-radius: 8px;">';
      h += '<div style="font-size: 10px; color: #666; font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">TU Score</div>';
      h += '<div style="font-size: 16px; font-weight: 700; color: ' + tuTextColor + ';">' + (tuScore || 'N/A') + '</div>';
      h += '</div>';
      
      h += '</div></div>';
      
      // Hardcuts Section
      if (data.hardcuts && data.hardcuts.length > 0) {
        h += '<div style="background: #fff3cd; border-left: 4px solid #856404; padding: 12px; border-radius: 8px; margin-bottom: 15px;">';
        h += '<h3 style="color: #856404; margin: 0 0 8px 0;">🚫 Hard Cuts</h3>';
        h += '<ul style="margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.8;">';
        data.hardcuts.forEach(cut => {
          h += '<li style="color: #721c24; font-weight: 500;">' + cut + '</li>';
        });
        h += '</ul></div>';
      }
      
      // VPD Warnings Section
      if (addInfo.string_uw_vpd && addInfo.string_uw_vpd.length > 0) {
        h += '<div style="background: #f8d7da; border-left: 4px solid #721c24; padding: 12px; border-radius: 8px; margin-bottom: 15px;">';
        h += '<h3 style="color: #721c24; margin: 0 0 8px 0;">⚠️ Verification Triggers (VPD)</h3>';
        h += '<ul style="margin: 0; padding-left: 20px; font-size: 11px; line-height: 1.8;">';
        addInfo.string_uw_vpd.forEach(warning => {
          h += '<li style="color: #721c24;">' + warning + '</li>';
        });
        h += '</ul></div>';
      }
      
      // Decision Details
      h += '<div class="card" style="margin-top: 15px;">';
      h += '<h3 style="margin-top: 0;">📋 Decision Details</h3>';
      h += '<div class="info-grid">';
      h += '<div class="info-item"><div class="info-label">Decision</div><div class="info-value">' + (data.decision || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Credit Limit</div><div class="info-value">' + (data.creditLimit ? '₹' + parseFloat(data.creditLimit).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Cash Limit</div><div class="info-value">' + (data.cashLimit ? '₹' + parseFloat(data.cashLimit).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Rejection Criteria</div><div class="info-value">' + (data.rejectionCriteria || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Policy Version</div><div class="info-value">' + (addInfo.policy_version || 'N/A') + '</div></div>';
      h += '</div></div>';
      
      // Risk Metrics
      h += '<div class="card">';
      h += '<h3 style="margin-top: 0;">📊 Risk Metrics</h3>';
      h += '<div class="info-grid">';
      h += '<div class="info-item"><div class="info-label">CRIF Score</div><div class="info-value">' + (addInfo.crif_score || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU Credit Score</div><div class="info-value">' + (addInfo.tu_credit_score || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">CRIF Unsecured Balance</div><div class="info-value">' + (addInfo.crif_unsec_bal ? '₹' + parseFloat(addInfo.crif_unsec_bal).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU Unsecured Balance</div><div class="info-value">' + (addInfo.tu_unsecured_loan_sum_cur_bal_ever ? '₹' + parseFloat(addInfo.tu_unsecured_loan_sum_cur_bal_ever).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Model Risk Band</div><div class="info-value">' + (addInfo.model_risk_band || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Final Risk Band</div><div class="info-value">' + (addInfo.final_risk_band || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">EDI Model Score (CRIF)</div><div class="info-value">' + (addInfo.edi_model_score_crif || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">EDI Model Score (TU)</div><div class="info-value">' + (addInfo.edi_model_score_tu || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Alternate Data Model Score</div><div class="info-value">' + (addInfo.alternate_data_model_score || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Age</div><div class="info-value">' + (addInfo.age || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">FOIR Estimate</div><div class="info-value">' + (addInfo.foir_estimate ? (addInfo.foir_estimate * 100).toFixed(2) + '%' : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Monthly Debt</div><div class="info-value">' + (addInfo.total_debt ? '₹' + parseFloat(addInfo.total_debt).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '</div></div>';
      
      // Banking Metrics
      h += '<div class="card">';
      h += '<h3 style="margin-top: 0;">🏦 Banking Metrics</h3>';
      h += '<div class="info-grid">';
      h += '<div class="info-item"><div class="info-label">Balance at Acquisition</div><div class="info-value">' + (addInfo.aa_bal_at_acq ? '₹' + parseFloat(addInfo.aa_bal_at_acq).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">AA Median Balance (3M)</div><div class="info-value">' + (addInfo.aa_p25_median_3m ? '₹' + parseFloat(addInfo.aa_p25_median_3m).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">6 Month Banking Credit Sum</div><div class="info-value">' + (addInfo.aa_business_credits_sum_total_6m ? '₹' + parseFloat(addInfo.aa_business_credits_sum_total_6m).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">6 Month Banking Credit Count</div><div class="info-value">' + (addInfo.aa_business_credits_count_total_6m || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Business Vintage (Days)</div><div class="info-value">' + (addInfo.aa_business_vintage_days || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">No Bank Account Found</div><div class="info-value">' + (addInfo.aa_no_hit_flag ? 'Yes' : 'No') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Ignosis Data Present</div><div class="info-value">' + (addInfo.ignosis_profile_data_present_flag ? 'Yes' : 'No') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Alternate Data - Credit Sum (6M)</div><div class="info-value">' + (addInfo.ad_t_non_loan_credits_sum_total_6m ? '₹' + parseFloat(addInfo.ad_t_non_loan_credits_sum_total_6m).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Alternate Data - Credit Count (6M)</div><div class="info-value">' + (addInfo.ad_t_non_loan_credits_count_total_6m || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">User Annual Turnover</div><div class="info-value">' + (overviewAnnualTurnover || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">GST Turnover</div><div class="info-value">' + (addInfo.gst_turnover ? '₹' + parseFloat(addInfo.gst_turnover).toLocaleString('en-IN') : 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">Max Credits Used EDI Source</div><div class="info-value">' + (addInfo.max_credits_used_edi_source || 'N/A') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">GST Verified</div><div class="info-value">' + (addInfo.gst_verified ? 'Yes' : 'No') + '</div></div>';
      h += '</div>';
      
      // Monthly Credits Table
      h += '<h4 style="margin-top: 15px; margin-bottom: 10px; font-size: 13px;">Monthly Banking & Alternate Data Credits</h4>';
      h += '<table style="width: 100%;"><thead><tr>';
      h += '<th>Month</th><th>Banking Credits Count</th><th>Banking Credits Amount</th><th>Alt Data Credits Count</th><th>Alt Data Credits Amount</th>';
      h += '</tr></thead><tbody>';
      
      for (let m = 0; m <= 5; m++) {
        const bankCount = addInfo['aa_business_credits_count_m' + m];
        const bankAmt = addInfo['aa_business_credits_m' + m];
        const altCount = addInfo['ad_t_non_loan_credits_count_m' + m];
        const altAmt = addInfo['ad_t_non_loan_credits_sum_m' + m];
        
        h += '<tr>';
        h += '<td style="font-weight: 600;">M' + m + '</td>';
        h += '<td>' + (bankCount !== undefined && bankCount !== null ? bankCount : 'N/A') + '</td>';
        h += '<td>' + (bankAmt !== undefined && bankAmt !== null ? '₹' + parseFloat(bankAmt).toLocaleString('en-IN') : 'N/A') + '</td>';
        h += '<td>' + (altCount !== undefined && altCount !== null ? altCount : 'N/A') + '</td>';
        h += '<td>' + (altAmt !== undefined && altAmt !== null ? '₹' + parseFloat(altAmt).toLocaleString('en-IN') : 'N/A') + '</td>';
        h += '</tr>';
      }
      h += '</tbody></table>';
      
      // Top Creditors and Debitors
      if ((addInfo.aa_sum_top2_creditors_list && addInfo.aa_sum_top2_creditors_list.length > 0) || (addInfo.aa_sum_top2_debitors_list && addInfo.aa_sum_top2_debitors_list.length > 0)) {
        h += '<div class="info-grid" style="margin-top: 15px;">';
        if (addInfo.aa_sum_top2_creditors_list && addInfo.aa_sum_top2_creditors_list.length > 0) {
          h += '<div class="info-item"><div class="info-label">Top 2 Creditors</div><div class="info-value">' + addInfo.aa_sum_top2_creditors_list.join(', ') + '</div></div>';
        }
        if (addInfo.aa_sum_top2_debitors_list && addInfo.aa_sum_top2_debitors_list.length > 0) {
          h += '<div class="info-item"><div class="info-label">Top 2 Debitors</div><div class="info-value">' + addInfo.aa_sum_top2_debitors_list.join(', ') + '</div></div>';
        }
        h += '</div>';
      }
      
      h += '</div>';
      
      // Bureau Metrics
      h += '<div class="card">';
      h += '<h3 style="margin-top: 0;">📈 Bureau Metrics</h3>';
      h += '<div class="info-grid">';
      h += '<div class="info-item"><div class="info-label">CRIF Enquiries (180d)</div><div class="info-value">' + (addInfo.crif_enq_180d || 0) + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU Enquiries (180d)</div><div class="info-value">' + (addInfo.tu_enquiries_180d || 0) + '</div></div>';
      h += '<div class="info-item"><div class="info-label">CRIF Active Accounts</div><div class="info-value">' + (addInfo.crif_primary_active_number_of_accounts || 0) + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU Active Accounts</div><div class="info-value">' + (addInfo.tu_primary_active_number_of_accounts || 0) + '</div></div>';
      h += '<div class="info-item"><div class="info-label">CRIF Overdue Amount</div><div class="info-value">' + (addInfo.crif_overdue_amount ? '₹' + parseFloat(addInfo.crif_overdue_amount).toLocaleString('en-IN') : '₹0') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU Overdue Amount</div><div class="info-value">' + (addInfo.tu_overdue_amount ? '₹' + parseFloat(addInfo.tu_overdue_amount).toLocaleString('en-IN') : '₹0') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">CRIF DPD 30+ (3M)</div><div class="info-value">' + (addInfo.crif_dpd_30_3m ? 'Yes' : 'No') + '</div></div>';
      h += '<div class="info-item"><div class="info-label">TU DPD 30+ (3M)</div><div class="info-value">' + (addInfo.tu_dpd_30_3m ? 'Yes' : 'No') + '</div></div>';
      h += '</div></div>';
      
      // Collapsible Additional Info
      h += '<div style="margin-top: 15px;">';
      h += '<div class="dropdown">';
      h += '<div class="dropdown-header" onclick="toggleDropdown(\\'riskAdditionalInfo\\')">';
      h += '<span><strong>View All Additional Info</strong> (' + Object.keys(addInfo).length + ' fields)</span><span>▼</span>';
      h += '</div>';
      h += '<div class="dropdown-content" id="riskAdditionalInfo">';
      h += '<div style="max-height: 400px; overflow-y: auto; margin-top: 8px;">';
      h += '<table style="background: white;"><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>';
      
      const sortedKeys = Object.keys(addInfo).sort();
      sortedKeys.forEach(key => {
        let value = addInfo[key];
        if (typeof value === 'object' && value !== null) {
          value = JSON.stringify(value);
        }
        h += '<tr><td style="font-family: monospace; font-size: 10px;">' + key + '</td><td style="font-size: 11px;">' + (value !== null && value !== undefined ? value : 'N/A') + '</td></tr>';
      });
      
      h += '</tbody></table></div></div></div></div>';
      
      h += '</div>';
      div.innerHTML = h;
      
      // Show approve button if application is REJECTED but risk policy shows approve
      const approveBtn = document.getElementById("approveBtn");
      const isRejected = applicationStatus && applicationStatus.toUpperCase() === 'REJECTED';
      const isApprove = data.decision && data.decision.toLowerCase() === 'approve';
      if (isRejected && isApprove) {
        approveBtn.style.display = 'inline-block';
      } else {
        approveBtn.style.display = 'none';
      }
    } else {
      div.innerHTML = '<div class="error">Failed to fetch risk policy data</div>';
    }
  } catch(e) {
    div.innerHTML = '<div class="error">Error: ' + e.message + '</div>';
  } finally {
    btn.disabled = false;
  }
}

async function approveWorkflow() {
  if (!confirm('Are you sure you want to approve and retrigger the workflow for this user?\\n\\nUser UUID: ' + uuid + '\\nApplication ID: ' + applicationId + '\\n\\nThis will start a fresh workflow with TriggerNewWorkflow reset type.')) {
    return;
  }
  
  const btn = document.getElementById("approveBtn");
  const div = document.getElementById("riskResult");
  btn.disabled = true;
  btn.textContent = '⏳ Processing...';
  
  try {
    const res = await fetch("/webhook/verification-portal/retrigger-workflow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userUuid: uuid,
        workflowType: "merchant_lending",
        journeyName: "onboarding",
        reason: "Risk declined retrigger - starting fresh workflow",
        resetType: "TriggerNewWorkflow"
      })
    });
    
    if (!res.ok) {
      throw new Error('API request failed with status ' + res.status);
    }
    
    const responseData = await res.json();
    
    let responseHtml = '<div class="success" style="margin-top: 15px;">✅ Workflow retrigger request sent successfully!</div>';
    responseHtml += '<div style="margin-top: 12px; padding: 12px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #28a745;">';
    responseHtml += '<h3 style="font-size: 13px; margin: 0 0 8px 0;">📄 Response Details:</h3>';
    responseHtml += '<pre style="font-size: 11px; margin: 0; white-space: pre-wrap; word-wrap: break-word; font-family: monospace; background: white; padding: 10px; border-radius: 4px; overflow-x: auto;">' + JSON.stringify(responseData, null, 2) + '</pre>';
    responseHtml += '</div>';
    
    div.innerHTML = div.innerHTML + responseHtml;
    
    alert('✅ Workflow retriggered successfully! Check the response in the Risk Policy tab.');
  } catch(e) {
    const errorHtml = '<div class="error" style="margin-top: 15px;">❌ Error: ' + e.message + '</div>';
    div.innerHTML = div.innerHTML + errorHtml;
    alert('❌ Error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✅ Approve & Retrigger Workflow';
  }
}
</script>
</body>
</html>`;

return [{ json: { html_report: html } }];
