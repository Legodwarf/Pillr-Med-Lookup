import React from 'react';
import { MedicationInfo as MedicationInfoType, ViewMode, PersonalizedMedicationData } from '../types/medication';

interface MedicationInfoProps {
  medication: MedicationInfoType;
  personalizedSummary?: PersonalizedMedicationData;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const MedicationInfo: React.FC<MedicationInfoProps> = ({ 
  medication, 
  personalizedSummary, 
  viewMode, 
  onViewModeChange 
}) => {
  const formatText = (text: string): string => {
    // Clean up text formatting
    return text
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  /**
   * Render personalized medication data as HTML sections
   */
  const renderPersonalizedData = (data: PersonalizedMedicationData) => {
    const sections = [];

    // Dosage Section
    if (data.dosage && data.dosage.length > 0) {
      sections.push(
        renderSection(
          'Dosage and Administration',
          data.dosage,
          'Dosage information not available for this medication.'
        )
      );
    }

    // Side Effects Section
    if (data.sideEffects && data.sideEffects.length > 0) {
      sections.push(
        renderSection(
          'Side Effects and Adverse Reactions',
          data.sideEffects,
          'Side effect information not available for this medication.'
        )
      );
    }

    // Warnings Section
    if (data.warnings && data.warnings.length > 0) {
      sections.push(
        <div key="warnings" className="bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-6">
          <h3 className="text-xl font-bold text-yellow-800 mb-4">⚠️ Warnings and Precautions</h3>
          <div className="space-y-3">
            {data.warnings.map((warning, index) => (
              <div
                key={index}
                className="text-yellow-900 leading-relaxed"
              >
                {formatText(warning)}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Drug Interactions Section
    if (data.drugInteractions && data.drugInteractions.length > 0) {
      sections.push(
        <div key="interactions" className="bg-red-50 border-l-4 border-red-500 rounded-lg p-6">
          <h3 className="text-xl font-bold text-red-800 mb-4">⚠️ Drug Interactions</h3>
          <p className="text-sm text-red-700 mb-4 italic">
            Important: This medication may interact with other drugs. Always inform your healthcare provider about all medications you are taking.
          </p>
          <div className="space-y-3">
            {data.drugInteractions.map((interaction, index) => (
              <div
                key={index}
                className="text-red-900 leading-relaxed bg-white rounded p-4 border border-red-200"
              >
                {formatText(interaction)}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // If no sections, show a message
    if (sections.length === 0) {
      return (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-500 italic">No personalized information available for this medication based on your demographics.</p>
        </div>
      );
    }

    return <>{sections}</>;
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
        <div className="flex justify-between items-start">
          <div>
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
          {/* View Mode Toggle */}
          {personalizedSummary ? (
            <div className="flex items-center gap-2 bg-white/20 rounded-lg p-2">
              <button
                onClick={() => onViewModeChange('standard')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'standard'
                    ? 'bg-white text-blue-800'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Standard
              </button>
              <button
                onClick={() => onViewModeChange('personalized')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'personalized'
                    ? 'bg-white text-blue-800'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Personalized
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Personalized View */}
      {viewMode === 'personalized' && personalizedSummary ? (
        <div className="space-y-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h3 className="text-lg font-semibold text-blue-800">Personalized Summary</h3>
            </div>
            <p className="text-sm text-blue-700 mt-2">This information has been tailored to your demographic profile.</p>
          </div>
          {renderPersonalizedData(personalizedSummary)}
        </div>
      ) : (
        /* Standard View */
        <>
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
        </>
      )}
    </div>
  );
};

export default MedicationInfo;
