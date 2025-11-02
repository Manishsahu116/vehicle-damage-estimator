import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore'; 
import { MOCK_PRICING_DATA, SUPPORTED_VEHICLES } from '../utils/constants';

// --- FIREBASE CONFIGURATION (Vite Environment) ---
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID, 
};

// Global variables
const appId = import.meta.env.VITE_FIREBASE_APP_ID || 'default-app-id';
const initialAuthToken = null; 
let isPublicDataSeeded = false; // Retaining flag for client-side memory check

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const db = getFirestore(app);

// Collection path helpers
export const getUserDocRef = (uid) => doc(db, 'artifacts', appId, 'users', uid, 'profile', 'data');
export const getPublicDataDocRef = () => doc(db, 'artifacts', appId, 'public', 'data'); // Reference to the public data parent document
export const getPartsCollectionRef = () => collection(db, 'artifacts', appId, 'public', 'data', 'parts_pricing');
export const getLaborCollectionRef = () => collection(db, 'artifacts', appId, 'public', 'data', 'labor_rates');

// --- FIX FOR FIREBASE ERROR ---
// Create a collection reference (odd segments) inside the getPublicDataDocRef (even segments)
export const getPublicConfigCollectionRef = () => collection(getPublicDataDocRef(), 'configs'); 
// The final document reference (even segments: artifacts/appId/public/data/configs/seeded)
const PUBLIC_DATA_STATUS_REF = doc(getPublicConfigCollectionRef(), 'seeded'); 


// --- Data seeding and profile initialization ---
const initializeDatabase = async (userId) => {
    // 1. Seed Public Pricing Data (Optimized check)
    if (!isPublicDataSeeded) {
        console.log("Checking and seeding public data...");
        
        // Use a single document read for a fast check
        const statusSnap = await getDoc(PUBLIC_DATA_STATUS_REF);
        
        if (!statusSnap.exists()) {
            console.log("Public data status not found. Seeding now...");
            const batch = writeBatch(db); // Use batch writes for efficiency
            
            // Seed Parts
            for (const part of MOCK_PRICING_DATA.parts) {
                const docKey = `${part.brand}_${part.model}_${part.part_name}`.replace(/\s/g, '-');
                const partRef = doc(getPartsCollectionRef(), docKey);
                batch.set(partRef, part, { merge: true });
            }
            
            // Seed Labor
            for (const labor of MOCK_PRICING_DATA.labor) {
                const docKey = `${labor.part_name}_${labor.severity}`.replace(/\s/g, '-');
                const laborRef = doc(getLaborCollectionRef(), docKey);
                batch.set(laborRef, labor, { merge: true });
            }
            
            // Set the status document to mark seeding as complete
            batch.set(PUBLIC_DATA_STATUS_REF, { seeded: true, timestamp: new Date().toISOString() });

            await batch.commit();
            console.log("Public data successfully seeded using batch write.");
        } else {
            console.log("Public data already seeded.");
        }
        isPublicDataSeeded = true; // Set flag in memory
    } else {
        console.log("Public data already seeded (in-memory check).");
    }
    
    // 2. Check/Set Initial User Profile (Runs for every new user)
    const profileRef = getUserDocRef(userId);
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
        const defaultVehicle = SUPPORTED_VEHICLES[0];
        await setDoc(profileRef, {
            name: "Guest User",
            email: auth.currentUser.isAnonymous ? "anonymous@example.com" : auth.currentUser.email || "guest@example.com",
            car_brand: defaultVehicle.brand,
            model: defaultVehicle.model,
            contact_number: "N/A",
            address: "N/A",
            userId: userId,
            initialSetup: false
        });
        console.log(`New profile created for user ${userId}.`);
    }
};

export const fetchProfile = async (uid) => {
    try {
        const docSnap = await getDoc(getUserDocRef(uid));
        if (docSnap.exists()) {
            return docSnap.data();
        }
    } catch (error) {
        console.error("Error fetching user profile:", error);
    }
    return null;
};

export const initializeAuth = async (setUser, setProfile) => {
    // Attempt sign-in with custom token or anonymously
    if (initialAuthToken) {
        // ... custom token logic (not used in local setup)
    } else {
        // Only sign in if no user is currently authenticated to prevent unnecessary API calls
        if (!auth.currentUser) {
            await signInAnonymously(auth); 
        }
    }

    // Set up auth state change listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
            setUser(user);
            try {
                // RUN DATA INITIALIZATION
                await initializeDatabase(user.uid);
                const profileData = await fetchProfile(user.uid);
                setProfile(profileData);
            } catch (e) {
                console.error("Initialization Failed: Check Firestore Security Rules.", e);
            }
        } else {
            setUser(null);
            setProfile(null);
        }
    });
    return unsubscribe;
};