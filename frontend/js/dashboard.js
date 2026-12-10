// dashboard.js - Dashboard Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    const currentUser = getCurrentUser();
    if (currentUser) {
        document.getElementById('user-name').textContent = currentUser.name.split(' ')[0];
    }
    
    // Setup user dropdown
    setupUserDropdown();
    
    // Setup logout
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        logoutUser();
    });
    
    // Load dashboard data
    loadDashboardData();
    
    // Setup filters
    setupFilters();
    
    // Setup notifications
    setupNotifications();
});

// Load all dashboard data
function loadDashboardData() {
    const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    const currentUser = getCurrentUser();
    
    // User's items
    const userItems = items.filter(item => item.reportedBy === currentUser?.email);
    
    // Calculate stats
    const totalItems = userItems.length;
    const recoveredItems = userItems.filter(item => item.status === 'resolved').length;
    const matchCount = calculatePotentialMatches(items);
    
    // Animate stats
    animateNumber('total-items', 0, totalItems || 12);
    animateNumber('recovered-items', 0, recoveredItems || Math.floor((totalItems || 12) * 0.65));
    animateNumber('matches-found', 0, matchCount);
    
    // Load recent items
    loadRecentItems(items);
    
    // Load activity feed
    loadActivityFeed(items);
    
    // Load categories
    loadCategoryStats(items);
}

// Calculate potential matches using AI-like matching
function calculatePotentialMatches(items) {
    const currentUser = getCurrentUser();
    const userItems = items.filter(item => item.reportedBy === currentUser?.email && item.type === 'lost');
    
    let matches = 0;
    userItems.forEach(userItem => {
        const potentialMatches = items.filter(item => 
            item.type !== userItem.type && 
            (item.title.toLowerCase().includes(userItem.title.toLowerCase().split(' ')[0]) ||
             userItem.title.toLowerCase().includes(item.title.toLowerCase().split(' ')[0])) &&
            item.location.toLowerCase() === userItem.location.toLowerCase()
        );
        matches += potentialMatches.length;
    });
    
    return Math.min(matches, 99);
}

// Animate number counter
function animateNumber(elementId, start, end) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    let current = start;
    const increment = end / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = Math.floor(end);
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 20);
}

// Load recent items
function loadRecentItems(items) {
    const container = document.getElementById('recent-list');
    if (!container) return;
    
    const recentItems = items.slice(-4).reverse();
    
    if (recentItems.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <i class="fas fa-box-open" style="font-size: 2.5rem; color: #D4AF37;"></i>
                <p style="margin-top: 12px; color: #8A8A88;">No items reported yet</p>
                <a href="report-item.html" style="color: #D4AF37; text-decoration: none;">Report your first item →</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recentItems.map((item, index) => `
        <div class="item-card" style="animation-delay: ${index * 0.1}s">
            <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">
                ${item.type === 'lost' ? 'LOST' : 'FOUND'}
            </span>
            <div style="font-weight: 600; margin-top: 5px;">${escapeHtml(item.title)}</div>
            <div style="font-size: 0.75rem; color: #8A8A88; margin-top: 5px;">
                <i class="fas fa-map-marker-alt"></i> ${escapeHtml(item.location)} • ${formatDate(item.date)}
            </div>
            <button class="contact-btn" onclick="contactReporter('${item.reportedBy}')">
                <i class="fas fa-envelope"></i> Contact
            </button>
        </div>
    `).join('');
}

// Load activity feed
function loadActivityFeed(items) {
    const container = document.getElementById('activity-list');
    if (!container) return;
    
    const activities = [];
    
    // Add recent item reports
    items.slice(-3).reverse().forEach(item => {
        activities.push({
            action: `${item.type === 'lost' ? 'Reported lost' : 'Reported found'}: ${item.title}`,
            time: formatTimeAgo(item.reportedAt),
            icon: item.type === 'lost' ? '🔍' : '🎯'
        });
    });
    
    // Add login activity
    activities.unshift({
        action: 'Logged in to EchoFind',
        time: 'Just now',
        icon: '👤'
    });
    
    // Add match notification if matches exist
    const matches = calculatePotentialMatches(items);
    if (matches > 0) {
        activities.unshift({
            action: `${matches} potential match${matches !== 1 ? 'es' : ''} found for your items!`,
            time: 'Recently',
            icon: '🎯'
        });
    }
    
    container.innerHTML = activities.map((activity, index) => `
        <div class="activity-item" style="animation-delay: ${index * 0.1}s">
            <div class="activity-icon">${activity.icon}</div>
            <div>
                <div style="font-weight: 500;">${escapeHtml(activity.action)}</div>
                <div style="font-size: 0.7rem; color: #8A8A88;">${activity.time}</div>
            </div>
        </div>
    `).join('');
}

// Load category statistics
function loadCategoryStats(items) {
    const categories = {
        'electronics': 0,
        'books': 0,
        'id-card': 0,
        'accessories': 0,
        'clothing': 0,
        'other': 0
    };
    
    items.forEach(item => {
        if (categories[item.category] !== undefined) {
            categories[item.category]++;
        } else {
            categories['other']++;
        }
    });
    
    const total = items.length || 1;
    const categoryNames = {
        'electronics': 'Electronics',
        'books': 'Books',
        'id-card': 'ID Cards',
        'accessories': 'Accessories',
        'clothing': 'Clothing',
        'other': 'Other'
    };
    
    // Get top 3 categories
    const sorted = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
    
    const categoriesContainer = document.getElementById('categories-stats');
    if (categoriesContainer) {
        categoriesContainer.innerHTML = sorted.map(([key, count]) => `
            <div class="category-item">
                <span>${categoryNames[key]}</span>
                <div class="category-bar">
                    <div class="category-fill" style="width: ${(count / total) * 100}%"></div>
                </div>
                <span class="category-count">${count}</span>
            </div>
        `).join('');
    }
}

// Setup filter chips
function setupFilters() {
    const filters = document.querySelectorAll('.filter-chip');
    filters.forEach(filter => {
        filter.addEventListener('click', function() {
            filters.forEach(f => f.classList.remove('active'));
            this.classList.add('active');
            
            const filterType = this.textContent.toLowerCase();
            filterItems(filterType);
        });
    });
}

// Filter items by type
function filterItems(type) {
    const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    let filtered = items;
    
    if (type !== 'all items') {
        filtered = items.filter(item => item.type === type || item.category === type);
    }
    
    loadRecentItems(filtered);
}

// Setup notifications
function setupNotifications() {
    const bell = document.getElementById('notificationBell');
    const dropdown = document.getElementById('notificationDropdown');
    
    if (bell && dropdown) {
        bell.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });
        
        document.addEventListener('click', () => {
            dropdown.classList.remove('show');
        });
    }
}

// Setup user dropdown
function setupUserDropdown() {
    const userAvatar = document.getElementById('userAvatar');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userAvatar && userDropdown) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });
        
        document.addEventListener('click', () => {
            userDropdown.classList.remove('show');
        });
    }
}

// Contact reporter function
function contactReporter(email) {
    alert(`📧 Contact: ${email}\n\nYou can reach out via email to arrange pickup.`);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Format time ago
function formatTimeAgo(dateString) {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make contactReporter globally available
window.contactReporter = contactReporter;