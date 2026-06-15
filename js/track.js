/* ===== TRACK COMPLAINT LOGIC ===== */

const TrackPage = {
    init() {
        this.input = document.getElementById('track-input');
        this.btn = document.getElementById('track-btn');
        this.resultsCard = document.getElementById('complaint-card');
        this.noResults = document.getElementById('no-results');
        
        this.setupEventListeners();
        this.checkUrlParams();
    },

    setupEventListeners() {
        this.btn.addEventListener('click', () => this.handleSearch());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
    },

    checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (id) {
            this.input.value = id;
            this.handleSearch();
        }
    },

    handleSearch() {
        const query = this.input.value.trim().toUpperCase();
        if (!query) {
            this.shakeInput();
            return;
        }

        const complaints = GrievanceDesk.getComplaints();
        const complaint = complaints.find(c => c.id === query || c.mobile === query);

        if (complaint) {
            this.displayComplaint(complaint);
        } else {
            this.showNoResults();
        }
    },

    shakeInput() {
        const container = document.getElementById('search-container');
        container.classList.add('shake');
        setTimeout(() => container.classList.remove('shake'), 500);
    },

    displayComplaint(complaint) {
        this.noResults.style.display = 'none';
        this.resultsCard.style.display = 'block';
        
        // Populate basic details
        document.getElementById('display-id').innerText = complaint.id;
        document.getElementById('display-desc').innerText = complaint.description;
        document.getElementById('display-dept').innerText = complaint.department;
        document.getElementById('display-date').innerText = GrievanceDesk.formatDate(complaint.dateSubmitted);
        document.getElementById('display-officer').innerText = complaint.officer;
        document.getElementById('display-resolution').innerText = GrievanceDesk.formatDate(complaint.expectedResolution);
        
        // Status badge
        const badge = document.getElementById('status-badge');
        let badgeIcon = '';
        if (complaint.status === 'Resolved') {
            badgeIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; display: inline-block; vertical-align: middle;"><polyline points="20 6 9 17 4 12" /></svg>`;
            badge.innerHTML = `${badgeIcon}Resolved`;
            badge.className = 'status-badge resolved';
        } else {
            badgeIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; display: inline-block; vertical-align: middle;"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" /></svg>`;
            badge.innerHTML = `${badgeIcon}${complaint.status}`;
            badge.className = 'status-badge';
        }

        // Display AI Insights if available
        const aiSection = document.getElementById('ai-insights-section');
        if (complaint.aiData) {
            aiSection.style.display = 'block';
            document.getElementById('ai-analysis').innerText = complaint.aiData.aiAnalysis || 'N/A';
            document.getElementById('ai-class').innerText = complaint.aiData.aiClassification || 'N/A';
            document.getElementById('ai-cluster').innerText = complaint.aiData.aiClusteringTag || 'N/A';
        } else {
            aiSection.style.display = 'none';
        }

        // Build Timeline
        this.buildTimeline(complaint);

        // Phase 6: AI Resolution Predictor
        this.loadAIPrediction(complaint);

        // Scroll to results
        this.resultsCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    buildTimeline(complaint) {
        const container = document.getElementById('timeline-container');
        const stages = ['Received', 'Assigned', 'In Progress', 'Resolved'];
        const currentStatus = complaint.status;
        const timelineData = complaint.timeline || [];

        let html = '<div class="timeline-progress" id="progress-bar"></div>';
        
        stages.forEach((stage, index) => {
            const entry = timelineData.find(t => t.status === stage);
            const isCompleted = stages.indexOf(currentStatus) >= index;
            const isActive = currentStatus === stage;
            
            let icon = '';
            if (stage === 'Received' || stage === 'Resolved') {
                icon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><polyline points="20 6 9 17 4 12" /></svg>`;
            } else if (stage === 'Assigned') {
                icon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>`;
            } else if (stage === 'In Progress') {
                icon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" /></svg>`;
            }
            
            html += `
                <div class="timeline-step">
                    <div class="step-circle ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}">
                        ${icon}
                    </div>
                    <div class="step-text ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}">${stage}</div>
                    <div class="step-date">${entry ? entry.date : (isCompleted ? 'Done' : 'Pending')}</div>
                </div>
            `;
        });

        container.innerHTML = html;

        // Animate progress bar
        setTimeout(() => {
            const progressBar = document.getElementById('progress-bar');
            const progress = (stages.indexOf(currentStatus) / (stages.length - 1)) * 100;
            progressBar.style.width = `${progress}%`;
        }, 100);
    },

    showNoResults() {
        this.resultsCard.style.display = 'none';
        this.noResults.style.display = 'block';
    },

    async loadAIPrediction(complaint) {
        const section = document.getElementById('ai-predict-section');
        if (!section || complaint.status === 'Resolved') {
            if (section) section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        document.getElementById('predict-days').textContent = '...';
        document.getElementById('predict-confidence').textContent = 'Loading';
        document.getElementById('predict-suggestion').textContent = 'Calculating your estimate...';

        const complaints = GrievanceDesk.getComplaints();
        const clusterTag = complaint.aiData?.aiClusteringTag || 'General';
        const similarOpenCount = complaints.filter(c =>
            c.aiData?.aiClusteringTag === clusterTag &&
            c.status !== 'Resolved' &&
            c.id !== complaint.id
        ).length;

        try {
            const response = await fetch(`${GrievanceDesk.CONFIG.API_BASE_URL}/api/predict-resolution`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    department: complaint.department,
                    priorityLevel: complaint.aiData?.aiPriorityLevel || complaint.priority || 'Medium',
                    clusterTag,
                    similarOpenCount
                })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.estimatedDays) {
                    document.getElementById('predict-days').textContent = `~${data.estimatedDays} days`;
                    const confBadge = document.getElementById('predict-confidence');
                    confBadge.textContent = data.confidence;
                    confBadge.className = 'predict-confidence-badge conf-' + (data.confidence || 'medium').toLowerCase();
                    document.getElementById('predict-suggestion').textContent = data.suggestion || 'Keep your complaint ID handy for follow-up.';
                }
            } else {
                section.style.display = 'none';
            }
        } catch (e) {
            section.style.display = 'none';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => TrackPage.init());
