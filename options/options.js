document.addEventListener('DOMContentLoaded', function() {
    // Tab switching functionality
    const tabButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            const tabId = `${button.dataset.tab}-tab`;
            document.getElementById(tabId).classList.add('active');
            
            // Load data for the selected tab
            switch(button.dataset.tab) {
                case 'analytics':
                    loadAnalytics();
                    break;
                case 'insights':
                    loadInsights();
                    break;
            }
        });
    });

    // Initialize settings
    loadSettings();
    
    // Set up event listeners for settings
    document.getElementById('add-trigger-word').addEventListener('click', addTriggerWord);
    document.getElementById('new-trigger-word').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTriggerWord();
    });
    
    // Save settings when changed
    document.getElementById('default-time').addEventListener('change', saveSettings);
    document.getElementById('nudge-frequency').addEventListener('change', saveSettings);
    document.getElementById('session-reminders').addEventListener('change', saveSettings);
    document.getElementById('daily-insights').addEventListener('change', saveSettings);
});

// Load and display settings
function loadSettings() {
    chrome.storage.sync.get(['triggerWords', 'userSettings'], function(data) {
        // Load trigger words
        const triggerWords = data.triggerWords || [];
        const triggerWordsList = document.getElementById('trigger-words-list');
        triggerWordsList.innerHTML = '';
        
        triggerWords.forEach(word => {
            const wordElement = document.createElement('div');
            wordElement.className = 'trigger-word';
            wordElement.innerHTML = `
                <span>${word}</span>
                <button class="remove-word" data-word="${word}">×</button>
            `;
            triggerWordsList.appendChild(wordElement);
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-word').forEach(button => {
            button.addEventListener('click', function() {
                const word = this.dataset.word;
                removeTriggerWord(word);
            });
        });
        
        // Load other settings
        const settings = data.userSettings || {};
        document.getElementById('default-time').value = settings.defaultTime || 15;
        document.getElementById('nudge-frequency').value = settings.nudgeFrequency || 'medium';
        document.getElementById('session-reminders').checked = settings.sessionReminders !== false;
        document.getElementById('daily-insights').checked = settings.dailyInsights !== false;
    });
}

// Add a new trigger word
function addTriggerWord() {
    const input = document.getElementById('new-trigger-word');
    const word = input.value.trim().toLowerCase();
    
    if (!word) return;
    
    chrome.storage.sync.get(['triggerWords'], function(data) {
        const triggerWords = data.triggerWords || [];
        if (!triggerWords.includes(word)) {
            triggerWords.push(word);
            chrome.storage.sync.set({ triggerWords }, function() {
                loadSettings();
                input.value = '';
                // Notify content scripts to update their word lists
                notifyContentScripts();
            });
        }
    });
}

// Remove a trigger word
function removeTriggerWord(word) {
    chrome.storage.sync.get(['triggerWords'], function(data) {
        const triggerWords = data.triggerWords || [];
        const updatedWords = triggerWords.filter(w => w !== word);
        chrome.storage.sync.set({ triggerWords: updatedWords }, function() {
            loadSettings();
            // Notify content scripts to update their word lists
            notifyContentScripts();
        });
    });
}

// Notify content scripts to update their trigger words
function notifyContentScripts() {
    chrome.tabs.query({}, function(tabs) {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                action: 'updateTriggerWords'
            }).catch(() => {
                // Ignore errors for tabs that don't have the content script
            });
        });
    });
}

// Save all settings
function saveSettings() {
    const settings = {
        defaultTime: parseInt(document.getElementById('default-time').value) || 15,
        nudgeFrequency: document.getElementById('nudge-frequency').value || 'medium',
        sessionReminders: document.getElementById('session-reminders').checked,
        dailyInsights: document.getElementById('daily-insights').checked
    };
    
    chrome.storage.sync.set({ userSettings: settings });
}

