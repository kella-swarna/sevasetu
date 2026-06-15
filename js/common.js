/* ===== SEED DATA INITIALIZATION ===== */
const SEED_DATA = {
    complaints: [
        {
            id: "GD-2024-04821",
            name: "Rajesh Sharma",
            mobile: "9876543210",
            email: "rajesh@email.com",
            department: "Water Board",
            area: "Banjara Hills Zone 4",
            description: "No water supply for the past 3 days in our area. Multiple residents affected.",
            fileName: "",
            status: "In Progress",
            priority: "High",
            dateSubmitted: "2025-04-14",
            officer: "Ramesh Kumar",
            timeline: [
                { status: "Received", date: "2025-04-14", time: "09:00 AM", note: "Complaint received" },
                { status: "Assigned", date: "2025-04-15", time: "10:30 AM", note: "Assigned to Ramesh Kumar" },
                { status: "In Progress", date: "2025-04-15", time: "02:00 PM", note: "Officer is investigating the issue" }
            ],
            expectedResolution: "2025-04-16",
            aiData: {
                aiAnalysis: "The citizen reported a complete halt of water supply in Banjara Hills Zone 4 lasting for 3 days. Multiple residents are facing acute water shortage. Requires immediate dispatch of water tankers and pipeline inspection.",
                aiClassification: "Water Board",
                aiClusteringTag: "Water Supply Outage",
                aiPriorityScore: 9,
                aiPriorityLevel: "High"
            }
        },
        {
            id: "GD-2024-04822",
            name: "Priya Patel",
            mobile: "9823456789",
            email: "priya@email.com",
            department: "Electricity",
            area: "Jubilee Hills",
            description: "Frequent power cuts during evening hours. Voltage fluctuations damaging appliances.",
            fileName: "",
            status: "Pending",
            priority: "Medium",
            dateSubmitted: "2025-04-13",
            officer: "Unassigned",
            timeline: [
                { status: "Received", date: "2025-04-13", time: "11:00 AM", note: "Complaint received" }
            ],
            expectedResolution: "2025-04-15",
            aiData: {
                aiAnalysis: "Consistent power cuts reported during evening hours in Jubilee Hills. The voltage fluctuations pose a significant risk to household electrical appliances.",
                aiClassification: "Electricity",
                aiClusteringTag: "Power Fluctuation",
                aiPriorityScore: 6,
                aiPriorityLevel: "Medium"
            }
        },
        {
            id: "GD-2024-04823",
            name: "Amit Kumar",
            mobile: "9123456780",
            email: "amit@email.com",
            department: "Roads & Transport",
            area: "Madhapur",
            description: "Huge potholes on the main road causing traffic congestion and safety hazards.",
            fileName: "",
            status: "Resolved",
            priority: "Low",
            dateSubmitted: "2025-04-12",
            officer: "Anita Verma",
            timeline: [
                { status: "Received", date: "2025-04-12", time: "10:00 AM", note: "Complaint received" },
                { status: "Assigned", date: "2025-04-12", time: "02:00 PM", note: "Assigned to Anita Verma" },
                { status: "In Progress", date: "2025-04-13", time: "09:00 AM", note: "Repair work started" },
                { status: "Resolved", date: "2025-04-14", time: "05:00 PM", note: "Potholes filled and road cleared" }
            ],
            expectedResolution: "2025-04-14",
            aiData: {
                aiAnalysis: "Large potholes identified on the main road in Madhapur. This is leading to traffic bottlenecks and potential safety hazards for commuters.",
                aiClassification: "Roads & Transport",
                aiClusteringTag: "Pothole Repair",
                aiPriorityScore: 4,
                aiPriorityLevel: "Low"
            }
        }
    ],
    officers: [
        { id: "OFF-001", name: "Ramesh Kumar", department: "Water Board", email: "ramesh@gov.in", initials: "RK", status: "Active" },
        { id: "OFF-002", name: "Suresh Singh", department: "Electricity", email: "suresh@gov.in", initials: "SS", status: "Active" },
        { id: "OFF-003", name: "Anita Verma", department: "Roads & Transport", email: "anita@gov.in", initials: "AV", status: "Active" },
        { id: "OFF-004", name: "Deepak Mishra", department: "Municipal Services", email: "deepak@gov.in", initials: "DM", status: "Active" }
    ],
    departments: [
        { id: "DEPT-001", name: "Water Board", head: "Ramesh Kumar", count: 12, status: "Active" },
        { id: "DEPT-002", name: "Electricity", head: "Suresh Singh", count: 8, status: "Active" },
        { id: "DEPT-003", name: "Roads & Transport", head: "Anita Verma", count: 15, status: "Active" },
        { id: "DEPT-004", name: "Municipal Services", head: "Deepak Mishra", count: 20, status: "Active" },
        { id: "DEPT-005", name: "Public Health", head: "Dr. Reddy", count: 10, status: "Active" }
    ],
    auth: {
        admin: { email: "admin@gov.in", password: "admin123", name: "System Admin" },
        officer: { email: "officer@gov.in", password: "officer123", name: "Ramesh Kumar", department: "Water Board" }
    }
};

