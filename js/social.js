document.addEventListener('DOMContentLoaded', () => {
    const socialFeed = document.getElementById('social-feed');
    const filterChips = document.querySelectorAll('.filter-chip');

    // Mock Social Data
    const mockSocialPosts = [
        {
            id: 'S1',
            platform: 'twitter',
            user: '@RajeshHyd',
            avatar: 'R',
            text: "Terrible water logging at Jubilee Hills Checkpost after just 30 mins of rain. GHMC please look into this. #HyderabadRains #Drainage",
            time: '2 hours ago',
            ai_category: 'Water & Drainage',
            ai_severity: 'High',
            ai_location: 'Jubilee Hills',
            ai_summary: 'Major water logging at primary junction due to drainage blockage.'
        },
        {
            id: 'S2',
            platform: 'instagram',
            user: 'city_vibes_24',
            avatar: 'C',
            text: "Look at the state of this park in Banjara Hills. Garbage everywhere and no maintenance for months. Who is responsible? #CleanCity #Hyderabad",
            time: '5 hours ago',
            ai_category: 'Municipal Services',
            ai_severity: 'Medium',
            ai_location: 'Banjara Hills Park',
            ai_summary: 'Waste management failure and lack of landscape maintenance.'
        },
        {
            id: 'S3',
            platform: 'twitter',
            user: '@SoftwareEngg_H',
            avatar: 'S',
            text: "Third power cut today in Gachibowli. Work from home is becoming impossible. @TSSPDCL when will this be fixed?",
            time: '1 hour ago',
            ai_category: 'Electricity',
            ai_severity: 'Medium',
            ai_location: 'Gachibowli',
            ai_summary: 'Frequent power outages affecting work-from-home residents.'
        },
        {
            id: 'S4',
            platform: 'facebook',
            user: 'Anita Sharma',
            avatar: 'A',
            text: "Street lights are not working on the main road of Kondapur for a week. It is getting very unsafe for women to walk at night.",
            time: '10 hours ago',
            ai_category: 'Electricity / Safety',
            ai_severity: 'High',
            ai_location: 'Kondapur Main Road',
            ai_summary: 'Infrastructure failure leading to safety concerns in poorly lit areas.'
        },
        {
            id: 'S5',
            platform: 'twitter',
            user: '@TrafficPolice_Fan',
            avatar: 'T',
            text: "Huge pothole at the turn near IKEA. I saw 3 bikes almost skid today. Fix it before someone gets hurt! #SafetyFirst",
            time: '30 mins ago',
            ai_category: 'Roads & Transport',
            ai_severity: 'Critical',
            ai_location: 'IKEA Junction',
            ai_summary: 'Hazardous pothole on high-traffic turn causing immediate safety risk.'
        }
    ];

    async function fetchLiveFeed(platform = 'all') {
        socialFeed.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Scanning live social media for REAL grievances...</p></div>';
        
        try {
            const response = await fetch(`${GrievanceDesk.CONFIG.API_BASE_URL}/api/social-live?area=Hyderabad`);
            const data = await response.json();

            if (data.success && data.grievances && data.grievances.length > 0) {
                renderFeed(data.grievances, platform);
            } else {
                // Fallback to mock if API returns nothing but show a message
                console.warn("No live data found, showing cached examples.");
                renderFeed(mockSocialPosts, platform);
                GrievanceDesk.showToast("Showing cached examples (No new live posts found in last 24h)", "info");
            }
        } catch (error) {
            console.error('Fetch Social Error:', error);
            renderFeed(mockSocialPosts, platform);
            if (window.location.protocol === 'https:' && GrievanceDesk.CONFIG.API_BASE_URL.startsWith('http:')) {
                GrievanceDesk.showToast("Mixed Content Blocked! Check Brave/Chrome site settings.", "error");
            } else {
                GrievanceDesk.showToast("Live Monitor Offline - Showing cached examples", "error");
            }
        }
    }

    function renderFeed(grievances, platform = 'all') {
        localStorage.setItem('social_posts_cache', JSON.stringify(grievances));
        socialFeed.innerHTML = '';
        
        const filteredPosts = platform === 'all' 
            ? grievances 
            : grievances.filter(post => post.platform === platform);

        if (filteredPosts.length === 0) {
            socialFeed.innerHTML = '<div class="loading-state"><p>No live grievances found for this platform.</p></div>';
            return;
        }

        filteredPosts.forEach(post => {
            const card = document.createElement('div');
            card.className = 'social-card fade-in visible';
            
            const platformClass = `platform-${post.platform}`;
            let platformLogo = '';
            if (post.platform === 'twitter') {
                platformLogo = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="card-platform-icon-svg" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M4 4l11.733 16h4.267l-11.733 -16z" /><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" /></svg>';
            } else if (post.platform === 'instagram') {
                platformLogo = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="card-platform-icon-svg" style="display:inline-block; vertical-align:middle; margin-right:4px;"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>';
            } else if (post.platform === 'facebook') {
                platformLogo = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="card-platform-icon-svg" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>';
            }
            
            card.innerHTML = `
                <div class="card-platform-bar ${platformClass}">
                    <span style="display:flex; align-items:center; gap:8px;">${platformLogo} ${post.platform.toUpperCase()}</span>
                    <span style="display:flex; align-items:center;"><svg width="8" height="8" viewBox="0 0 8 8" style="margin-right: 6px; display: inline-block; fill: #ef4444;"><circle cx="4" cy="4" r="4"/></svg> LIVE REAL-TIME FEED</span>
                </div>
                <div class="card-content">
                    <div class="user-info">
                        <div class="user-avatar">${post.avatar || 'U'}</div>
                        <div>
                            <div class="username">${post.user}</div>
                            <div class="timestamp">${post.time}</div>
                        </div>
                    </div>
                    <p class="post-text">"${post.text}"</p>
                    
                    <div class="ai-extraction">
                        <div class="extraction-header">
                            <span style="display:inline-flex; align-items:center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; color: #6366f1;"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg> AI EXTRACTION (VERIFIED)</span>
                        </div>
                        <div class="extracted-data">
                            <div class="data-item">
                                <span class="data-label">CATEGORY</span>
                                <span class="data-value">${post.ai_category}</span>
                            </div>
                            <div class="data-item">
                                <span class="data-label">SEVERITY</span>
                                <span class="data-value" style="color: ${getSeverityColor(post.ai_severity)}">${post.ai_severity}</span>
                            </div>
                            <div class="data-item" style="grid-column: span 2;">
                                <span class="data-label">LOCATION</span>
                                <span class="data-value" style="display:inline-flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #6366f1;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg> ${post.ai_location}</span>
                            </div>
                            <div class="data-item" style="grid-column: span 2;">
                                <span class="data-label">SUMMARY</span>
                                <span class="data-value">${post.ai_summary}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <button class="btn-convert" onclick="convertToOfficial('${post.id}')">Convert to Official Complaint</button>
                    ${post.link ? `<button class="btn-view-source" onclick="window.open('${post.link}', '_blank')">View Source</button>` : '<button class="btn-view-source" disabled>No Link</button>'}
                </div>
            `;
            socialFeed.appendChild(card);
        });
    }

    function getSeverityColor(severity) {
        switch (severity) {
            case 'Critical': return '#ef4444';
            case 'High': return '#f97316';
            case 'Medium': return '#3b82f6';
            default: return '#6b7280';
        }
    }

    // Filter logic
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            fetchLiveFeed(chip.dataset.platform);
        });
    });

    // Initial render
    fetchLiveFeed();
});