// Load analytics data
function loadAnalytics() {
    // Load session data and analytics
    chrome.storage.local.get(['sessions', 'moodEntries', 'analytics'], function(data) {
        const sessions = data.sessions || [];
        const moodEntries = data.moodEntries || [];
        const analytics = data.analytics || {};
        
        // Update stats using analytics data if available, otherwise calculate from sessions
        document.getElementById('total-sessions').textContent = analytics.totalSessions || sessions.length;
        
        // Use analytics data for time calculations
        let totalTimeSaved = analytics.totalTimeSaved || 0;
        let avgSessionLength = analytics.averageSessionLength || 0;
        
        // If no analytics data, calculate from sessions
        if (!analytics.totalTimeSaved && sessions.length > 0) {
            const totalMinutes = sessions.reduce((sum, session) => {
                return sum + Math.round((session.duration || 0) / (1000 * 60));
            }, 0);
            avgSessionLength = Math.round(totalMinutes / sessions.length);
            totalTimeSaved = Math.max(0, totalMinutes - (sessions.length * 15)); // Assume 15min default limit
        }
        
        const hours = Math.floor(totalTimeSaved / 60);
        const minutes = totalTimeSaved % 60;
        document.getElementById('total-time').textContent = hours > 0 
            ? `${hours}h ${minutes}m` 
            : `${minutes}m`;
            
        document.getElementById('avg-session').textContent = `${avgSessionLength}m`;
            
        document.getElementById('mindful-nudges').textContent = sessions.reduce((sum, session) => {
            return sum + (session.nudgesShown || 0);
        }, 0);
        
        // Load recent sessions
        loadRecentSessions(sessions);
        
        // Initialize charts with Chart.js if available
        initializeCharts(sessions, moodEntries);
    });
}

// Load recent sessions
function loadRecentSessions(sessions) {
    const sessionsList = document.getElementById('sessions-list');
    sessionsList.innerHTML = '';
    
    // Show last 5 sessions
    const recentSessions = sessions.slice(-5).reverse();
    
    if (recentSessions.length === 0) {
        sessionsList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No sessions yet. Start your first mindful browsing session!</p>';
        return;
    }
    
    recentSessions.forEach(session => {
        const sessionElement = document.createElement('div');
        sessionElement.className = 'session-item';
        
        const sessionDate = new Date(session.startTime).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const duration = Math.round((session.duration || 0) / (1000 * 60));
        const timeSaved = session.timeSavedMinutes || 0;
        
        sessionElement.innerHTML = `
            <div class="session-info">
                <div class="session-date">${sessionDate}</div>
                <div class="session-details">
                    <strong>${session.website || 'Unknown Site'}</strong> - ${session.intention || 'No intention set'}
                </div>
            </div>
            <div class="session-stats">
                <div>Duration: ${duration}m</div>
                <div style="color: var(--primary);">Time Saved: ${timeSaved}m</div>
            </div>
        `;
        
        sessionsList.appendChild(sessionElement);
    });
}

// Load insights
function loadInsights() {
    chrome.storage.local.get(['sessions', 'moodEntries'], function(data) {
        const sessions = data.sessions || [];
        const moodEntries = data.moodEntries || [];
        const insightCards = document.getElementById('insight-cards');
        insightCards.innerHTML = '';
        
        // Generate some basic insights
        const insights = [];
        
        // Most active day
        if (sessions.length > 0) {
            const days = {};
            sessions.forEach(session => {
                const date = new Date(session.startTime).toLocaleDateString('en-US', { weekday: 'long' });
                days[date] = (days[date] || 0) + 1;
            });
            
            const mostActiveDay = Object.entries(days).reduce((a, b) => a[1] > b[1] ? a : b, ['No data', 0]);
            insights.push({
                title: 'Most Active Day',
                content: `You're most active on ${mostActiveDay[0]}s`,
                icon: '📅'
            });
        }
        
        // Mood trend
        if (moodEntries.length > 2) {
            const latestMood = moodEntries[moodEntries.length - 1].mood;
            const prevMood = moodEntries[Math.floor(moodEntries.length / 2)].mood;
            const moodChange = latestMood > prevMood ? 'improved' : latestMood < prevMood ? 'decreased' : 'stayed the same';
            
            insights.push({
                title: 'Mood Trend',
                content: `Your mood has ${moodChange} since you started using Aura`,
                icon: moodChange === 'improved' ? '📈' : moodChange === 'decreased' ? '📉' : '➡️'
            });
        }
        
        // Add more insights as needed...
        
        // If no insights, show a message
        if (insights.length === 0) {
            insights.push({
                title: 'No Insights Yet',
                content: 'Keep using Aura to generate personalized insights',
                icon: '🔍'
            });
        }
        
        // Render insights
        insights.forEach(insight => {
            const card = document.createElement('div');
            card.className = 'insight-card';
            card.innerHTML = `
                <div class="insight-icon">${insight.icon}</div>
                <h3>${insight.title}</h3>
                <p>${insight.content}</p>
            `;
            insightCards.appendChild(card);
        });
    });
}

