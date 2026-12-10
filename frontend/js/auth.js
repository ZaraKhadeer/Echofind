// auth.js - Authentication and User Management

// Check if user is logged in
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    const protectedPages = ['dashboard.html', 'report-item.html', 'search.html', 'messages.html', 'profile.html', 'my-items.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

// Login user
function loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || null,
            joinedAt: user.joinedAt
        }));
        return { success: true, user };
    }
    return { success: false, message: 'Invalid email or password' };
}

// Register user
function registerUser(name, email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user exists
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already registered' };
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        avatar: null,
        joinedAt: new Date().toISOString(),
        phone: '',
        department: '',
        itemsReported: 0,
        itemsRecovered: 0
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login
    localStorage.setItem('currentUser', JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
        joinedAt: newUser.joinedAt
    }));
    
    return { success: true, user: newUser };
}

// Logout user
function logoutUser() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Update user profile
function updateUserProfile(updates) {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user
        const updatedCurrentUser = { ...currentUser, ...updates };
        localStorage.setItem('currentUser', JSON.stringify(updatedCurrentUser));
        return true;
    }
    return false;
}

// Initialize demo users if none exist
function initDemoUsers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.length === 0) {
        const demoUsers = [
            {
                id: 1,
                name: 'Sarah Johnson',
                email: 'sarah@campus.edu',
                password: 'demo123',
                avatar: null,
                joinedAt: '2024-01-15T10:00:00Z',
                phone: '+1 234 567 8900',
                department: 'Computer Science'
            },
            {
                id: 2,
                name: 'Mike Chen',
                email: 'mike@campus.edu',
                password: 'demo123',
                avatar: null,
                joinedAt: '2024-01-20T10:00:00Z',
                phone: '+1 234 567 8901',
                department: 'Engineering'
            }
        ];
        localStorage.setItem('users', JSON.stringify(demoUsers));
    }
}

// Initialize demo items
function initDemoItems() {
    const items = JSON.parse(localStorage.getItem('reportedItems') || '[]');
    if (items.length === 0) {
        const demoItems = [
            {
                id: 1,
                type: 'lost',
                title: 'MacBook Pro 14"',
                description: 'Silver MacBook Pro with blue protective case and "JS" sticker',
                category: 'electronics',
                location: 'Library, 3rd Floor',
                date: '2024-03-25',
                image: null,
                reportedBy: 'sarah@campus.edu',
                reporterName: 'Sarah Johnson',
                reportedAt: '2024-03-25T14:30:00Z',
                status: 'active',
                matchScore: null
            },
            {
                id: 2,
                type: 'lost',
                title: 'Student ID Card',
                description: 'Campus ID card with name Sarah Johnson, ID: 2024CS001',
                category: 'id-card',
                location: 'Cafeteria',
                date: '2024-03-24',
                image: null,
                reportedBy: 'sarah@campus.edu',
                reporterName: 'Sarah Johnson',
                reportedAt: '2024-03-24T09:15:00Z',
                status: 'active',
                matchScore: null
            },
            {
                id: 3,
                type: 'found',
                title: 'Blue Water Bottle',
                description: '500ml Nalgene water bottle, blue color with stickers',
                category: 'accessories',
                location: 'Gym',
                date: '2024-03-23',
                image: null,
                reportedBy: 'mike@campus.edu',
                reporterName: 'Mike Chen',
                reportedAt: '2024-03-23T16:45:00Z',
                status: 'active',
                matchScore: null
            }
        ];
        localStorage.setItem('reportedItems', JSON.stringify(demoItems));
    }
}

// Initialize demo messages
function initDemoMessages() {
    const messages = JSON.parse(localStorage.getItem('echoFindMessages') || '[]');
    if (messages.length === 0) {
        const demoMessages = [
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
            }
        ];
        localStorage.setItem('echoFindMessages', JSON.stringify(demoMessages));
    }
}

// Initialize all demo data
function initDemoData() {
    initDemoUsers();
    initDemoItems();
    initDemoMessages();
}

// Run initialization
initDemoData();

// Export functions for use in HTML
window.checkAuth = checkAuth;
window.getCurrentUser = getCurrentUser;
window.loginUser = loginUser;
window.registerUser = registerUser;
window.logoutUser = logoutUser;
window.updateUserProfile = updateUserProfile;