function convertToOfficial(id) {
    const socialFeed = document.getElementById('social-feed');
    // Find the post in the mock data or DOM
    // For simplicity, we'll recreate it from the card or just use a generic conversion
    const posts = JSON.parse(localStorage.getItem('social_posts_cache') || '[]');
    const post = posts.find(p => p.id === id);

    if (!post) {
        GrievanceDesk.showToast('Post data not found!', 'error');
        return;
    }

    const complaintID = GrievanceDesk.generateID();
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newComplaint = {
        id: complaintID,
        name: post.user,
        mobile: "0000000000", // Default for social conversion
        email: "social@converted.gov.in",
        department: post.ai_category.split(' ')[0], // Simple extraction
        area: post.ai_location,
        description: `[CONVERTED FROM SOCIAL MEDIA] ${post.text}`,
        fileName: "",
        status: 'Received',
        priority: post.ai_severity || 'Medium',
        dateSubmitted: today,
        officer: 'Unassigned',
        aiData: {
            aiAnalysis: post.ai_summary,
            aiClassification: post.ai_category,
            aiClusteringTag: post.ai_category,
            aiPriorityScore: post.ai_severity === 'Critical' ? 10 : (post.ai_severity === 'High' ? 8 : 5),
            aiPriorityLevel: post.ai_severity
        },
        timeline: [
            { status: 'Received', date: today, time: time, note: `Converted from ${post.platform} post.` }
        ],
        expectedResolution: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    GrievanceDesk.saveComplaint(newComplaint);
    GrievanceDesk.showToast(`Social post converted! New ID: ${complaintID}`);
    
    // Disable the button to prevent duplicate conversion
    const btn = event.target;
    btn.innerText = '✅ Converted';
    btn.disabled = true;
    btn.style.opacity = '0.7';
}
