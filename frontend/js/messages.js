// messages.js - Messages Page Functionality

// Conversations data
let conversations = [];
let currentConversation = null;

// Initialize messages page
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!checkAuth()) return;
    
    // Load conversations from localStorage
    loadConversations();
    
    // Setup search
    const searchInput = document.getElementById('searchConversations');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderConversations();
        });
    }
    
    // Setup user dropdown
    setupUserDropdown();
    
    // Setup logout
    document.getElementById('logout-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        logoutUser();
    });
    
    // Auto-select first conversation
    if (conversations.length > 0 && !currentConversation) {
        selectConversation(conversations[0].id);
    }
});

// Load conversations from localStorage
function loadConversations() {
    const stored = localStorage.getItem('echoFindMessages');
    if (stored) {
        conversations = JSON.parse(stored);
    } else {
        // Initialize with dummy data
        conversations = [
            {
                id: 1,
                name: "Sarah Johnson",
                avatar: "SJ",
                lastMessage: "Is this your MacBook? I found it in the library!",
                lastMessageTime: "2:30 PM",
                unread: 2,
                online: true,
                messages: [
                    { id: 1, text: "Hi! I think I found your laptop in the library.", sender: "received", time: "2:30 PM", status: "read" },
                    { id: 2, text: "Really? That's amazing! Can you describe it?", sender: "sent", time: "2:32 PM", status: "read" },
                    { id: 3, text: "It's silver with a blue case and has some stickers.", sender: "received", time: "2:33 PM", status: "read" },
                    { id: 4, text: "Yes! That's mine! Where can I meet you?", sender: "sent", time: "2:34 PM", status: "read" },
                    { id: 5, text: "I'm at the library cafe right now.", sender: "received", time: "2:35 PM", status: "read" }
                ]
            },
            {
                id: 2,
                name: "Mike Chen",
                avatar: "MC",
                lastMessage: "I found your ID card! It's at the security office.",
                lastMessageTime: "Yesterday",
                unread: 1,
                online: false,
                messages: [
                    { id: 1, text: "I found your ID card at the cafeteria!", sender: "received", time: "Yesterday, 3:15 PM", status: "read" },
                    { id: 2, text: "Oh thank you so much! Where can I pick it up?", sender: "sent", time: "Yesterday, 3:20 PM", status: "read" },
                    { id: 3, text: "I dropped it off at the security office. You can get it there.", sender: "received", time: "Yesterday, 3:25 PM", status: "read" },
                    { id: 4, text: "Perfect! Thanks for letting me know!", sender: "sent", time: "Yesterday, 3:30 PM", status: "read" }
                ]
            },
            {
                id: 3,
                name: "Prof. Williams",
                avatar: "PW",
                lastMessage: "Your textbook is in my office. Please come by.",
                lastMessageTime: "3 days ago",
                unread: 0,
                online: false,
                messages: [
                    { id: 1, text: "I found your calculus textbook in my classroom.", sender: "received", time: "Monday, 10:00 AM", status: "read" },
                    { id: 2, text: "Thank you Professor! I'll pick it up tomorrow.", sender: "sent", time: "Monday, 10:15 AM", status: "read" }
                ]
            }
        ];
        localStorage.setItem('echoFindMessages', JSON.stringify(conversations));
    }
}

// Save conversations to localStorage
function saveConversations() {
    localStorage.setItem('echoFindMessages', JSON.stringify(conversations));
}

