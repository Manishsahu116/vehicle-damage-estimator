import React, { useState } from 'react';
import EstimateDisplay from './EstimateDisplay';
import { fileToBase64, callGeminiVisionAPI } from '../services/gemini';
import { calculateEstimate } from '../utils/estimation';
import { CURRENCY_SYMBOL } from '../utils/constants';

const Dashboard = ({ profile }) => {
    // 1. Change to an array to store multiple files
    const [imageFiles, setImageFiles] = useState([]); 
    const [estimateResult, setEstimateResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [recognizedVehicle, setRecognizedVehicle] = useState(null);

    // 2. Handle multiple file selection
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            setImageFiles(files);
            setEstimateResult(null); 
            setError(null);
            setRecognizedVehicle(null);
        } else {
            setImageFiles([]);
        }
    };

    const handleEstimation = async () => {
        if (imageFiles.length === 0) {
            setError("Please select one or more image files first.");
            return;
        }

        setLoading(true);
        setError(null);
        setEstimateResult(null);
        setRecognizedVehicle(null);

        try {
            // Convert all files to a promise array for parallel processing
            const base64Promises = imageFiles.map(file => fileToBase64(file));
            
            // Wait for all files to be converted
            const base64Images = await Promise.all(base64Promises);
            
            // 1. Call Gemini Vision API for damage assessment and vehicle ID with multiple images
            // The API must be modified to accept an array of Base64 strings
            const aiResponse = await callGeminiVisionAPI(base64Images);
            
            if (!aiResponse || !aiResponse.damages || !aiResponse.vehicle_brand) {
                setEstimateResult({
                    message: "AI analysis was inconclusive. Please ensure the vehicle and damage are clearly visible."
                });
                return;
            }
            
            const { vehicle_brand: aiBrand, vehicle_model: aiModel, damages: detectedDamages } = aiResponse;
            
            setRecognizedVehicle(`${aiBrand} ${aiModel}`);

            if (detectedDamages.length === 0) {
                setEstimateResult({
                    message: `AI identified the vehicle as a ${aiBrand} ${aiModel} but detected no significant damage.`
                });
                return;
            }

            // 2. Calculate estimate based on AI output and database pricing
            const result = await calculateEstimate(aiBrand, aiModel, detectedDamages);
            setEstimateResult(result);

        } catch (e) {
            // Display friendly error message
            if (e.message.includes("is not available. We will add it soon")) {
                setError(e.message);
            } else {
                setError(e.message || "An unexpected error occurred during the estimation process.");
            }
            console.error("Full Estimation Error:", e);
        } finally {
            setLoading(false);
        }
    };

    // 3. Display preview for all selected images
    const ImagePreview = () => {
        if (imageFiles.length === 0) return null;
        
        return (
            <div className="mt-4 p-4 border rounded-lg shadow-lg bg-white">
                <h4 className="text-lg font-bold mb-3 text-indigo-700">Image Previews ({imageFiles.length})</h4>
                <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {imageFiles.map((file, index) => {
                        const imageUrl = URL.createObjectURL(file);
                        return (
                            <div key={index} className="border p-1 rounded-md">
                                <img 
                                    src={imageUrl} 
                                    alt={`Vehicle photo ${index + 1}`} 
                                    className="w-full h-32 rounded-sm shadow-sm object-cover" 
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white shadow-2xl rounded-xl mt-8 border-t-8 border-indigo-700">
            <h2 className="text-3xl font-extrabold text-indigo-700 mb-6">Automated Damage Assessment</h2>
            
            <p className="text-gray-700 mb-6 text-lg">
                Upload one or more clear photos of the damaged <b>vehicle</b>. Gemini AI will <b>automatically recognize the make and model</b> to generate a repair cost estimate in <b>Indian Rupees ({CURRENCY_SYMBOL})</b>.
            </p>

            <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/2 p-5 border border-dashed border-indigo-300 rounded-xl bg-indigo-50 shadow-inner">
                    <label className="block text-xl font-bold text-indigo-700 mb-3">1. Upload Image(s)</label>
                    <input 
                        type="file" 
                        accept="image/jpeg, image/png, image/webp" 
                        // Add the 'multiple' attribute to allow multi-select
                        multiple
                        onChange={handleFileChange} 
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-200 file:text-indigo-800 hover:file:bg-indigo-300 transition-all cursor-pointer"
                    />
                    {imageFiles.length > 0 && <ImagePreview />}
                </div>

                <div className="md:w-1/2 flex flex-col justify-center items-center p-5 bg-indigo-100 rounded-xl shadow-xl border-t-4 border-indigo-400">
                    <p className="text-gray-700 mb-6 text-center text-xl font-bold">
                        Ready to analyze the damage?
                    </p>
                    <button 
                        onClick={handleEstimation} 
                        // Disable if no images are selected
                        disabled={imageFiles.length === 0 || loading}
                        className="w-full py-4 px-6 border border-transparent rounded-full shadow-2xl text-xl font-extrabold text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 transition-all transform hover:scale-105"
                    >
                        {loading ? 'Processing...' : 'Calculate Repair Estimate'}
                    </button>
                    {error && <p className="text-red-600 text-sm mt-4 text-center font-semibold">{error}</p>}
                </div>
            </div>

            <EstimateDisplay 
                result={estimateResult} 
                loading={loading} 
                error={error} 
                recognizedVehicle={recognizedVehicle}
                profile={profile}
            />
        </div>
    );
};

export default Dashboard;