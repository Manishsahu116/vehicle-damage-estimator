import { PART_NAMES } from '../utils/constants';

export const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
};

const callGeminiAPI = async (payload, apiUrl) => {
    // NOTE: Use environment variables in a real app (e.g., import.meta.env.VITE_GEMINI_API_KEY)
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    const fetchWithRetry = async (url, options, retries = 3) => {
        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(url, options);
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                return response;
            } catch (error) {
                if (i < retries - 1) {
                    await new Promise(res => setTimeout(res, 2 ** i * 1000)); // Exponential backoff
                } else {
                    throw error;
                }
            }
        }
    };

    const fullApiUrl = `${apiUrl}?key=${apiKey}`;

    try {
        const response = await fetchWithRetry(fullApiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        return response.json();

    } catch (error) {
        console.error("Gemini API Call Error:", error);
        throw new Error("Failed to connect to the AI service.");
    }
};

/**
 * Calls the Gemini Vision API to analyze multiple images for vehicle ID and damage.
 * @param {string[]} base64Images - An array of Base64 strings representing the images.
 * @returns {Promise<object>} The structured JSON analysis from the AI.
 */
// 1. Updated function signature to accept an array of Base64 strings
export const callGeminiVisionAPI = async (base64Images) => {
    if (!base64Images || base64Images.length === 0) {
        throw new Error("No images provided for AI analysis.");
    }
    
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent`;

    const severityOptions = ['Minor Scratch', 'Moderate Dent', 'Severe Crack', 'Broken'];
    // 2. Updated system prompt for multiple images
    const systemPrompt = `You are an expert vehicle damage assessor. Analyze ALL uploaded images. First, identify the exact 'vehicle_brand' and 'vehicle_model' (e.g., 'Maruti' and 'Swift'). Then, identify all visible damage on the exterior of the vehicle, aggregating results from all images. For each damage, categorize the 'part_name' (choose strictly from: ${PART_NAMES.join(', ')}) and the 'severity' (choose strictly from: ${severityOptions.join(', ')}). Your response MUST be a single JSON object that strictly follows the provided schema. Do not include any text, explanations, or code fencing outside the JSON block.`;

    // 3. Construct the list of image parts for the API payload
    const imageParts = base64Images.map(base64 => ({
        inlineData: {
            // NOTE: Assuming all uploaded files are JPEGs. MimeType should ideally be dynamic.
            mimeType: "image/jpeg", 
            data: base64
        }
    }));
    
    const payload = {
        contents: [{
            role: "user",
            // The content parts now include the initial text prompt, followed by all image objects
            parts: [
                { text: `Analyze these vehicle damage photos for both vehicle identification and damage assessment.` },
                ...imageParts // Spread the array of image parts here
            ]
        }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT",
                properties: {
                    "vehicle_brand": { "type": "STRING", description: "The automatically recognized vehicle manufacturer/brand." },
                    "vehicle_model": { "type": "STRING", description: "The automatically recognized vehicle model name." },
                    "damages": {
                        type: "ARRAY",
                        description: "A list of all detected damages and their severity.",
                        items: {
                            type: "OBJECT",
                            properties: {
                                "part_name": { "type": "STRING", description: "The vehicle part name, must match one of the allowed part names." },
                                "severity": { "type": "STRING", description: "The severity level, must match one of the allowed severity options." }
                            },
                            required: ["part_name", "severity"]
                        }
                    }
                },
                required: ["vehicle_brand", "vehicle_model", "damages"]
            }
        }
    };

    const result = await callGeminiAPI(payload, apiUrl);

    if (result.candidates && result.candidates.length > 0 && result.candidates[0].content?.parts?.[0]?.text) {
        const jsonText = result.candidates[0].content.parts[0].text;
        const cleanedJsonText = jsonText.replace(/```json\s*|\s*```/g, '').trim();

        // Ensure robust parsing (e.g., handling potential empty results)
        let parsedResult;
        try {
             parsedResult = JSON.parse(cleanedJsonText);
        } catch (e) {
            console.error("Failed to parse AI JSON response:", e);
            throw new Error("AI returned unparseable analysis data.");
        }

        // The AI must return a vehicle ID, even if damages are empty
        if (!parsedResult.vehicle_brand || !parsedResult.vehicle_model) {
            throw new Error("AI could not reliably identify the vehicle model.");
        }

        return parsedResult;
    }

    throw new Error("Failed to get structured damage analysis from AI. No candidates returned.");
};

export const callGeminiTextAPI = async (prompt, systemInstruction) => {
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent`;

    const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
    };

    const result = await callGeminiAPI(payload, apiUrl);

    if (result.candidates && result.candidates.length > 0 && result.candidates[0].content?.parts?.[0]?.text) {
        return result.candidates[0].content.parts[0].text;
    }

    return "Failed to generate response from AI.";
};