import React from 'react';
import { CURRENCY_SYMBOL } from '../utils/constants';

const DamageReportTable = ({ itemizedDetails }) => (
    <div className="overflow-x-auto border rounded-lg shadow-md">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
                <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Part</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Severity (AI)</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">Parts Cost</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">Labor Cost</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">Subtotal</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {itemizedDetails.map((item, index) => (
                    <tr key={index} className={!item.inDatabase ? 'bg-yellow-50 hover:bg-yellow-100 transition-colors' : 'hover:bg-gray-50 transition-colors'}>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.partName} ({item.count} unit{item.count > 1 ? 's' : ''})
                            {!item.inDatabase && <span className="ml-2 text-red-500 font-semibold">(Price Missing)</span>}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.severity}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{CURRENCY_SYMBOL}{item.calculatedPartsCost}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{CURRENCY_SYMBOL}{item.calculatedLaborCost}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-extrabold text-indigo-700 text-right">{CURRENCY_SYMBOL}{item.itemTotal}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default DamageReportTable;