/* ===== CORE UTILITIES ===== */
const GrievanceDesk = {
    CONFIG: {
        API_BASE_URL: 'https://sevaasetu-backend-skj8.onrender.com'
    },

    async init() {
        // 1. Try to load from Backend
        await this.loadFromBackend();

        // 2. Fallback to SEED if nothing exists
        let data = localStorage.getItem('gd_data');
        if (!data || data === '{}') {
            localStorage.setItem('gd_data', JSON.stringify(SEED_DATA));
            await this.syncWithBackend();
        }

        this.setupNavbar();
        this.initLoginModals();
        this.initAnimations();
    },

    async loadFromBackend() {
        try {
            const response = await fetch(`${this.CONFIG.API_BASE_URL}/api/data`);
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    localStorage.setItem('gd_data', JSON.stringify(result.data));
                    console.log('✅ Synchronized with JSON Cloud Database');
                    return true;
                }
            }
        } catch (e) {
            console.warn('⚠️ Offline Mode: Backend not reachable');
        }
        return false;
    },

    async syncWithBackend() {
        try {
            const data = JSON.parse(localStorage.getItem('gd_data'));
            await fetch(`${this.CONFIG.API_BASE_URL}/api/data`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } catch (e) {
            console.warn('⚠️ Sync failed: Saved to local memory only');
        }
    },

    getData() {
        return JSON.parse(localStorage.getItem('gd_data') || '{}');
    },

    saveData(data) {
        localStorage.setItem('gd_data', JSON.stringify(data));
        this.syncWithBackend();
    },

    getComplaints() {
        return this.getData().complaints || [];
    },

    saveComplaint(complaint) {
        const data = this.getData();
        const index = data.complaints.findIndex(c => c.id === complaint.id);
        if (index > -1) data.complaints[index] = complaint;
        else data.complaints.unshift(complaint);
        this.saveData(data);
    },

    getOfficers() {
        return this.getData().officers || [];
    },

    saveOfficer(officer) {
        const data = this.getData();
        const index = data.officers.findIndex(o => o.id === officer.id);
        if (index > -1) data.officers[index] = officer;
        else data.officers.unshift(officer);
        this.saveData(data);
    },

    getDepartments() {
        return this.getData().departments || [];
    },

    saveDepartment(dept) {
        const data = this.getData();
        const index = data.departments.findIndex(d => d.id === dept.id);
        if (index > -1) data.departments[index] = dept;
        else data.departments.unshift(dept);
        this.saveData(data);
    },

    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await fetch(`${this.CONFIG.API_BASE_URL}/api/upload`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            return result.success ? result.filePath : null;
        } catch (e) {
            console.error('Upload Error:', e);
            return null;
        }
    },

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container') || this.createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> <span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    },

    setupNavbar() {
        const toggle = document.querySelector('.mobile-toggle');
        const links = document.querySelector('.nav-links');
        if (toggle && links) {
            toggle.addEventListener('click', () => links.classList.toggle('active'));
        }
    },

    initAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('visible');
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    },

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    },

    generateID() {
        return `GD-2024-${Math.floor(10000 + Math.random() * 90000)}`;
    },

    checkAuth(role) {
        const user = JSON.parse(sessionStorage.getItem('gd_user'));
        if (!user || (role && user.role !== role)) {
            window.location.href = 'index.html';
            return null;
        }
        return user;
    },

    logout() {
        sessionStorage.removeItem('gd_user');
        window.location.href = 'index.html';
    },

    initLoginModals() {
        let modal = document.getElementById('login-modal');
        if (!modal) return;
        const form = document.getElementById('login-form');
        const officerBtn = document.getElementById('officer-login-btn');
        const adminBtn = document.getElementById('admin-login-btn');
        const closeBtn = modal.querySelector('.close-modal');
        let currentRole = '';

        const modalTitle = document.getElementById('modal-title');

        if (officerBtn) officerBtn.onclick = () => { 
            currentRole = 'officer'; 
            if (modalTitle) modalTitle.textContent = 'Officer Login';
            modal.classList.add('active'); 
        };
        if (adminBtn) adminBtn.onclick = () => { 
            currentRole = 'admin'; 
            if (modalTitle) modalTitle.textContent = 'Admin Login';
            modal.classList.add('active'); 
        };
        if (closeBtn) closeBtn.onclick = () => modal.classList.remove('active');
        
        form.onsubmit = (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-password').value;
            const data = this.getData();
            const authData = data.auth || SEED_DATA.auth;
            const user = (currentRole === 'admin') ? authData.admin : authData.officer;

            if (email === user.email && pass === user.password) {
                sessionStorage.setItem('gd_user', JSON.stringify({ role: currentRole, ...user }));
                window.location.href = currentRole === 'admin' ? 'admin-dashboard.html' : 'officer-dashboard.html';
            } else {
                this.showToast('Invalid credentials', 'error');
            }
        };
    }
};

document.addEventListener('DOMContentLoaded', () => GrievanceDesk.init());
