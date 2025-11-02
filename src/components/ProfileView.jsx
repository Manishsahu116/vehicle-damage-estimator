import React, { useState, useEffect } from 'react';
import { setDoc } from 'firebase/firestore';
import { SUPPORTED_VEHICLES } from '../utils/constants';
import { getUserDocRef } from '../services/firebase';

const ProfileView = ({ user, profile, setProfile }) => {
    const [formData, setFormData] = useState(profile);
    const [message, setMessage] = useState('');

    useEffect(() => {
        setFormData(profile);
    }, [profile]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCarSelection = (e) => {
        const value = e.target.value;
        if (!value) return; 
        const [brand, model] = value.split('_');
        setFormData({ ...formData, car_brand: brand, model: model });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('Updating profile...');
        
        const updateData = {
            ...formData,
            // Ensure a default is set if 'Unknown' is chosen for safety, although the AI handles it
            car_brand: formData.car_brand === 'Unknown' ? SUPPORTED_VEHICLES[0].brand : formData.car_brand,
            model: formData.model === 'Unknown' ? SUPPORTED_VEHICLES[0].model : formData.model,
        };

        try {
            await setDoc(getUserDocRef(user.uid), updateData, { merge: true });
            setProfile(updateData); // Update state in App.jsx
            setMessage('Contact details updated successfully!');
        } catch (error) {
            console.error("Error updating profile:", error);
            setMessage('Error updating profile. Check console for details.');
        }
    };
    
    if (!profile || !profile.name) {
        return <div className="p-8 text-center text-gray-500">Loading profile data...</div>;
    }

    const currentCarKey = `${formData.car_brand}_${formData.model}`;

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white shadow-2xl rounded-xl mt-8 border-t-4 border-indigo-600">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-2">User & Default Vehicle Setup</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <p className="text-sm text-gray-600 mb-6 bg-green-50 p-3 rounded-lg border-l-4 border-green-400">
                    <span className="font-semibold">AI Vehicle Guessing:</span> You no longer need to select your vehicle before uploading! The AI detects it automatically. Use this page for contact details.
                </p>

                <div className="bg-gray-50 p-4 rounded-lg border">
                    <label htmlFor="carSelection" className="block text-lg font-bold text-indigo-700 mb-2">Default Vehicle (Optional)</label>
                    <select 
                        id="carSelection" 
                        name="carSelection" 
                        value={currentCarKey} 
                        onChange={handleCarSelection} 
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-lg p-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                    >
                        <option value="Unknown_Unknown">-- Optional Default Vehicle --</option>
                        {SUPPORTED_VEHICLES.map(car => (
                            <option key={`${car.brand}_${car.model}`} value={`${car.brand}_${car.model}`}>
                                {car.brand} {car.model}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleChange} required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
                    </div>
                    <div>
                        <label htmlFor="contact_number" className="block text-sm font-medium text-gray-700">Contact Number</label>
                        <input type="text" name="contact_number" id="contact_number" value={formData.contact_number || ''} onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
                    </div>
                </div>
                
                <button type="submit" className="w-full py-3 px-4 border border-transparent rounded-lg shadow-lg text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:scale-[1.01]">
                    Save Contact Details
                </button>
            </form>
            {message && <p className={`mt-4 text-center text-md font-semibold ${message.startsWith('Error') ? 'text-red-600' : 'text-green-600'}`}>{message}</p>}
        </div>
    );
};

export default ProfileView;