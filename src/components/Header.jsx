import React from 'react';
import { auth } from '../services/firebase.js'; // Import the initialized auth object
import { signOut } from 'firebase/auth';       // Import the signOut function from the Firebase SDK

const Header = ({ user, currentView, setView, handleLogout }) => {
    return (
        <header className="bg-gray-800 text-white p-4 shadow-2xl sticky top-0 z-10">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <h1 className="text-2xl font-extrabold tracking-wider cursor-pointer text-indigo-400" onClick={() => setView('dashboard')}>
                    Damage Quoter <span className="text-white text-sm font-light">(INR)</span>
                </h1>
                <nav className="flex items-center space-x-2 sm:space-x-4">
                    <button 
                        onClick={() => setView('dashboard')} 
                        className={`px-3 py-1 rounded-full text-sm font-semibold transition-all ${currentView === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-gray-700 text-gray-300'}`}
                    >
                        Dashboard
                    </button>
                    {user ? (
                        <>
                            <button 
                                onClick={() => setView('profile')} 
                                className={`px-3 py-1 rounded-full text-sm font-semibold transition-all ${currentView === 'profile' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-gray-700 text-gray-300'}`}
                            >
                                Contact Setup
                            </button>
                            <button 
                                onClick={() => {
                                    // Call the signOut function from 'firebase/auth' using the local 'auth' object
                                    signOut(auth); 
                                    handleLogout(); // Clears local state and triggers new anonymous login
                                }} 
                                className="px-3 py-1 rounded-full text-sm font-semibold bg-red-600 hover:bg-red-700 transition-colors shadow-lg"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                         <span className="text-sm text-gray-400">Loading...</span>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
