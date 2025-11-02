import React from 'react';
import { CURRENCY_SYMBOL, HOURLY_LABOR_RATE } from '../utils/constants';
import DamageReportTable from './DamageReportTable.jsx';
import RepairAssistant from './RepairAssistant.jsx';

const EstimateDisplay = ({ result, loading, error, recognizedVehicle, profile }) => {
    // --- Loading State ---
    if (loading) {
        return (
            <div className="text-center p-8 bg-indigo-50 rounded-xl shadow-inner mt-6">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-xl font-bold text-indigo-700">
                    Analyzing Image with AI... Please wait.
                </p>
            </div>
        );
    }

    // --- Error State ---
    if (error) {
        return (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mt-6 shadow-md">
                <strong className="font-bold">Estimation Failed:</strong>
                <span className="block sm:inline ml-2">{error}</span>
            </div>
        );
    }

    // --- Success/Result State ---
    if (result) {
        // If the AI assessment was inconclusive (only returned a message)
        if (result.message) {
            return (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-lg mt-6 shadow-md">
                    <strong className="font-bold">Assessment Complete:</strong>
                    <span className="block sm:inline ml-2">{result.message}</span>
                </div>
            );
        }
        
        // If a full estimate was generated
        return (
            <>
            {/* Main Estimate Card */}
            <div className="mt-8 p-6 bg-white rounded-xl shadow-2xl border-t-4 border-indigo-600">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Repair Estimate Details</h3>
                
                {/* Vehicle Recognition Badge */}
                <div className="bg-gray-100 p-4 rounded-lg mb-4 text-center">
                    <p className="text-sm text-gray-600 font-medium">AI Recognized Vehicle:</p>
                    <p className="text-xl font-extrabold text-indigo-700">{recognizedVehicle}</p>
                </div>

                {/* Total Estimate Banner (Responsive flex) */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-indigo-600 text-white p-6 rounded-lg shadow-xl mb-6">
                    <span className="text-xl sm:text-2xl font-semibold">TOTAL ESTIMATE (INR)</span>
                    <span className="text-3xl sm:text-4xl font-extrabold">{CURRENCY_SYMBOL}{result.totalEstimate}</span>
                </div>
                
                {/* Cost Breakdown */}
                <div className="space-y-3 text-gray-700 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between border-b pb-1">
                        <span className="font-medium">Total Parts Cost:</span>
                        <span className="font-bold text-lg text-indigo-700">{CURRENCY_SYMBOL}{result.partsTotal}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-medium">Total Labor Cost ({CURRENCY_SYMBOL}{HOURLY_LABOR_RATE}/Hr):</span>
                        <span className="font-bold text-lg text-indigo-700">{CURRENCY_SYMBOL}{result.laborTotal}</span>
                    </div>
                </div>

                <h4 className="text-xl font-bold text-gray-800 mt-8 mb-4">Itemized Damage Report:</h4>
                <DamageReportTable itemizedDetails={result.itemizedDetails} />
                
                <p className="mt-6 text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                    <b>Disclaimer:</b> This is an <b>AI-generated estimate</b>. Final costs may vary based on exact vehicle specifications, repair method (replace/refurbish), and chosen service center labor rates.
                </p>
            </div>
            
            {/* Repair Assistant (Responsive grid handles layout) */}
            {profile && <RepairAssistant result={result} profile={profile} />}
            </>
        );
    }

    return null;
};

export default EstimateDisplay;