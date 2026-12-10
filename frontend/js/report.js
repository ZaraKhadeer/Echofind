// report.js - Report Item Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    // Set default date to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
    
    // Set item type from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const itemType = urlParams.get('type');
    if (itemType && (itemType === 'lost' || itemType === 'found')) {
        document.getElementById('itemType').value = itemType;
    }
    
    // Setup image upload preview
    setupImageUpload();
    
    // Handle form submission
    document.getElementById('reportForm').addEventListener('submit', handleSubmit);
});

// Setup image upload with preview
function setupImageUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('imagePreview');
    
    if (!uploadArea || !imageInput) return;
    
    // Click to upload
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });
    
    // Handle file selection
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            previewImage(file, imagePreview);
        }
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#D4AF37';
        uploadArea.style.background = '#FAFAF8';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        uploadArea.style.borderColor = '#F0EDE6';
        uploadArea.style.background = 'transparent';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) {
            previewImage(file, imagePreview);
        }
        uploadArea.style.borderColor = '#F0EDE6';
        uploadArea.style.background = 'transparent';
    });
}

// Preview uploaded image
function previewImage(file, previewContainer) {
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = document.createElement('img');
        img.src = event.target.result;
        img.classList.add('preview-img');
        previewContainer.innerHTML = '';
        previewContainer.appendChild(img);
    };
    reader.readAsDataURL(file);
}

// Handle form submission
function handleSubmit(e) {
    e.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Collect form data
    const itemData = {
        id: Date.now(),
        type: document.getElementById('itemType').value === 'lost' ? 'lost' : 'found',
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        category: document.getElementById('category').value,
        location: document.getElementById('location').value.trim(),
        date: document.getElementById('date').value,
        image: document.getElementById('imagePreview').innerHTML ? 'uploaded' : null,
        reportedBy: currentUser.email,
        reporterName: currentUser.name,
        reportedAt: new Date().toISOString(),
        status: 'active',
        matchScore: null
    };
    
    // Validate
    if (!itemData.title || !itemData.description || !itemData.category || !itemData.location || !itemData.date) {
        showMessage('Please fill all required fields.', 'error');
        return;
    }
    
    // Save to localStorage
    let items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    items.push(itemData);
    localStorage.setItem('reportedItems', JSON.stringify(items));
    
    // Update user stats
    updateUserStats(currentUser.email);
    
    // Find potential matches
    const matches = findPotentialMatches(itemData, items);
    
    if (matches.length > 0) {
        showMessage(`✓ Item reported! Found ${matches.length} potential match${matches.length !== 1 ? 'es' : ''}! Redirecting...`, 'success');
        saveMatchesNotification(matches, itemData);
    } else {
        showMessage('✓ Item reported successfully! AI is analyzing for matches...', 'success');
    }
    
    // Redirect after delay
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 2000);
}

// Find potential matches for the reported item
function findPotentialMatches(newItem, allItems) {
    return allItems.filter(item => {
        // Skip the new item itself
        if (item.id === newItem.id) return false;
        
        // Must be opposite type (lost vs found)
        if (item.type === newItem.type) return false;
        
        // Check title similarity
        const titleWords = newItem.title.toLowerCase().split(' ');
        const itemTitleWords = item.title.toLowerCase().split(' ');
        const titleMatch = titleWords.some(word => 
            itemTitleWords.includes(word) && word.length > 3
        );
        
        // Check location match
        const locationMatch = item.location.toLowerCase() === newItem.location.toLowerCase();
        
        // Check category match
        const categoryMatch = item.category === newItem.category;
        
        // Calculate match score
        let score = 0;
        if (titleMatch) score += 50;
        if (locationMatch) score += 30;
        if (categoryMatch) score += 20;
        
        return score >= 50;
    });
}

// Save match notifications
function saveMatchesNotification(matches, newItem) {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    
    matches.forEach(match => {
        notifications.push({
            id: Date.now() + Math.random(),
            type: 'match',
            title: `Potential match found for ${match.type === 'lost' ? 'lost' : 'found'} item!`,
            message: `Your ${match.title} might match with ${newItem.title}`,
            itemId: match.id,
            createdAt: new Date().toISOString(),
            read: false
        });
    });
    
    localStorage.setItem('notifications', JSON.stringify(notifications));
}

// Update user statistics
function updateUserStats(email) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.email === email);
    
    if (userIndex !== -1) {
        const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
        const userItems = items.filter(item => item.reportedBy === email);
        
        users[userIndex].itemsReported = userItems.length;
        users[userIndex].itemsRecovered = userItems.filter(item => item.status === 'resolved').length;
        
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.email === email) {
            currentUser.itemsReported = userItems.length;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
    }
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.getElementById('formMessage');
    if (!messageDiv) return;
    
    const color = type === 'error' ? '#DC2626' : '#D4AF37';
    messageDiv.innerHTML = `<p style="color: ${color};">${message}</p>`;
    
    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}