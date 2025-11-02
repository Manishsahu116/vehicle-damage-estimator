import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import Dashboard from './components/Dashboard.jsx';
import ProfileView from './components/ProfileView.jsx';
import { initializeAuth, fetchProfile, auth } from './services/firebase.js';
import { signOut } from 'firebase/auth';

const App = () => {
    const [user, setUser] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [profile, setProfile] = useState(null);
    const [currentView, setCurrentView] = useState('dashboard');
    
    // Primary Authentication and Initialization Effect
    useEffect(() => {
        const initializeAndSubscribe = async () => {
            // initializeAuth handles signing in the anonymous user, 
            // seeding data, and setting up the auth state listener.
            const unsubscribe = await initializeAuth(setUser, setProfile);
            setIsAuthReady(true);
            return unsubscribe;
        };

        let unsubscribePromise;
        // Start initialization if not ready OR if user is null (triggers new login after sign-out)
        if (!isAuthReady || user === null) {
            unsubscribePromise = initializeAndSubscribe();
        }

        return () => {
            if (unsubscribePromise) {
                // Ensure the subscription is cleaned up when the component unmounts
                unsubscribePromise.then(unsubscribe => unsubscribe());
            }
        };
    }, [isAuthReady, user]); 

    // Effect to refetch profile when user changes (runs automatically on login)
    useEffect(() => {
        const updateProfile = async () => {
            if (user && user.uid) {
                const fetchedProfile = await fetchProfile(user.uid);
                if (fetchedProfile) {
                    setProfile(fetchedProfile);
                }
            }
        };
        
        if (isAuthReady && user) {
            updateProfile();
        }
    }, [user, isAuthReady]); 


    const handleLogout = async () => {
        try {
            // Sign out the current user session
            await signOut(auth);
            
            // Clear local states immediately. This sets user to null, 
            // which triggers the primary useEffect for a new anonymous sign-in.
            setUser(null);
            setProfile(null);
            setCurrentView('dashboard');
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const renderContent = () => {
        // Show loading screen if authentication isn't ready or if user/profile data is null.
        // This ensures a smooth loading transition after initial load or logout.
        if (!isAuthReady || user === null || profile === null) {
            return (
                <div className="flex flex-col items-center justify-center h-[70vh] bg-white rounded-xl shadow-lg">
                    <div className="animate-pulse flex items-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-indigo-600"></div>
                        <p className="ml-4 text-xl font-semibold text-gray-700">Initializing services and authentication...</p>
                    </div>
                </div>
            );
        }

        if (user && profile) {
            switch (currentView) {
                case 'profile':
                    return <ProfileView user={user} profile={profile} setProfile={setProfile} />;
                case 'dashboard':
                default:
                    return <Dashboard user={user} profile={profile} />;
            }
        }
        
        // This state indicates a failure in fetching the required profile data after authentication
        return (
            <div className="p-8 text-center text-red-600">
                Authentication failed or user data missing. Please refresh.
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-100 font-[Inter] antialiased">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
            `}</style>
            <Header user={user} currentView={currentView} setView={setCurrentView} handleLogout={handleLogout} />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {renderContent()}
            </main>
            <footer className="mt-12 p-4 text-center text-xs text-gray-500">
                User ID: {user?.uid ? user.uid : 'N/A'} | Powered by Gemini Vision & Firestore.
            </footer>
        </div>
    );
};

export default App;