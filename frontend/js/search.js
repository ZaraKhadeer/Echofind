// search.js - Search Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    // Setup search
    const searchBtn = document.getElementById('searchBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    if (searchBtn) searchBtn.addEventListener('click', performSearch);
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    
    // Enter key search
    const keywordInput = document.getElementById('keyword');
    if (keywordInput) {
        keywordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }
    
    // Initial search
    performSearch();
});

// Reset all filters
function resetFilters() {
    document.getElementById('keyword').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('typeFilter').value = '';
    document.getElementById('locationFilter').value = '';
    performSearch();
}

// Perform search with AI matching
function performSearch() {
    const keyword = document.getElementById('keyword').value.toLowerCase().trim();
    const category = document.getElementById('categoryFilter').value;
    const type = document.getElementById('typeFilter').value;
    const location = document.getElementById('locationFilter').value.toLowerCase().trim();
    
    // Get items
    let items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    
    // Apply filters
    const filteredItems = items.filter(item => {
        let match = true;
        
        if (keyword) {
            const titleMatch = item.title.toLowerCase().includes(keyword);
            const descMatch = item.description.toLowerCase().includes(keyword);
            if (!titleMatch && !descMatch) match = false;
        }
        
        if (category && item.category !== category) match = false;
        if (type && item.type !== type) match = false;
        if (location && !item.location.toLowerCase().includes(location)) match = false;
        
        return match;
    });
    
    // Add AI match scores
    const itemsWithScores = addMatchScores(filteredItems);
    
    // Sort by match score (highest first)
    itemsWithScores.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    
    displayResults(itemsWithScores);
}

// Add AI match scores to items
function addMatchScores(items) {
    const currentUser = getCurrentUser();
    if (!currentUser) return items;
    
    // Get user's lost/found items
    const userItems = items.filter(item => item.reportedBy === currentUser.email);
    const otherItems = items.filter(item => item.reportedBy !== currentUser.email);
    
    return otherItems.map(item => {
        let score = 0;
        
        // Find matching user items
        userItems.forEach(userItem => {
            // Title similarity
            const titleWords = userItem.title.toLowerCase().split(' ');
            const itemTitleWords = item.title.toLowerCase().split(' ');
            const titleMatch = titleWords.some(word => 
                itemTitleWords.includes(word) && word.length > 3
            );
            if (titleMatch) score += 40;
            
            // Location match
            if (userItem.location.toLowerCase() === item.location.toLowerCase()) {
                score += 30;
            }
            
            // Category match
            if (userItem.category === item.category) {
                score += 20;
            }
            
            // Date proximity (items reported within 7 days)
            const userDate = new Date(userItem.date);
            const itemDate = new Date(item.date);
            const daysDiff = Math.abs(userDate - itemDate) / (1000 * 60 * 60 * 24);
            if (daysDiff <= 7) score += 10;
        });
        
        return { ...item, matchScore: score };
    });
}

// Display search results
function displayResults(items) {
    const container = document.getElementById('searchResults');
    const countSpan = document.getElementById('resultsCount');
    
    if (!container) return;
    
    countSpan.textContent = `${items.length} item${items.length !== 1 ? 's' : ''} found`;
    
    if (items.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search" style="font-size: 3rem; color: #D4AF37; margin-bottom: 15px;"></i>
                <p>No items found matching your criteria.</p>
                <p style="margin-top: 8px; font-size: 0.85rem;">Try adjusting your filters or report a new item!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = items.map((item, index) => `
        <div class="item-card" style="animation-delay: ${index * 0.05}s">
            <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">
                ${item.type === 'lost' ? 'LOST' : 'FOUND'}
            </span>
            ${item.matchScore > 0 ? `<div class="match-score-badge">${item.matchScore}% Match</div>` : ''}
            <h3>${escapeHtml(item.title)}</h3>
            <div class="item-details">
                <p><i class="fas fa-list"></i> ${item.category}</p>
                <p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(item.location)}</p>
                <p><i class="fas fa-calendar"></i> ${formatDate(item.date)}</p>
                <p><i class="fas fa-align-left"></i> ${escapeHtml(item.description.substring(0, 80))}${item.description.length > 80 ? '...' : ''}</p>
                <p><i class="fas fa-user"></i> Reported by ${escapeHtml(item.reporterName || item.reportedBy)}</p>
            </div>
            <button class="contact-btn" onclick="contactReporter('${item.reportedBy}', '${escapeHtml(item.title)}')">
                <i class="fas fa-envelope"></i> Contact Reporter
            </button>
        </div>
    `).join('');
}

// Contact reporter function
function contactReporter(email, itemTitle) {
    // Create a new message conversation
    const conversations = JSON.parse(localStorage.getItem('echoFindMessages') || '[]');
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        alert('Please login to send messages');
        return;
    }
    
    // Check if conversation already exists
    let existingConv = conversations.find(conv => 
        conv.name.toLowerCase().includes(email.split('@')[0].toLowerCase())
    );
    
    if (!existingConv) {
        // Create new conversation
        const newConv = {
            id: Date.now(),
            name: email.split('@')[0],
            avatar: email.charAt(0).toUpperCase(),
            lastMessage: `Hi! I'm interested in your ${itemTitle}`,
            lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            unread: 1,
            online: false,
            messages: [
                { 
                    id: 1, 
                    text: `Hi! I'm interested in your ${itemTitle}. Is it still available?`, 
                    sender: "sent", 
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
                    status: "sent" 
                }
            ]
        };
        
        conversations.push(newConv);
        localStorage.setItem('echoFindMessages', JSON.stringify(conversations));
        
        alert(`Message sent to ${email}!\n\nYou can continue the conversation in the Messages page.`);
        window.location.href = 'messages.html';
    } else {
        // Add message to existing conversation
        existingConv.messages.push({
            id: existingConv.messages.length + 1,
            text: `Hi! I'm interested in your ${itemTitle}. Is it still available?`,
            sender: "sent",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "sent"
        });
        existingConv.lastMessage = `Hi! I'm interested in your ${itemTitle}`;
        existingConv.lastMessageTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        existingConv.unread = (existingConv.unread || 0) + 1;
        
        localStorage.setItem('echoFindMessages', JSON.stringify(conversations));
        
        alert(`Message sent to ${email}!\n\nYou can continue the conversation in the Messages page.`);
        window.location.href = 'messages.html';
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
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