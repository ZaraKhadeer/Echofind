// my-items.js - My Items Page Functionality

let allItems = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    // Load items
    loadUserItems();
    
    // Setup filter tabs
    setupTabs();
});

// Load user's items
function loadUserItems() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    allItems = items.filter(item => item.reportedBy === currentUser.email);
    
    displayItems(allItems);
}

// Filter items by type
function filterItems(type) {
    const buttons = document.querySelectorAll('.tab');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (type === 'all') {
        displayItems(allItems);
    } else {
        const filtered = allItems.filter(item => item.type === type);
        displayItems(filtered);
    }
}

// Display items in grid
function displayItems(items) {
    const container = document.getElementById('itemsGrid');
    
    if (items.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 80px; background: white; border-radius: 28px;">
                <i class="fas fa-box-open" style="font-size: 3rem; color: #D4AF37; margin-bottom: 15px;"></i>
                <p style="margin-top: 15px;">No items found</p>
                <a href="report-item.html" style="color: #D4AF37; text-decoration: none;">Report your first item →</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="item-card">
            <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">
                ${item.type === 'lost' ? 'LOST' : 'FOUND'}
            </span>
            <h3>${escapeHtml(item.title)}</h3>
            <p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(item.location)}</p>
            <p><i class="fas fa-calendar"></i> ${formatDate(item.date)}</p>
            <p><i class="fas fa-align-left"></i> ${escapeHtml(item.description.substring(0, 100))}${item.description.length > 100 ? '...' : ''}</p>
            <div class="item-status">
                Status: ${item.status === 'resolved' ? '✓ Resolved' : '🟢 Active'}
            </div>
            <button class="delete-btn" onclick="deleteItem(${item.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `).join('');
}

// Delete item
function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        allItems = allItems.filter(item => item.id !== id);
        
        // Update localStorage
        let allStoredItems = JSON.parse(localStorage.getItem('reportedItems') || '[]');
        allStoredItems = allStoredItems.filter(item => item.id !== id);
        localStorage.setItem('reportedItems', JSON.stringify(allStoredItems));
        
        displayItems(allItems);
        
        // Show success message
        showNotification('Item deleted successfully', 'success');
    }
}

// Setup filter tabs
function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            const type = this.getAttribute('onclick').match(/'([^']+)'/)[1];
            filterItems(type);
        });
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#D4AF37' : '#DC2626'};
        color: ${type === 'success' ? '#1C1917' : 'white'};
        border-radius: 12px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make deleteItem globally available
window.deleteItem = deleteItem;