// Initialize charts
function initializeCharts(sessions, moodEntries) {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.log('Chart.js not loaded');
        return;
    }
    
    try {
        // Usage over time chart
        const usageChart = document.getElementById('usage-chart');
        if (!usageChart) {
            console.log('Usage chart element not found');
            return;
        }
        
        const usageCtx = usageChart.getContext('2d');
        const labels = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toLocaleDateString('en-US', { weekday: 'short' });
        });
        
        // Group sessions by day
        const dailyUsage = Array(7).fill(0);
        const now = new Date();
        
        sessions.forEach(session => {
            const sessionDate = new Date(session.startTime);
            const daysAgo = Math.floor((now - sessionDate) / (1000 * 60 * 60 * 24));
            if (daysAgo >= 0 && daysAgo < 7) {
                // Convert duration from milliseconds to minutes
                dailyUsage[6 - daysAgo] += Math.round((session.duration || 0) / (1000 * 60));
            }
        });
        
        new Chart(usageCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Minutes',
                    data: dailyUsage,
                    borderColor: '#FF6B00',
                    backgroundColor: 'rgba(255, 107, 0, 0.1)',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#fff'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#fff'
                        }
                    }
                }
            }
        });
        
        // Mood chart if we have mood entries
        if (moodEntries.length > 0) {
            const moodChart = document.getElementById('mood-chart');
            if (moodChart) {
                const moodCtx = moodChart.getContext('2d');
                const moodLabels = moodEntries.map((_, i) => `Day ${i + 1}`);
                const moodData = moodEntries.map(entry => entry.mood);
                
                new Chart(moodCtx, {
                    type: 'line',
                    data: {
                        labels: moodLabels,
                        datasets: [{
                            label: 'Mood (1-5)',
                            data: moodData,
                            borderColor: '#FFA500',
                            backgroundColor: 'rgba(255, 165, 0, 0.1)',
                            tension: 0.3,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                display: false
                            }
                        },
                        scales: {
                            y: {
                                min: 1,
                                max: 5,
                                grid: {
                                    color: 'rgba(255, 255, 255, 0.1)'
                                },
                                ticks: {
                                    color: '#fff'
                                }
                            },
                            x: {
                                grid: {
                                    display: false
                                },
                                ticks: {
                                    color: '#fff'
                                }
                            }
                        }
                    }
                });
            }
        }
    } catch (error) {
        console.log('Error initializing charts:', error);
    }
}

// Load Chart.js if not already loaded
if (typeof Chart === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = function() {
        // Re-initialize charts if we're on the analytics tab
        try {
            const analyticsTab = document.querySelector('#analytics-tab.active');
            if (analyticsTab) {
                loadAnalytics();
            }
        } catch (error) {
            console.log('Chart.js loaded but analytics tab not found:', error);
        }
    };
    script.onerror = function() {
        console.log('Failed to load Chart.js');
    };
    document.head.appendChild(script);
}
