// Firebase Service - Simplified Version
import { 
    auth, db, storage,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    ref,
    uploadBytes,
    getDownloadURL
} from './firebase-config.js';

// ============ AUTHENTICATION ============

// Register new user
export async function registerUser(email, password, displayName) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Update profile with display name
        await updateProfile(user, { displayName: displayName });
        
        // Create user document in Firestore
        await addDoc(collection(db, "users"), {
            uid: user.uid,
            name: displayName,
            email: email,
            createdAt: serverTimestamp()
        });
        
        return { success: true, user: user };
    } catch (error) {
        console.error("Registration error:", error);
        return { success: false, error: error.message };
    }
}

// Login user
export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Login error:", error);
        return { success: false, error: error.message };
    }
}

// Logout user
export async function logoutUser() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        console.error("Logout error:", error);
        return { success: false, error: error.message };
    }
}

// Get current user
export function getCurrentUser() {
    return auth.currentUser;
}

// Listen to auth state changes
export function onAuthStateChange(callback) {
    return onAuthStateChanged(auth, callback);
}

// ============ ITEMS ============

// Report an item (lost or found)
export async function reportItem(itemData) {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("No user logged in");
        
        // Upload image if exists
        let imageUrl = null;
        if (itemData.imageFile) {
            const storageRef = ref(storage, `items/${Date.now()}_${itemData.imageFile.name}`);
            await uploadBytes(storageRef, itemData.imageFile);
            imageUrl = await getDownloadURL(storageRef);
        }
        
        // Add item to Firestore
        const docRef = await addDoc(collection(db, "items"), {
            title: itemData.title,
            description: itemData.description,
            category: itemData.category,
            location: itemData.location,
            date: itemData.date,
            type: itemData.type, // "lost" or "found"
            userId: user.uid,
            userName: user.displayName,
            userEmail: user.email,
            imageUrl: imageUrl,
            status: "active",
            createdAt: serverTimestamp()
        });
        
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Report item error:", error);
        return { success: false, error: error.message };
    }
}

// Get all items
export async function getItems(filters = {}) {
    try {
        let itemsQuery = collection(db, "items");
        let constraints = [];
        
        // Apply type filter
        if (filters.type && filters.type !== "all") {
            constraints.push(where("type", "==", filters.type));
        }
        
        // Apply category filter
        if (filters.category && filters.category !== "") {
            constraints.push(where("category", "==", filters.category));
        }
        
        constraints.push(orderBy("createdAt", "desc"));
        constraints.push(limit(50));
        
        const q = query(itemsQuery, ...constraints);
        const querySnapshot = await getDocs(q);
        
        const items = [];
        querySnapshot.forEach(doc => {
            items.push({ id: doc.id, ...doc.data() });
        });
        
        return { success: true, items };
    } catch (error) {
        console.error("Get items error:", error);
        return { success: false, error: error.message, items: [] };
    }
}

// Get user's items
export async function getUserItems() {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("No user logged in");
        
        const itemsQuery = collection(db, "items");
        const q = query(
            itemsQuery, 
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        const items = [];
        querySnapshot.forEach(doc => {
            items.push({ id: doc.id, ...doc.data() });
        });
        
        return { success: true, items };
    } catch (error) {
        console.error("Get user items error:", error);
        return { success: false, error: error.message, items: [] };
    }
}

// Get single item
export async function getItem(itemId) {
    try {
        const docRef = doc(db, "items", itemId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            return { success: true, item: { id: docSnap.id, ...docSnap.data() } };
        } else {
            return { success: false, error: "Item not found" };
        }
    } catch (error) {
        console.error("Get item error:", error);
        return { success: false, error: error.message };
    }
}

// Delete item
export async function deleteItem(itemId) {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("No user logged in");
        
        const docRef = doc(db, "items", itemId);
        await deleteDoc(docRef);
        
        return { success: true };
    } catch (error) {
        console.error("Delete item error:", error);
        return { success: false, error: error.message };
    }
}

// ============ USER PROFILE ============

// Get user data
export async function getUserData() {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("No user logged in");
        
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("uid", "==", user.uid));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            return { success: true, user: { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } };
        }
        
        return { success: false, error: "User not found" };
    } catch (error) {
        console.error("Get user data error:", error);
        return { success: false, error: error.message };
    }
}

// Update user profile
export async function updateUserProfile(updates) {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("No user logged in");
        
        // Update display name in auth if provided
        if (updates.name) {
            await updateProfile(user, { displayName: updates.name });
        }
        
        // Update user document in Firestore
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("uid", "==", user.uid));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            await updateDoc(doc(db, "users", userDoc.id), updates);
        }
        
        return { success: true };
    } catch (error) {
        console.error("Profile update error:", error);
        return { success: false, error: error.message };
    }
}