import React, { useState } from 'react';
import { callGeminiTextAPI } from '../services/gemini';
import { CURRENCY_SYMBOL } from '../utils/constants';

const RepairAssistant = ({ result, profile }) => {
    const [advice, setAdvice] = useState('');
    const [draft, setDraft] = useState('');
    const [loading, setLoading] = useState('');

    const damageSummary = result.itemizedDetails
        .map(item => `${item.count}x ${item.partName} (${item.severity})`)
        .join('; ');

    const estimatePrompt = `Vehicle: ${result.recognizedVehicle}. Total Estimate: ${CURRENCY_SYMBOL}${result.totalEstimate}. Damage Details: ${damageSummary}`;
    const userContact = `Customer Name: ${profile.name}. Phone: ${profile.contact_number}. Email: ${profile.email}`;
    
    const generateDraft = async () => {
        setLoading('draft');
        const systemInstruction = `You are a professional repair shop assistant. Draft a concise, formal email (no subject line needed, just the body text) for a customer to send to a body shop. The draft must include the key damage points and the total estimated cost provided by the AI. Encourage the shop to schedule a final inspection.`;
        const prompt = `Use the following details to draft the communication. Do not include a subject line. Details: ${estimatePrompt}. Customer Contact: ${userContact}.`;
        
        const response = await callGeminiTextAPI(prompt, systemInstruction);
        setDraft(response);
        setLoading('');
    };

    const generateAdvice = async () => {
        setLoading('advice');
        const systemInstruction = `You are a vehicle safety and preparedness expert. Provide 4-6 concise, numbered inspection tips or immediate safety advice (if applicable) for the customer before they take their vehicle for repair, based on the specific damage listed. Focus on safety, documentation, and minor preparations.`;
        const prompt = `Based on the following damage: ${damageSummary}, what advice should the customer follow?`;
        
        const response = await callGeminiTextAPI(prompt, systemInstruction);
        setAdvice(response);
        setLoading('');
    };

    return (
        <div className="mt-8 bg-gray-50 p-6 rounded-xl border-t-4 border-purple-500 shadow-inner">
            <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Repair Assistant (AI Powered)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg bg-white shadow-md">
                    <button 
                        onClick={generateDraft} 
                        disabled={loading !== ''}
                        className="w-full py-2 px-4 rounded-md text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 transition-colors mb-3 flex items-center justify-center"
                    >
                        {loading === 'draft' ? (
                            'Drafting...'
                        ) : (
                            <>
                                <span role="img" aria-label="sparkle" className="mr-2">✨</span>
                                Generate Shop Communication Draft
                            </>
                        )}
                    </button>
                    {draft && (
                        <div className="mt-2 bg-purple-50 p-3 rounded-md text-sm whitespace-pre-wrap border border-purple-300">
                            <h5 className="font-bold text-purple-800 mb-1">Email Draft:</h5>
                            {draft}
                        </div>
                    )}
                </div>

                <div className="p-4 border rounded-lg bg-white shadow-md">
                    <button 
                        onClick={generateAdvice} 
                        disabled={loading !== ''}
                        className="w-full py-2 px-4 rounded-md text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 transition-colors mb-3 flex items-center justify-center"
                    >
                        {loading === 'advice' ? (
                            'Generating Tips...'
                        ) : (
                            <>
                                <span role="img" aria-label="sparkle" className="mr-2">✨</span>
                                Get Pre-Repair Inspection Tips
                            </>
                        )}
                    </button>
                    {advice && (
                        <div className="mt-2 bg-purple-50 p-3 rounded-md text-sm whitespace-pre-wrap border border-purple-300">
                             <h5 className="font-bold text-purple-800 mb-1">Safety & Inspection Tips:</h5>
                            {advice}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RepairAssistant;