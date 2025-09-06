document.addEventListener('DOMContentLoaded', function() {
    const siteUrlInput = document.getElementById('siteUrl');
    const blockTimeSelect = document.getElementById('blockTime');
    const addSiteBtn = document.getElementById('addSite');
    const blockedList = document.getElementById('blockedList');
    const blockingToggle = document.getElementById('blockingToggle');
    const blockingStatus = document.getElementById('blockingStatus');
    
    // Load blocked sites and toggle state
    loadBlockedSites();
    loadBlockingState();
    
    // Add site to block list
    addSiteBtn.addEventListener('click', addBlockedSite);
    siteUrlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addBlockedSite();
        }
    });
    
    // Toggle blocking on/off
    blockingToggle.addEventListener('change', toggleBlocking);
    
    async function loadBlockedSites() {
        try {
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({ action: 'getBlockedSites' }, resolve);
            });
            
            if (response && response.sites) {
                renderBlockedSites(response.sites);
            } else {
                console.error('Invalid response format:', response);
                renderBlockedSites([]);
            }
        } catch (error) {
            console.error('Error loading blocked sites:', error);
            renderBlockedSites([]);
        }
    }
    
    async function loadBlockingState() {
        try {
            const result = await chrome.storage.local.get('blockingActive');
            const isActive = result.blockingActive !== false; // Default to true
            blockingToggle.checked = isActive;
            updateBlockingStatus(isActive);
        } catch (error) {
            console.error('Error loading blocking state:', error);
            blockingToggle.checked = true;
            updateBlockingStatus(true);
        }
    }
    
    function updateBlockingStatus(isActive) {
        if (isActive) {
            blockingStatus.textContent = 'Website blocking is enabled';
            blockingStatus.style.color = '';
        } else {
            blockingStatus.textContent = 'Website blocking is disabled';
            blockingStatus.style.color = '#e74c3c';
        }
    }
    
    async function toggleBlocking() {
        try {
            const isActive = blockingToggle.checked;
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({
                    action: 'toggleBlocking',
                    active: isActive
                }, resolve);
            });
            
            if (response && response.error) {
                throw new Error(response.error);
            }
            
            updateBlockingStatus(isActive);
        } catch (error) {
            console.error('Error toggling blocking:', error);
            blockingToggle.checked = !blockingToggle.checked; // Revert the toggle
            showError('Failed to update blocking status');
        }
    }
    
    async function addBlockedSite() {
        let url = siteUrlInput.value.trim();
        
        if (!url) {
            showError('Please enter a website URL');
            return;
        }
        
        // Add https:// if not present
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        
        const timeLimit = parseInt(blockTimeSelect.value);
        
        try {
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({
                    action: 'addBlockedSite',
                    url: url,
                    timeLimit: timeLimit
                }, resolve);
            });
            
            if (response && response.error) {
                throw new Error(response.error);
            }
            
            siteUrlInput.value = '';
            await loadBlockedSites();
        } catch (error) {
            showError('Error: ' + (error.message || 'Failed to block website'));
        }
    }
    
    async function removeBlockedSite(url) {
        if (!confirm(`Are you sure you want to unblock ${url}?`)) {
            return;
        }
        
        try {
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({
                    action: 'removeBlockedSite',
                    url: url
                }, resolve);
            });
            
            if (response && response.error) {
                throw new Error(response.error);
            }
            
            await loadBlockedSites();
        } catch (error) {
            showError('Error: ' + (error.message || 'Failed to unblock website'));
        }
    }
    
    function renderBlockedSites(sites) {
        if (!sites || sites.length === 0) {
            blockedList.innerHTML = `
                <div class="empty-state">
                    No websites are currently blocked.
                </div>
            `;
            return;
        }
        
        const now = Date.now();
        const items = sites.map(site => {
            const timeRemaining = site.addedAt + site.timeLimit - now;
            let timeText = '';
            
            if (site.timeLimit > 0) {
                if (timeRemaining <= 0) {
                    // If time has expired but cleanup hasn't happened yet
                    timeText = 'Expires soon';
                } else {
                    const minutes = Math.ceil(timeRemaining / 60000);
                    const hours = Math.floor(minutes / 60);
                    const remainingMinutes = minutes % 60;
                    
                    if (hours > 0) {
                        timeText = `${hours}h ${remainingMinutes}m remaining`;
                    } else {
                        timeText = `${minutes} min remaining`;
                    }
                }
            } else {
                timeText = 'Blocked indefinitely';
            }
            
            return `
                <div class="blocked-item">
                    <div class="url" title="${site.originalUrl}">${site.originalUrl}</div>
                    <div class="time-remaining">${timeText}</div>
                    <button class="remove-btn" data-url="${site.url}">
                        Unblock
                    </button>
                </div>
            `;
        }).join('');
        
        blockedList.innerHTML = items;
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const url = e.target.getAttribute('data-url');
                removeBlockedSite(url);
            });
        });
    }
    
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.marginTop = '10px';
        
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        siteUrlInput.insertAdjacentElement('afterend', errorDiv);
        
        setTimeout(() => {
            errorDiv.style.opacity = '0';
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
    }
    
    // Listen for updates from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'updateBlockedSites') {
            loadBlockedSites();
        }
    });
});
