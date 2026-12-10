// profile.js - Profile Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    // Load user data
    loadUserProfile();
    
    // Load user stats
    loadUserStats();
    
    // Handle form submission
    document.getElementById('profileForm').addEventListener('submit', handleProfileUpdate);
});

// Load user profile data
function loadUserProfile() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get full user data from users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userData = users.find(u => u.id === currentUser.id);
    
    if (userData) {
        document.getElementById('profileName').textContent = userData.name;
        document.getElementById('profileEmail').textContent = userData.email;
        document.getElementById('fullName').value = userData.name || '';
        document.getElementById('email').value = userData.email || '';
        document.getElementById('phone').value = userData.phone || '';
        document.getElementById('department').value = userData.department || '';
    } else {
        document.getElementById('fullName').value = currentUser.name || '';
        document.getElementById('email').value = currentUser.email || '';
    }
}

// Load user statistics
function loadUserStats() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    const userItems = items.filter(item => item.reportedBy === currentUser.email);
    
    const itemsReported = userItems.length;
    const itemsRecovered = userItems.filter(item => item.status === 'resolved').length;
    const helpScore = userItems.length * 10;
    
    document.getElementById('itemsReported').textContent = itemsReported;
    document.getElementById('itemsRecovered').textContent = itemsRecovered;
    document.getElementById('helpScore').textContent = helpScore;
}

// Handle profile update
function handleProfileUpdate(e) {
    e.preventDefault();
    
    const updates = {
        name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        department: document.getElementById('department').value
    };
    
    if (updateUserProfile(updates)) {
        showNotification('Profile updated successfully!', 'success');
        
        // Reload data
        loadUserProfile();
        loadUserStats();
    } else {
        showNotification('Error updating profile', 'error');
    }
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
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
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);