// Aura Background Script
class AuraBackground {
    constructor() {
        this.blockedSites = new Set();
        this.blockingActive = false;
        this.init();
    }
    
    async init() {
        await this.loadBlockedSites();
        this.setupMessageListeners();
        this.setupAlarmListeners();
        this.setupInstallListener();
        this.setupWebNavigation();
    }
    
    setupMessageListeners() {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            // Handle async responses
            let responseSent = false;
            
            // Function to send response if not already sent
            const safeSendResponse = (response) => {
                if (!responseSent && chrome.runtime.lastError) {
                    console.error('Error sending response:', chrome.runtime.lastError);
                    return;
                }
                if (!responseSent) {
                    responseSent = true;
                    sendResponse(response);
                }
            };
            
            // Handle different message types
            const handleRequest = async () => {
                try {
                    switch (request.action) {
                        case 'setSessionAlarm':
                            this.setSessionAlarm(request.timeLimit);
                            safeSendResponse({ success: true });
                            break;
                            
                        case 'addBlockedSite':
                            await this.addBlockedSite(request.url, request.timeLimit);
                            safeSendResponse({ success: true });
                            break;
                            
                        case 'removeBlockedSite':
                            await this.removeBlockedSite(request.url);
                            safeSendResponse({ success: true });
                            break;
                            
                        case 'getBlockedSites':
                            const sites = await this.getBlockedSites();
                            safeSendResponse({ sites });
                            break;
                            
                        case 'getBlockTimeRemaining':
                            const time = await this.getBlockTimeRemaining(request.url);
                            safeSendResponse({ timeRemaining: time });
                            break;
                            
                        case 'toggleBlocking':
                            await this.toggleBlocking(request.active);
                            safeSendResponse({ success: true });
                            break;
                            
                        case 'openOptions':
                            chrome.runtime.openOptionsPage();
                            safeSendResponse({ success: true });
                            break;
                            
                        default:
                            safeSendResponse({ error: 'Unknown action' });
                    }
                } catch (error) {
                    console.error('Error handling message:', error);
                    safeSendResponse({ error: error.message });
                }
            };
            
            // Handle the request
            handleRequest();
            
            // Return true to indicate we want to send a response asynchronously
            return true;
        });
    }
    
    async getBlockTimeRemaining(url) {
        const sites = await this.getBlockedSites();
        const normalizedUrl = this.normalizeUrl(url);
        
        for (const site of sites) {
            if (site.url === normalizedUrl) {
                if (site.timeLimit === 0) return 0; // Blocked indefinitely
                const timeElapsed = Date.now() - site.addedAt;
                const timeRemaining = site.timeLimit - timeElapsed;
                return Math.max(0, timeRemaining);
            }
        }
        return 0;
    }
    
    setupAlarmListeners() {
        chrome.alarms.onAlarm.addListener((alarm) => {
            if (alarm.name === 'sessionEnd') {
                this.handleSessionEnd();
            }
            
            if (alarm.name === 'dailyInsight') {
                this.sendDailyInsight();
            }
        });
    }
    
    async loadBlockedSites() {
        const data = await chrome.storage.local.get('blockedSites');
        this.blockedSites = new Set(data.blockedSites || []);
        this.blockingActive = data.blockingActive !== false; // Default to true
    }

    async saveBlockedSites() {
        await chrome.storage.local.set({
            blockedSites: [...this.blockedSites],
            blockingActive: this.blockingActive
        });
    }

    async addBlockedSite(url, timeLimit) {
        // Normalize URL
        const normalizedUrl = this.normalizeUrl(url);
        
        // Add to blocked sites
        this.blockedSites.add(JSON.stringify({
            url: normalizedUrl,
            addedAt: Date.now(),
            timeLimit: timeLimit * 60 * 1000, // Convert minutes to ms
            originalUrl: url
        }));
        
        await this.saveBlockedSites();
        
        // Set up unblock timer if timeLimit is provided
        if (timeLimit > 0) {
            setTimeout(() => {
                this.removeBlockedSite(normalizedUrl);
            }, timeLimit * 60 * 1000);
        }
    }

    async removeBlockedSite(url) {
        const normalizedUrl = this.normalizeUrl(url);
        
        // Find and remove the blocked site
        for (const site of this.blockedSites) {
            const siteData = JSON.parse(site);
            if (siteData.url === normalizedUrl) {
                this.blockedSites.delete(site);
                break;
            }
        }
        
        await this.saveBlockedSites();
    }

    async getBlockedSites() {
        return Array.from(this.blockedSites).map(site => JSON.parse(site));
    }

    toggleBlocking(active) {
        this.blockingActive = active;
        this.saveBlockedSites();
    }

    normalizeUrl(url) {
        try {
            const urlObj = new URL(url);
            return `${urlObj.hostname}${urlObj.pathname}`.replace(/\/$/, '');
        } catch (e) {
            return url;
        }
    }

    isUrlBlocked(url) {
        if (!this.blockingActive) return false;
        
        try {
            const urlObj = new URL(url);
            const normalizedUrl = `${urlObj.hostname}${urlObj.pathname}`.replace(/\/$/, '');
            
            for (const site of this.blockedSites) {
                const siteData = JSON.parse(site);
                const blockedUrl = siteData.url;
                
                // Check if URL matches exactly or is a subpath
                if (normalizedUrl === blockedUrl || 
                    normalizedUrl.startsWith(blockedUrl + '/')) {
                    return true;
                }
            }
        } catch (e) {
            console.error('Error checking URL:', e);
        }
        
        return false;
    }

    setupWebNavigation() {
        chrome.webNavigation.onBeforeNavigate.addListener(details => {
            if (this.isUrlBlocked(details.url)) {
                chrome.tabs.update(details.tabId, {
                    url: chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(details.url)
                });
                return { cancel: true };
            }
        }, { url: [{ schemes: ['http', 'https'] }] });
    }

    setupInstallListener() {
        chrome.runtime.onInstalled.addListener((details) => {
            if (details.reason === 'install') {
                // Set up daily insight alarm
                chrome.alarms.create('dailyInsight', {
                    when: this.getNextInsightTime(),
                    periodInMinutes: 1440 // 24 hours
                });
                
                // Open welcome page
                chrome.tabs.create({
                    url: chrome.runtime.getURL('options/options.html#welcome')
                });
            }
        });
    }
    
    setSessionAlarm(timeLimit) {
        // Clear any existing session alarm
        chrome.alarms.clear('sessionEnd');
        
        // Set new alarm
        chrome.alarms.create('sessionEnd', {
            delayInMinutes: timeLimit
        });
    }
    
    async handleSessionEnd() {
        // Notify all active social media tabs
        const tabs = await chrome.tabs.query({
            url: [
                'https://www.instagram.com/*',
                'https://www.tiktok.com/*',
                'https://x.com/*',
                'https://www.facebook.com/*',
                'https://www.linkedin.com/*',
                'https://www.youtube.com/*'
            ]
        });
        
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                action: 'sessionTimeUp'
            }).catch(() => {
                // Ignore errors for inactive tabs
            });
        });
        
        // Show notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'assets/icons/icon48.png',
            title: 'Aura - Session Complete',
            message: 'Your mindful browsing session is complete. How do you feel?'
        });
    }
    
    getNextInsightTime() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(19, 0, 0, 0); // 7 PM next day
        return tomorrow.getTime();
    }
    
    async sendDailyInsight() {
        const result = await chrome.storage.local.get(['sessions', 'moodEntries']);
        const sessions = result.sessions || [];
        const moodEntries = result.moodEntries || [];
        
        // Generate insight based on recent data
        const recentSessions = sessions.filter(session => 
            Date.now() - session.startTime < 7 * 24 * 60 * 60 * 1000 // Last 7 days
        );
        
        if (recentSessions.length > 0) {
            const insight = this.generateInsight(recentSessions, moodEntries);
            
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'assets/icons/icon48.png',
                title: 'Aura - Weekly Insight',
                message: insight
            });
        }
    }
    
    generateInsight(sessions, moodEntries) {
        const totalTime = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
        const avgTime = Math.round(totalTime / sessions.length / (1000 * 60));
        
        const insights = [
            `You've averaged ${avgTime} minutes per session this week. Great mindful browsing!`,
            `You used ${sessions.length} mindful nudges this week. You're building awareness!`,
            `Your most common intention was connecting with friends. Social media at its best!`
        ];
        
        return insights[Math.floor(Math.random() * insights.length)];
    }
}

// Initialize background script
new AuraBackground();