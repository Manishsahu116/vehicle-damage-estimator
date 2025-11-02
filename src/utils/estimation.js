import { HOURLY_LABOR_RATE, SUPPORTED_VEHICLE_KEYS } from './constants';
import { getPartsCollectionRef, getLaborCollectionRef } from '../services/firebase';
import { getDocs } from 'firebase/firestore';

// Utility function to normalize AI output for data lookup
const normalizeVehicle = (aiBrand, aiModel) => {
    let canonicalModel = aiModel;
    let canonicalBrand = aiBrand;
    
    // Specific Canonical Mappings
    if (aiModel.toLowerCase() === 'activa') {
        canonicalModel = 'Activa (Scooter)';
    } 
    if (aiModel.toLowerCase().includes('sportbike') || aiModel.toLowerCase().includes('motorcycle')) {
        canonicalModel = 'Motorcycle Sportbike';
        canonicalBrand = 'Generic';
    }

    const vehicleKey = `${canonicalBrand} ${canonicalModel}`.toLowerCase();
    
    if (!SUPPORTED_VEHICLE_KEYS.has(vehicleKey)) {
        const specificMessage = `Currently, repair estimation for ${aiBrand} ${aiModel} is not available. We will add it soon!`;
        throw new Error(specificMessage);
    }
    
    return { canonicalBrand, canonicalModel };
};

export const calculateEstimate = async (aiBrand, aiModel, detectedDamages) => {
    const { canonicalBrand, canonicalModel } = normalizeVehicle(aiBrand, aiModel);

    // Fetch public pricing data
    const partsSnapshot = await getDocs(getPartsCollectionRef());
    const laborSnapshot = await getDocs(getLaborCollectionRef());

    // Build Maps for efficient lookup
    const partsMap = {};
    partsSnapshot.forEach(doc => {
        const data = doc.data();
        const docKey = `${data.brand}_${data.model}_${data.part_name}`.replace(/\s/g, '-');
        partsMap[docKey] = data.cost;
    });

    const laborMap = {};
    laborSnapshot.forEach(doc => {
        const data = doc.data();
        const docKey = `${data.part_name}_${data.severity}`.replace(/\s/g, '-');
        laborMap[docKey] = data.hours;
    });

    let totalEstimate = 0;
    let partsTotal = 0;
    let laborTotal = 0;
    const itemizedDetails = [];

    // Filter and combine damages by PartName and Severity for accurate costing
    const uniqueDamages = detectedDamages.reduce((acc, current) => {
        const key = `${current.part_name}_${current.severity}`;
        if (!acc[key]) {
            acc[key] = { ...current, count: 1 };
        } else {
            acc[key].count += 1;
        }
        return acc;
    }, {});

    for (const key in uniqueDamages) {
        const damage = uniqueDamages[key];
        const partName = damage.part_name;
        const severity = damage.severity;
        const count = damage.count;
        
        const carKey = `${canonicalBrand}_${canonicalModel}_${partName}`.replace(/\s/g, '-');
        const laborKey = `${partName}_${severity}`.replace(/\s/g, '-');

        // Look up costs
        const partCost = partsMap[carKey] || 0;
        const laborHours = laborMap[laborKey] || 0;
        
        const calculatedPartsCost = partCost * count;
        const calculatedLaborCost = laborHours * HOURLY_LABOR_RATE * count;
        const itemTotal = calculatedPartsCost + calculatedLaborCost;

        partsTotal += calculatedPartsCost;
        laborTotal += calculatedLaborCost;
        totalEstimate += itemTotal;

        itemizedDetails.push({
            partName,
            severity,
            count,
            partCostPerUnit: partCost.toFixed(2),
            laborHoursPerUnit: laborHours.toFixed(2),
            calculatedPartsCost: calculatedPartsCost.toFixed(2),
            calculatedLaborCost: calculatedLaborCost.toFixed(2),
            itemTotal: itemTotal.toFixed(2),
            inDatabase: partCost > 0 && laborHours > 0,
        });
    }

    return {
        totalEstimate: totalEstimate.toFixed(2),
        partsTotal: partsTotal.toFixed(2),
        laborTotal: laborTotal.toFixed(2),
        itemizedDetails,
        recognizedVehicle: `${canonicalBrand} ${canonicalModel}`,
        aiBrand: canonicalBrand,
        aiModel: canonicalModel
    };
};