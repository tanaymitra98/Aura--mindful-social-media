/**
 * DOM Manipulation Utilities
 */

/**
 * Extracts text content from various DOM elements
 * @param {Element} element - DOM element to extract text from
 * @returns {string} - Cleaned text content
 */
function extractTextFromElement(element) {
  if (!element) return '';
  
  // Skip script and style elements
  if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(element.tagName)) {
    return '';
  }
  
  return element.textContent || element.innerText || '';
}

/**
 * Gets all text content from the page
 * @param {Document} doc - Document object (defaults to current document)
 * @returns {string[]} - Array of text content from various elements
 */
function getPageTextContent(doc = document) {
  const textSources = [
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
    'div', 'span', 'article', 'section', 'li', 'td'
  ];
  
  const texts = [];
  
  textSources.forEach(selector => {
    const elements = doc.querySelectorAll(selector);
    elements.forEach(element => {
      const text = extractTextFromElement(element).trim();
      if (text && text.length > 10) { // Only include substantial text
        texts.push(text);
      }
    });
  });
  
  return texts;
}

/**
 * Finds elements containing specific sentiment-related content
 * @param {string[]} keywords - Keywords to search for
 * @returns {Element[]} - Array of matching elements
 */
function findElementsByKeywords(keywords) {
  const allElements = document.querySelectorAll('*');
  const matchingElements = [];
  
  allElements.forEach(element => {
    const text = extractTextFromElement(element).toLowerCase();
    if (keywords.some(keyword => text.includes(keyword.toLowerCase()))) {
      matchingElements.push(element);
    }
  });
  
  return matchingElements;
}

/**
 * Storage Utilities for Browser Extension
 */

/**
 * Saves data to browser storage
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 * @returns {Promise} - Promise that resolves when data is saved
 */
async function saveToStorage(key, value) {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve, reject) => {
        chrome.storage.local.set({ [key]: value }, () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve();
          }
        });
      });
    } else {
      // Fallback to localStorage
      localStorage.setItem(key, JSON.stringify(value));
      return Promise.resolve();
    }
  } catch (error) {
    console.error('Error saving to storage:', error);
    throw error;
  }
}

/**
 * Loads data from browser storage
 * @param {string} key - Storage key
 * @returns {Promise<any>} - Promise that resolves with the stored value
 */
async function loadFromStorage(key) {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve, reject) => {
        chrome.storage.local.get([key], (result) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(result[key]);
          }
        });
      });
    } else {
      // Fallback to localStorage
      const item = localStorage.getItem(key);
      return Promise.resolve(item ? JSON.parse(item) : null);
    }
  } catch (error) {
    console.error('Error loading from storage:', error);
    return null;
  }
}

/**
 * Text Processing Utilities
 */

/**
 * Truncates text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text
 */
function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Removes HTML tags from text
 * @param {string} html - HTML string
 * @returns {string} - Plain text
 */
function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

/**
 * Counts words in text
 * @param {string} text - Text to count words in
 * @returns {number} - Word count
 */
function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

/**
 * UI Utility Functions
 */

/**
 * Creates a notification element
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, warning, info)
 * @returns {Element} - Notification element
 */
function createNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `aura-notification aura-notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 16px;
    background: ${getNotificationColor(type)};
    color: white;
    border-radius: 4px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 10000;
    font-family: Arial, sans-serif;
    font-size: 14px;
    max-width: 300px;
    animation: slideIn 0.3s ease-out;
  `;
  notification.textContent = message;
  
  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 3000);
  
  return notification;
}

/**
 * Gets notification background color based on type
 * @param {string} type - Notification type
 * @returns {string} - CSS color value
 */
function getNotificationColor(type) {
  const colors = {
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3'
  };
  return colors[type] || colors.info;
}

/**
 * Shows a notification to the user
 * @param {string} message - Message to display
 * @param {string} type - Notification type
 */
function showNotification(message, type = 'info') {
  const notification = createNotification(message, type);
  document.body.appendChild(notification);
}

/**
 * Utility Functions
 */

/**
 * Debounces a function call
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttles a function call
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Generates a unique ID
 * @returns {string} - Unique identifier
 */
function generateId() {
  return 'aura_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

/**
 * Checks if the current page is valid for analysis
 * @returns {boolean} - True if page can be analyzed
 */
function isValidPage() {
  const invalidProtocols = ['chrome-extension:', 'chrome:', 'about:', 'moz-extension:'];
  const currentProtocol = window.location.protocol;
  return !invalidProtocols.some(protocol => currentProtocol.startsWith(protocol));
}

/**
 * Error Handling and Logging
 */

/**
 * Logs error with context
 * @param {string} message - Error message
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 */
function logError(message, error, context = {}) {
  console.error('[Aura Extension]', message, {
    error: error?.message || error,
    stack: error?.stack,
    context,
    timestamp: new Date().toISOString()
  });
}

/**
 * Safe JSON parse with fallback
 * @param {string} jsonString - JSON string to parse
 * @param {any} fallback - Fallback value if parsing fails
 * @returns {any} - Parsed object or fallback
 */
function safeJsonParse(jsonString, fallback = null) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    logError('JSON parse failed', error, { jsonString });
    return fallback;
  }
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = {
    extractTextFromElement,
    getPageTextContent,
    findElementsByKeywords,
    saveToStorage,
    loadFromStorage,
    truncateText,
    stripHtml,
    countWords,
    showNotification,
    createNotification,
    debounce,
    throttle,
    generateId,
    isValidPage,
    logError,
    safeJsonParse
  };
} else {
  // Browser environment
  window.AuraUtils = {
    extractTextFromElement,
    getPageTextContent,
    findElementsByKeywords,
    saveToStorage,
    loadFromStorage,
    truncateText,
    stripHtml,
    countWords,
    showNotification,
    createNotification,
    debounce,
    throttle,
    generateId,
    isValidPage,
    logError,
    safeJsonParse
  };
}