// Render conversations list
function renderConversations() {
    const container = document.getElementById('conversationsList');
    if (!container) return;
    
    const searchTerm = document.getElementById('searchConversations')?.value.toLowerCase() || '';
    
    const filtered = conversations.filter(conv => 
        conv.name.toLowerCase().includes(searchTerm)
    );
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #8A8A88;">
                <i class="fas fa-comments" style="font-size: 2rem; margin-bottom: 10px;"></i>
                <p>No conversations found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(conv => `
        <div class="conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}" onclick="selectConversation(${conv.id})">
            <div class="conversation-avatar">
                <i class="fas fa-user"></i>
                ${conv.online ? '<div class="online-dot"></div>' : ''}
            </div>
            <div class="conversation-info">
                <div class="conversation-name">
                    ${escapeHtml(conv.name)}
                    <span class="conversation-time">${conv.lastMessageTime}</span>
                </div>
                <div class="conversation-preview">
                    ${escapeHtml(conv.lastMessage.substring(0, 40))}${conv.lastMessage.length > 40 ? '...' : ''}
                    ${conv.unread > 0 ? `<span class="unread-badge">${conv.unread}</span>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Select a conversation
function selectConversation(convId) {
    currentConversation = conversations.find(c => c.id === convId);
    
    // Mark as read
    if (currentConversation && currentConversation.unread > 0) {
        currentConversation.unread = 0;
        saveConversations();
        renderConversations();
    }
    
    renderChatArea();
}

// Render chat area
function renderChatArea() {
    const chatArea = document.getElementById('chatArea');
    
    if (!currentConversation) {
        chatArea.innerHTML = `
            <div class="empty-chat">
                <i class="fas fa-comment-dots"></i>
                <p>Select a conversation to start messaging</p>
            </div>
        `;
        return;
    }
    
    chatArea.innerHTML = `
        <div class="chat-header">
            <div class="chat-user-info">
                <div class="chat-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div>
                    <div class="chat-name">${escapeHtml(currentConversation.name)}</div>
                    <div class="chat-status">${currentConversation.online ? '🟢 Online' : '⚫ Offline'}</div>
                </div>
            </div>
            <div class="chat-actions">
                <i class="fas fa-phone" onclick="alert('Call feature coming soon')"></i>
                <i class="fas fa-video" onclick="alert('Video call coming soon')"></i>
                <i class="fas fa-ellipsis-v" onclick="alert('More options')"></i>
            </div>
        </div>
        <div class="chat-messages" id="chatMessages">
            ${currentConversation.messages.map(msg => `
                <div class="message ${msg.sender}">
                    ${escapeHtml(msg.text)}
                    <div class="message-time">
                        ${msg.time}
                        ${msg.sender === 'sent' ? `<span class="message-status">${msg.status === 'read' ? '✓✓' : '✓'}</span>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="chat-input">
            <button class="attach-btn" onclick="alert('Attach file coming soon')"><i class="fas fa-paperclip"></i></button>
            <input type="text" id="messageInput" placeholder="Type a message..." onkeypress="handleKeyPress(event)">
            <button class="send-btn" onclick="sendMessage()"><i class="fas fa-paper-plane"></i> Send</button>
        </div>
    `;
    
    // Scroll to bottom
    const messagesContainer = document.getElementById('chatMessages');
    if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // Focus input
    document.getElementById('messageInput')?.focus();
}

// Send a new message
function sendMessage() {
    const input = document.getElementById('messageInput');
    const messageText = input.value.trim();
    
    if (!messageText || !currentConversation) return;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Create new message
    const newMessage = {
        id: currentConversation.messages.length + 1,
        text: messageText,
        sender: 'sent',
        time: timeString,
        status: 'sent'
    };
    
    // Add to conversation
    currentConversation.messages.push(newMessage);
    currentConversation.lastMessage = messageText;
    currentConversation.lastMessageTime = timeString;
    
    saveConversations();
    
    // Update UI
    renderChatArea();
    
    // Clear input
    input.value = '';
    
    // Simulate reply after 1-2 seconds (if recipient is online)
    if (currentConversation.online) {
        setTimeout(() => {
            simulateReply();
        }, Math.random() * 2000 + 1000);
    }
}

// Simulate automatic reply
function simulateReply() {
    if (!currentConversation) return;
    
    const replies = [
        "Thanks for reaching out! I'll check and get back to you.",
        "Got it! Let me know when you're free to meet.",
        "I'm available tomorrow afternoon. Does that work?",
        "Sure thing! I'll be at the library around 3pm.",
        "Perfect! See you then.",
        "I'll keep an eye out for your item!",
        "No problem! Happy to help.",
        "Thanks for letting me know!",
        "Great, I'll be there in 10 minutes.",
        "Sounds good!",
        "Yes, I still have it. When can you pick it up?",
        "I'm free right now if you want to meet."
    ];
    
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const replyMessage = {
        id: currentConversation.messages.length + 1,
        text: randomReply,
        sender: 'received',
        time: timeString,
        status: 'delivered'
    };
    
    currentConversation.messages.push(replyMessage);
    currentConversation.lastMessage = randomReply;
    currentConversation.lastMessageTime = timeString;
    currentConversation.unread = (currentConversation.unread || 0) + 1;
    
    saveConversations();
    
    // Update UI
    renderChatArea();
    renderConversations();
}

// Handle Enter key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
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

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally available
window.selectConversation = selectConversation;
window.sendMessage = sendMessage;
window.handleKeyPress = handleKeyPress;