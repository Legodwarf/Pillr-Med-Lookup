import React from 'react';
import { MedicationInfo as MedicationInfoType } from '../types/medication';

interface MedicationInfoProps {
  medication: MedicationInfoType;
}

const MedicationInfo: React.FC<MedicationInfoProps> = ({ medication }) => {
  const formatText = (text: string): string => {
    // Clean up text formatting
    return text
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const renderSection = (title: string, items: string[], emptyMessage: string) => {
    if (!items || items.length === 0) {
      return (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
          <p className="text-gray-500 italic">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">{title}</h3>
        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={index}
              className="text-gray-700 leading-relaxed border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded"
            >
              {formatText(item)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Medication Name Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-6 shadow-lg">
        <h2 className="text-3xl font-bold mb-2">{medication.name}</h2>
        {medication.brandName && medication.genericName && (
          <p className="text-blue-100">
            {medication.brandName !== medication.name && (
              <span>Brand: {medication.brandName} • </span>
            )}
            Generic: {medication.genericName}
          </p>
        )}
      </div>

      {/* Dosages Section */}
      {renderSection(
        'Dosage and Administration',
        medication.dosages,
        'Dosage information not available for this medication.'
      )}

      {/* Side Effects Section */}
      {renderSection(
        'Side Effects and Adverse Reactions',
        medication.sideEffects,
        'Side effect information not available for this medication.'
      )}

      {/* Drug Interactions Section */}
      {medication.drugInteractions && medication.drugInteractions.length > 0 ? (
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-6">
          <h3 className="text-xl font-bold text-red-800 mb-4">⚠️ Drug Interactions</h3>
          <p className="text-sm text-red-700 mb-4 italic">
            Important: This medication may interact with other drugs. Always inform your healthcare provider about all medications you are taking.
          </p>
          <div className="space-y-3">
            {medication.drugInteractions.map((interaction, index) => (
              <div
                key={index}
                className="text-red-900 leading-relaxed bg-white rounded p-4 border border-red-200"
              >
                {formatText(interaction)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Drug Interactions</h3>
          <p className="text-gray-500 italic">Drug interaction information not available for this medication.</p>
        </div>
      )}

      {/* Warnings Section (if available and different from side effects) */}
      {medication.warnings && medication.warnings.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-6">
          <h3 className="text-xl font-bold text-yellow-800 mb-4">⚠️ Warnings and Precautions</h3>
          <div className="space-y-3">
            {medication.warnings.map((warning, index) => (
              <div
                key={index}
                className="text-yellow-900 leading-relaxed"
              >
                {formatText(warning)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicationInfo;
