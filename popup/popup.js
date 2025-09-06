// Aura Popup Script
class AuraPopup {
    constructor() {
        this.init();
    }
    
    async init() {
        await this.loadStats();
        this.setupEventListeners();
        this.checkCurrentSession();
    }
    
    async loadStats() {
        const result = await chrome.storage.local.get(['sessions', 'reflections']);
        const sessions = result.sessions || [];
        const reflections = result.reflections || [];
        
        // Calculate today's stats
        const today = new Date().toDateString();
        const todaySessions = sessions.filter(session => 
            new Date(session.startTime).toDateString() === today
        );
        
        const totalTime = todaySessions.reduce((sum, session) => 
            sum + (session.duration || 0), 0
        );
        
        const totalNudges = todaySessions.reduce((sum, session) => 
            sum + (session.nudgesShown || 0), 0
        );
        
        // Update UI
        document.getElementById('sessions-today').textContent = todaySessions.length;
        document.getElementById('time-today').textContent = 
            Math.round(totalTime / (1000 * 60)) + 'm';
        document.getElementById('nudges-today').textContent = totalNudges;
    }
    
    async checkCurrentSession() {
        const result = await chrome.storage.local.get(['currentSession']);
        const currentSession = result.currentSession;
        
        if (currentSession && currentSession.startTime) {
            const elapsed = Date.now() - currentSession.startTime;
            const remaining = Math.max(0, (currentSession.timeLimit * 60 * 1000) - elapsed);
            
            if (remaining > 0) {
                this.showCurrentSession(currentSession, remaining);
            }
        }
    }
    
    showCurrentSession(session, timeRemaining) {
        const sessionDiv = document.getElementById('current-session');
        sessionDiv.style.display = 'block';
        
        document.getElementById('session-intention').textContent = 
            session.intention.charAt(0).toUpperCase() + session.intention.slice(1);
        
        const minutes = Math.floor(timeRemaining / (1000 * 60));
        const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
        document.getElementById('session-time').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')} left`;
        
        // Update every second
        this.sessionTimer = setInterval(() => {
            this.checkCurrentSession();
        }, 1000);
    }
    
    setupEventListeners() {
        // Start mindful session
        const startButton = document.getElementById('start-mindful-session');
        if (!startButton) {
            console.error('Start mindful session button not found in DOM');
            return;
        }
        
        startButton.addEventListener('click', async (e) => {
            console.log('Start mindful session button clicked');
            e.preventDefault();
            
            // Add visual feedback immediately
            startButton.disabled = true;
            startButton.textContent = 'Starting...';
            
            try {
                console.log('Querying active tab...');
                const tabs = await chrome.tabs.query({active: true, currentWindow: true});
                
                if (!tabs || tabs.length === 0) {
                    throw new Error('No active tab found');
                }
                
                const currentUrl = tabs[0].url;
                console.log('Current URL:', currentUrl);
                
                const supportedSites = [
                    'instagram.com', 'tiktok.com', 'x.com', 
                    'facebook.com', 'linkedin.com'
                ];
                
                const isSupported = supportedSites.some(site => 
                    currentUrl.includes(site)
                );
                
                if (!isSupported) {
                    alert('Please navigate to a supported social media site first (Instagram, TikTok, Twitter, Facebook, or LinkedIn)');
                    return;
                }

                console.log('Site is supported, attempting to send message...');
                
                // Try to ping the content script first
                try {
                    await chrome.tabs.sendMessage(tabs[0].id, { action: 'ping' });
                    console.log('Content script is available');
                } catch (pingError) {
                    console.log('Content script not available, injecting...');
                    
                    // Inject content script
                    try {
                        await chrome.scripting.executeScript({
                            target: { tabId: tabs[0].id },
                            files: ['content/content.js']
                        });
                        console.log('Content script injected');
                        
                        // Wait a moment for script to initialize
                        await new Promise(resolve => setTimeout(resolve, 500));
                    } catch (injectionError) {
                        console.error('Failed to inject content script:', injectionError);
                        throw new Error('Failed to inject content script');
                    }
                }

                // Now try to start the session
                await chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'startMindfulSession'
                });
                
                console.log('Session start message sent successfully');
                window.close();
                
            } catch (error) {
                console.error('Error starting session:', error);
                alert('Failed to start session: ' + error.message);
            } finally {
                // Reset button state
                startButton.disabled = false;
                startButton.textContent = 'Start Mindful Session';
            }
        });
        
        // End current session
        const endButton = document.getElementById('end-session-btn');
        if (endButton) {
            endButton.addEventListener('click', async () => {
                try {
                    const tabs = await chrome.tabs.query({active: true, currentWindow: true});
                    
                    try {
                        await chrome.tabs.sendMessage(tabs[0].id, {
                            action: 'endSession'
                        });
                    } catch (error) {
                        console.error('Content script not available:', error);
                        // Clear session data even if content script fails
                        await chrome.storage.local.remove(['currentSession']);
                    }
                    window.close();
                } catch (error) {
                    console.error('Error ending session:', error);
                }
            });
        }
        
        // View analytics
        const analyticsButton = document.getElementById('view-analytics');
        if (analyticsButton) {
            analyticsButton.addEventListener('click', () => {
                chrome.tabs.create({
                    url: chrome.runtime.getURL('options/options.html#analytics')
                });
            });
        }
        
        // Open settings
        const settingsButton = document.getElementById('open-settings');
        if (settingsButton) {
            settingsButton.addEventListener('click', () => {
                chrome.tabs.create({
                    url: chrome.runtime.getURL('options/options.html')
                });
            });
        }
        
        // Mood buttons
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const mood = e.target.dataset.mood;
                
                // Prevent double-clicks
                if (e.target.classList.contains('processing')) return;
                
                e.target.classList.add('processing');
                
                try {
                    await this.saveMoodEntry(mood);
                    
                    // Visual feedback
                    document.querySelectorAll('.mood-btn').forEach(b => 
                        b.classList.remove('selected')
                    );
                    e.target.classList.add('selected');
                    
                    setTimeout(() => {
                        e.target.classList.remove('selected', 'processing');
                    }, 1000);
                } catch (error) {
                    console.error('Error saving mood:', error);
                    e.target.classList.remove('processing');
                }
            });
        });
    }
    
    async saveMoodEntry(mood) {
        const result = await chrome.storage.local.get(['moodEntries']);
        const moodEntries = result.moodEntries || [];
        
        moodEntries.push({
            timestamp: Date.now(),
            mood: mood
        });
        
        // Keep only last 100 entries
        if (moodEntries.length > 100) {
            moodEntries.splice(0, moodEntries.length - 100);
        }
        
        await chrome.storage.local.set({ moodEntries });
    }
}

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
    new AuraPopup();
});