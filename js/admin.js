/* ===== ADMIN DASHBOARD LOGIC ===== */

const Admin = {
    init() {
        this.user = GrievanceDesk.checkAuth('admin');
        if (!this.user) return;

        this.tbody = document.getElementById('complaints-tbody');
        this.statusFilter = document.getElementById('status-filter');
        this.searchInput = document.getElementById('table-search-input');
        
        this.currentAssignId = null;

        this.loadDashboard();
        this.setupEventListeners();
    },

    loadDashboard() {
        const complaints = GrievanceDesk.getComplaints();
        this.updateStats(complaints);
        this.renderTable(complaints);
        this.loadOfficers();
    },

    updateStats(complaints) {
        const stats = {
            total: complaints.length,
            pending: complaints.filter(c => c.status === 'Pending').length,
            progress: complaints.filter(c => c.status === 'In Progress').length,
            resolved: complaints.filter(c => c.status === 'Resolved').length
        };

        this.animateValue('stat-total', 0, stats.total, 1000);
        this.animateValue('stat-pending', 0, stats.pending, 1000);
        this.animateValue('stat-progress', 0, stats.progress, 1000);
        this.animateValue('stat-resolved', 0, stats.resolved, 1000);
    },

    animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString();
            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    },

    renderTable(complaints) {
        this.tbody.innerHTML = '';
        complaints.forEach(c => {
            const row = document.createElement('tr');
            
            // Extract AI data or fallback
            const aiClass = c.aiData ? c.aiData.aiClassification : c.department;
            const cluster = c.aiData ? c.aiData.aiClusteringTag : 'N/A';
            const score = c.aiData ? c.aiData.aiPriorityScore : '-';
            const priorityLevel = c.aiData ? c.aiData.aiPriorityLevel : c.priority;

            // Phase 4: Critical row highlight
            if (priorityLevel === 'Critical') {
                row.classList.add('critical-row');
            }
            
            // Color code the priority score
            let scoreBadge = '-';
            if (score !== '-') {
                const color = priorityLevel === 'Critical' ? '#7f1d1d' : (score >= 8 ? 'var(--danger-red)' : (score >= 5 ? '#f39c12' : 'var(--success-green)'));
                let iconSvg = '';
                if (priorityLevel === 'Critical' || score >= 8) {
                    iconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; display: inline-block; vertical-align: middle;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>`;
                } else {
                    iconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; display: inline-block; vertical-align: middle;"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>`;
                }
                const label = priorityLevel === 'Critical' ? `Critical` : priorityLevel;
                scoreBadge = `<span style="background: ${color}; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 12px; display: inline-flex; align-items: center;">${iconSvg}${score}/10 (${label})</span>`;
            }

            row.innerHTML = `
                <td><strong>${c.id}</strong></td>
                <td>${c.name}</td>
                <td><span style="font-size: 13px; background: #eef2ff; color: var(--primary-blue); padding: 4px 8px; border-radius: 4px;">${aiClass}</span></td>
                <td><span style="font-size: 12px; color: var(--muted-gray-text);">#${cluster}</span></td>
                <td><span class="status-pill ${c.status.toLowerCase().replace(' ', '-')}">${c.status}</span></td>
                <td>${scoreBadge}</td>
                <td>
                    <span class="action-btn" onclick="Admin.viewComplaint('${c.id}')">View</span>
                    ${c.fileName ? `<a href="${GrievanceDesk.CONFIG.API_BASE_URL}${c.fileName}" target="_blank" class="action-btn" style="background:#10b981">Evidence</a>` : ''}
                    ${c.officer === 'Unassigned' ? `<button class="assign-btn-small" onclick="Admin.openAssignModal('${c.id}')">Assign</button>` : ''}
                </td>
            `;
            this.tbody.appendChild(row);
        });
    },

    loadOfficers() {
        const officers = GrievanceDesk.getOfficers();
        const select = document.getElementById('officer-select');
        select.innerHTML = '<option value="" disabled selected>Select Officer</option>';
        officers.forEach(o => {
            select.innerHTML += `<option value="${o.name}">${o.name} (${o.department})</option>`;
        });
    },

    setupEventListeners() {
        this.statusFilter.addEventListener('change', () => this.filterTable());
        this.searchInput.addEventListener('input', () => this.filterTable());
        
        const cSearch = document.getElementById('complaints-search-input');
        if (cSearch) {
            cSearch.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('#all-complaints-tbody tr');
                rows.forEach(row => {
                    const text = row.innerText.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
        
        document.getElementById('logout-btn').addEventListener('click', () => GrievanceDesk.logout());
        
        // Modal events
        document.querySelector('.close-modal').addEventListener('click', () => this.closeModal());
        document.getElementById('confirm-assign').addEventListener('click', () => this.assignOfficer());
    },

    filterTable() {
        const status = this.statusFilter.value;
        const search = this.searchInput.value.toLowerCase();
        let complaints = GrievanceDesk.getComplaints();

        // Phase 4: Critical filter
        if (status === 'Critical') {
            complaints = complaints.filter(c => (c.aiData?.aiPriorityLevel || c.priority) === 'Critical');
        } else if (status !== 'All') {
            complaints = complaints.filter(c => c.status === status);
        }

        if (search) {
            complaints = complaints.filter(c => 
                c.id.toLowerCase().includes(search) || 
                c.name.toLowerCase().includes(search) || 
                c.department.toLowerCase().includes(search)
            );
        }

        this.renderTable(complaints);
    },

    openAssignModal(id) {
        this.currentAssignId = id;
        document.getElementById('assign-id').innerText = id;
        document.getElementById('assign-modal').classList.add('active');
        // Clear old recommendations
        const recContainer = document.getElementById('ai-officer-rec');
        if (recContainer) recContainer.innerHTML = '<div style="color:#6b7280;font-size:13px;padding:8px 0;display:flex;align-items:center;gap:6px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#1a56db;"><path d="M12 2v2M8 4h8M5 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8zM9 13h.01M15 13h.01M9 17h6" /></svg> <span>Loading AI recommendations...</span></div>';
        this.fetchOfficerRecommendations(id);
    },

    async fetchOfficerRecommendations(complaintId) {
        const recContainer = document.getElementById('ai-officer-rec');
        if (!recContainer) return;

        try {
            const complaints = GrievanceDesk.getComplaints();
            const complaint = complaints.find(c => c.id === complaintId);
            const officers = GrievanceDesk.getOfficers();

            const response = await fetch(`${GrievanceDesk.CONFIG.API_BASE_URL}/api/recommend-officer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ complaint, officers, allComplaints: complaints })
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success && result.recommendations && result.recommendations.length > 0) {
                    const top = result.recommendations.slice(0, 2);
                    recContainer.innerHTML = `
                        <div style="font-size:12px;font-weight:600;color:#1a56db;margin-bottom:8px;display:flex;align-items:center;gap:4px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M8 4h8M5 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8zM9 13h.01M15 13h.01M9 17h6" /></svg> <span>AI Recommendations</span></div>
                        ${top.map((r, i) => `
                            <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:${i === 0 ? '#eff6ff' : '#f8fafc'};border-radius:8px;margin-bottom:6px;cursor:pointer;border:1.5px solid ${i === 0 ? '#bfdbfe' : '#e2e8f0'};" onclick="document.getElementById('officer-select').value='${r.name}'">
                                <span style="background:${i === 0 ? '#1a56db' : '#6b7280'};color:white;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700;">${r.score}/10</span>
                                <div>
                                    <div style="font-size:13px;font-weight:600;color:#1e293b;display:flex;align-items:center;gap:4px;">${i === 0 ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>' : ''}${r.name}</div>
                                    <div style="font-size:11px;color:#64748b">${r.reason}</div>
                                </div>
                            </div>
                        `).join('')}
                    `;
                } else {
                    recContainer.innerHTML = '<div style="color:#6b7280;font-size:13px;padding:8px 0">No AI recommendations available.</div>';
                }
            } else {
                recContainer.innerHTML = '<div style="color:#9ca3af;font-size:13px;padding:8px 0;display:flex;align-items:center;gap:6px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg> <span>AI offline — select manually below.</span></div>';
            }
        } catch (e) {
            if (recContainer) recContainer.innerHTML = '<div style="color:#9ca3af;font-size:13px;padding:8px 0;display:flex;align-items:center;gap:6px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg> <span>Backend not running — select manually.</span></div>';
        }
    },

    closeModal() {
        document.getElementById('assign-modal').classList.remove('active');
    },

    assignOfficer() {
        const officerName = document.getElementById('officer-select').value;
        if (!officerName) {
            GrievanceDesk.showToast('Please select an officer', 'error');
            return;
        }

        const complaints = GrievanceDesk.getComplaints();
        const complaint = complaints.find(c => c.id === this.currentAssignId);
        
        complaint.officer = officerName;
        complaint.status = 'In Progress'; // Automatically move to In Progress when assigned
        complaint.timeline.push({
            status: 'Assigned',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            note: `Assigned to ${officerName}`
        });

        GrievanceDesk.saveComplaint(complaint);
        GrievanceDesk.showToast(`Complaint assigned to ${officerName}`);
        this.closeModal();
        this.loadDashboard();
    },

    viewComplaint(id) {
        window.location.href = `track-complaint.html?id=${id}`;
    },

    /* ===== NEW MODULES ===== */
    loadAllComplaints() {
        const tbody = document.getElementById('all-complaints-tbody');
        const complaints = GrievanceDesk.getComplaints();
        tbody.innerHTML = '';
        complaints.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${c.id}</strong></td>
                <td>${c.name}</td>
                <td>${c.department}</td>
                <td><span class="status-pill ${c.status.toLowerCase().replace(' ', '-')}">${c.status}</span></td>
                <td>${c.dateSubmitted}</td>
                <td><span class="action-btn" onclick="Admin.viewComplaint('${c.id}')">View</span></td>
            `;
            tbody.appendChild(row);
        });
    },

    loadOfficersList() {
        const grid = document.getElementById('officers-grid');
        const officers = GrievanceDesk.getOfficers();
        grid.innerHTML = '';
        officers.forEach(o => {
            const card = document.createElement('div');
            card.className = 'directory-card';
            card.innerHTML = `
                <div class="card-top">
                    <div class="card-avatar">${o.initials}</div>
                    <div>
                        <div class="card-title">${o.name}</div>
                        <div class="card-subtitle">${o.department}</div>
                    </div>
                </div>
                <div class="card-info">
                    <div class="info-row"><span class="info-label">Email:</span><span class="info-value">${o.email}</span></div>
                    <div class="info-row"><span class="info-label">Status:</span><span class="info-value" style="color:var(--success-green)">${o.status}</span></div>
                </div>
                <div class="card-actions">
                    <div class="btn-icon-small edit">Edit</div>
                    <div class="btn-icon-small view">Activity</div>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    loadDepartmentsList() {
        const grid = document.getElementById('departments-grid');
        const departments = GrievanceDesk.getDepartments();
        grid.innerHTML = '';
        departments.forEach(d => {
            const card = document.createElement('div');
            card.className = 'directory-card';
            card.innerHTML = `
                <div class="card-top">
                    <div class="card-avatar" style="background:#f0fdf4; color:var(--success-green)">${d.name.charAt(0)}</div>
                    <div>
                        <div class="card-title">${d.name}</div>
                        <div class="card-subtitle">Head: ${d.head}</div>
                    </div>
                </div>
                <div class="card-info">
                    <div class="info-row"><span class="info-label">Staff Count:</span><span class="info-value">${d.count} Members</span></div>
                    <div class="info-row"><span class="info-label">Status:</span><span class="info-value" style="color:var(--success-green)">${d.status}</span></div>
                </div>
                <div class="card-actions">
                    <div class="btn-icon-small edit">Manage</div>
                    <div class="btn-icon-small view">Analytics</div>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    openOfficerModal() {
        document.getElementById('officer-modal').classList.add('active');
    },

    closeOfficerModal() {
        document.getElementById('officer-modal').classList.remove('active');
    },

    saveNewOfficer() {
        const name = document.getElementById('off-name').value;
        const dept = document.getElementById('off-dept').value;
        const email = document.getElementById('off-email').value;

        if (!name || !email) {
            GrievanceDesk.showToast('Please fill all fields', 'error');
            return;
        }

        const newOff = {
            id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
            name,
            department: dept,
            email,
            initials: name.split(' ').map(n => n[0]).join(''),
            status: 'Active'
        };

        GrievanceDesk.saveOfficer(newOff);
        GrievanceDesk.showToast('New officer added successfully!');
        this.closeOfficerModal();
        this.loadOfficersList();
    },

    openDeptModal() {
        document.getElementById('dept-modal').classList.add('active');
    },

    closeDeptModal() {
        document.getElementById('dept-modal').classList.remove('active');
    },

    saveNewDept() {
        const name = document.getElementById('dept-name').value;
        const head = document.getElementById('dept-head').value;

        if (!name || !head) {
            GrievanceDesk.showToast('Please fill all fields', 'error');
            return;
        }

        const newDept = {
            id: `DEPT-${Math.floor(100 + Math.random() * 900)}`,
            name,
            head,
            count: 1,
            status: 'Active'
        };

        GrievanceDesk.saveDepartment(newDept);
        GrievanceDesk.showToast('Department created successfully!');
        this.closeDeptModal();
        this.loadDepartmentsList();
    }
};

// Global switchView function updated
function switchView(view) {
    const views = ['dashboard', 'analytics', 'complaints', 'officers', 'departments', 'settings'];
    views.forEach(v => {
        const el = document.getElementById('view-' + v);
        if (el) el.style.display = v === view ? 'block' : 'none';
    });

    const titles = {
        'dashboard': 'Dashboard',
        'analytics': 'AI Analytics',
        'complaints': 'All Complaints',
        'officers': 'Manage Officers',
        'departments': 'Departments',
        'settings': 'Settings'
    };
    document.getElementById('page-title-text').textContent = titles[view];
    
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById('nav-' + view).classList.add('active');

    // Load data based on view
    if (view === 'dashboard') Admin.loadDashboard();
    if (view === 'analytics') typeof Analytics !== 'undefined' ? Analytics.init() : null;
    if (view === 'complaints') Admin.loadAllComplaints();
    if (view === 'officers') Admin.loadOfficersList();
    if (view === 'departments') Admin.loadDepartmentsList();
}

document.addEventListener('DOMContentLoaded', () => Admin.init());
window.Admin = Admin;
window.switchView = switchView;
