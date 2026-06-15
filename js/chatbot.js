/* ===== SETU AI CHATBOT ===== */

const Chatbot = {
    history: [],
    isOpen: false,
    currentState: 'idle',

    init() {
        this.panel = document.getElementById('chatbot-panel');
        this.toggle = document.getElementById('chatbot-toggle');
        this.closeBtn = document.getElementById('chatbot-close');
        this.messagesDiv = document.getElementById('chatbot-messages');
        this.input = document.getElementById('chatbot-input');
        this.sendBtn = document.getElementById('chatbot-send');

        if (!this.panel) return; // Guard: widget not present

        this.setupEventListeners();
        this.addMessage('bot', "👋 Hi! I'm <strong>Setu</strong>, your AI assistant. I can help you submit complaints, check status, or answer questions about SevaSetu. How can I help?");
        this.addQuickChips(['Check complaint status', 'How to submit?', 'Which department?', 'Expected timeline?']);
    },

    setupEventListeners() {
        this.toggle.addEventListener('click', () => this.togglePanel());
        this.closeBtn.addEventListener('click', () => this.closePanel());
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    },

    togglePanel() {
        if (this.isOpen) this.closePanel();
        else this.openPanel();
    },

    openPanel() {
        this.panel.classList.add('active');
        this.toggle.classList.add('active');
        document.getElementById('chatbot-toggle-icon').innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>';
        this.isOpen = true;
        setTimeout(() => this.input.focus(), 300);
    },

    closePanel() {
        this.panel.classList.remove('active');
        this.toggle.classList.remove('active');
        document.getElementById('chatbot-toggle-icon').innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>';
        this.isOpen = false;
    },

    addMessage(role, html) {
        const msg = document.createElement('div');
        msg.className = `chat-message ${role}`;
        msg.innerHTML = `
            <div class="chat-bubble">
                ${role === 'bot' ? '<div class="bot-avatar-icon" style="display:flex; align-items:center; justify-content:center; width:26px; height:26px; color: var(--primary-blue);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" /></svg></div>' : ''}
                <div class="bubble-text">${html}</div>
            </div>
        `;
        this.messagesDiv.appendChild(msg);
        this.messagesDiv.scrollTop = this.messagesDiv.scrollHeight;
    },

    addQuickChips(chips) {
        const chipsDiv = document.createElement('div');
        chipsDiv.className = 'quick-chips';
        chips.forEach(chip => {
            const btn = document.createElement('button');
            btn.className = 'chip';
            btn.textContent = chip;
            btn.addEventListener('click', () => {
                chipsDiv.remove();
                this.input.value = chip;
                this.sendMessage();
            });
            chipsDiv.appendChild(btn);
        });
        this.messagesDiv.appendChild(chipsDiv);
        this.messagesDiv.scrollTop = this.messagesDiv.scrollHeight;
    },

    showTyping() {
        const typing = document.createElement('div');
        typing.id = 'typing-indicator';
        typing.className = 'chat-message bot';
        typing.innerHTML = `
            <div class="chat-bubble">
                <div class="bot-avatar-icon" style="display:flex; align-items:center; justify-content:center; width:26px; height:26px; color: var(--primary-blue);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" /></svg></div>
                <div class="typing-dots"><span></span><span></span><span></span></div>
            </div>
        `;
        this.messagesDiv.appendChild(typing);
        this.messagesDiv.scrollTop = this.messagesDiv.scrollHeight;
    },

    hideTyping() {
        const typing = document.getElementById('typing-indicator');
        if (typing) typing.remove();
    },

    handleGuidedFlow(text) {
        const lowerText = text.toLowerCase().trim();

        // Global override to main menu
        if (lowerText === 'main menu' || lowerText === 'no, main menu' || lowerText === 'no thanks') {
            this.currentState = 'idle';
            this.addMessage('bot', "How else can I assist you today?");
            this.addQuickChips(['Check complaint status', 'How to submit?', 'Which department?', 'Expected timeline?']);
            return true;
        }

        // Idle state checks
        if (this.currentState === 'idle') {
            if (lowerText === 'check complaint status') {
                this.currentState = 'waiting_for_id';
                this.addMessage('bot', "Please enter your issued complaint ID number (e.g., GD-2024-XXXXX).");
                return true;
            }
            if (lowerText === 'how to submit?') {
                this.currentState = 'waiting_for_submission_method';
                this.addMessage('bot', "Would you like to submit the complaint via our online form or through our automated AI voice call?");
                this.addQuickChips(['Online Form', 'AI Voice Call', 'Main Menu']);
                return true;
            }
            if (lowerText === 'which department?') {
                this.currentState = 'waiting_for_dept_selection';
                this.addMessage('bot', "Select the category of the issue you are facing to see which department handles it:");
                this.addQuickChips(['Water Supply', 'Power Outage', 'Road Damage / Pothole', 'Waste & Garbage', 'Main Menu']);
                return true;
            }
            if (lowerText === 'expected timeline?') {
                this.currentState = 'waiting_for_timeline_action';
                this.addMessage('bot', "Our citizen service charter defines resolution timelines based on priority:<br><br>🚨 <strong>High Priority</strong> (e.g., Water outages): <strong>24-48 hours</strong><br>⚡ <strong>Medium Priority</strong> (e.g., Voltage fluctuations): <strong>3 days</strong><br>🛣️ <strong>Low Priority</strong> (e.g., Road damage): <strong>5-7 working days</strong><br><br>Would you like to track an existing complaint to see its exact resolution date?");
                this.addQuickChips(['Track Complaint', 'Main Menu']);
                return true;
            }
        }

        // Waiting for ID
        if (this.currentState === 'waiting_for_id') {
            this.currentState = 'idle';
            this.addMessage('bot', "We will send the status of this complaint to your registered mobile number. Thank you!");
            this.addQuickChips(['Check complaint status', 'How to submit?', 'Which department?', 'Expected timeline?']);
            return true;
        }

        // Waiting for submission method
        if (this.currentState === 'waiting_for_submission_method') {
            if (lowerText === 'online form') {
                this.currentState = 'waiting_for_open_form';
                this.addMessage('bot', "Great! You can click on the 'Submit Complaint' tab at the top of the portal. You will need your Aadhaar card for quick verification. Shall I open the form for you now?");
                this.addQuickChips(['Yes, open it', 'Main Menu']);
                return true;
            }
            if (lowerText === 'ai voice call') {
                this.currentState = 'waiting_for_go_home';
                this.addMessage('bot', "Wonderful! Click on the 'Raise Complaint with Call' button on the homepage, enter your phone number, and our AI assistant will call you to register your complaint. Shall I take you to the homepage?");
                this.addQuickChips(['Go to homepage', 'Main Menu']);
                return true;
            }
        }

        // Redirection states
        if (this.currentState === 'waiting_for_open_form') {
            if (lowerText === 'yes, open it') {
                this.currentState = 'idle';
                this.addMessage('bot', "Opening the Submit Complaint form...");
                setTimeout(() => { window.location.href = 'submit-complaint.html'; }, 1000);
                return true;
            }
        }

        if (this.currentState === 'waiting_for_go_home') {
            if (lowerText === 'go to homepage') {
                this.currentState = 'idle';
                this.addMessage('bot', "Navigating to homepage...");
                setTimeout(() => { window.location.href = 'index.html'; }, 1000);
                return true;
            }
        }

        // Department selection
        if (this.currentState === 'waiting_for_dept_selection') {
            this.currentState = 'waiting_for_dept_action';
            let deptResponse = "";
            if (lowerText.includes('water')) {
                deptResponse = "This is handled by the <strong>Water Board</strong> department.";
            } else if (lowerText.includes('power') || lowerText.includes('outage')) {
                deptResponse = "This is handled by the <strong>Electricity</strong> department.";
            } else if (lowerText.includes('road') || lowerText.includes('pothole') || lowerText.includes('damage')) {
                deptResponse = "This is handled by the <strong>Roads & Transport</strong> department.";
            } else if (lowerText.includes('waste') || lowerText.includes('garbage')) {
                deptResponse = "This is handled by the <strong>Municipal Services</strong> department.";
            } else {
                deptResponse = "Our smart routing system will auto-classify your issue to the correct department.";
            }

            this.addMessage('bot', `${deptResponse} Would you like to submit a new complaint now?`);
            this.addQuickChips(['Submit Complaint', 'Main Menu']);
            return true;
        }

        if (this.currentState === 'waiting_for_dept_action') {
            if (lowerText === 'submit complaint') {
                this.currentState = 'idle';
                this.addMessage('bot', "Opening the Submit Complaint form...");
                setTimeout(() => { window.location.href = 'submit-complaint.html'; }, 1000);
                return true;
            }
        }

        // Expected timeline redirects
        if (this.currentState === 'waiting_for_timeline_action') {
            if (lowerText === 'track complaint') {
                this.currentState = 'idle';
                this.addMessage('bot', "Opening the Track Complaint page...");
                setTimeout(() => { window.location.href = 'track-complaint.html'; }, 1000);
                return true;
            }
        }

        return false;
    },

    async sendMessage() {
        const text = this.input.value.trim();
        if (!text || this.sendBtn.disabled) return;

        this.addMessage('user', text);
        this.input.value = '';
        this.sendBtn.disabled = true;
        this.showTyping();

        // Intercept with guided flow logic
        const handled = this.handleGuidedFlow(text);
        if (handled) {
            this.hideTyping();
            this.sendBtn.disabled = false;
            this.input.focus();
            return;
        }

        // Add to history
        this.history.push({ role: 'user', text });

        try {
            const data = JSON.parse(localStorage.getItem('gd_data') || '{}');
            const complaints = (data.complaints || []).slice(0, 20);

            const response = await fetch(`${GrievanceDesk.CONFIG.API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    history: this.history.slice(-10),
                    complaints
                })
            });

            this.hideTyping();

            if (response.ok) {
                const result = await response.json();
                const reply = result.reply || "Sorry, I couldn't process that. Please try again.";
                this.addMessage('bot', reply);
                this.history.push({ role: 'model', text: reply });
            } else {
                this.addMessage('bot', "⚠️ I'm having trouble connecting. Please try again in a moment.");
            }
        } catch (error) {
            this.hideTyping();
            this.addMessage('bot', "⚠️ I appear to be offline. Please ensure the backend server is running.");
        } finally {
            this.sendBtn.disabled = false;
            this.input.focus();
        }
    }
};

document.addEventListener('DOMContentLoaded', () => Chatbot.init());
