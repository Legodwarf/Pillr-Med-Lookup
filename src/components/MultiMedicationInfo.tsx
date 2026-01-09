import React, { useState, useEffect } from 'react';
import { MedicationResult, CompatibilityAnalysis, PersonalizedMedicationData } from '../types/medication';

interface MultiMedicationInfoProps {
  medicationResults: MedicationResult[];
  compatibilityAnalysis: CompatibilityAnalysis | null;
}

const MultiMedicationInfo: React.FC<MultiMedicationInfoProps> = ({ 
  medicationResults, 
  compatibilityAnalysis 
}) => {
  // Track view mode for each medication (index -> 'standard' | 'personalized')
  const [viewModes, setViewModes] = useState<Record<number, 'standard' | 'personalized'>>({});

  // Update view modes when medication results change
  useEffect(() => {
    const newViewModes: Record<number, 'standard' | 'personalized'> = {};
    medicationResults.forEach((result, index) => {
      // Default to personalized if available, otherwise standard
      newViewModes[index] = result.personalizedData ? 'personalized' : 'standard';
    });
    setViewModes(newViewModes);
  }, [medicationResults]);

  const handleViewModeChange = (index: number, mode: 'standard' | 'personalized') => {
    setViewModes(prev => ({
      ...prev,
      [index]: mode
    }));
  };
  const formatText = (text: string): string => {
    return text
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const renderSection = (title: string, items: string[], emptyMessage: string) => {
    if (!items || items.length === 0) {
      return (
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-semibold text-gray-700 mb-1">{title}</h4>
          <p className="text-xs text-gray-500 italic">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg shadow-sm p-4 mb-3">
        <h4 className="text-sm font-bold text-gray-800 mb-2">{title}</h4>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={index}
              className="text-xs text-gray-700 leading-relaxed border-l-2 border-blue-400 pl-2 py-1 bg-gray-50 rounded"
            >
              {formatText(item)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPersonalizedData = (data: PersonalizedMedicationData) => {
    const sections = [];

    if (data.dosage && data.dosage.length > 0) {
      sections.push(
        <div key="dosage">
          {renderSection('Dosage', data.dosage, 'No dosage info')}
        </div>
      );
    }

    if (data.sideEffects && data.sideEffects.length > 0) {
      sections.push(
        <div key="sideEffects">
          {renderSection('Side Effects', data.sideEffects, 'No side effects info')}
        </div>
      );
    }

    if (data.warnings && data.warnings.length > 0) {
      sections.push(
        <div key="warnings" className="bg-yellow-50 border-l-2 border-yellow-500 rounded-lg p-3 mb-3">
          <h4 className="text-sm font-bold text-yellow-800 mb-2">⚠️ Warnings</h4>
          <div className="space-y-2">
            {data.warnings.map((warning, index) => (
              <div key={index} className="text-xs text-yellow-900 leading-relaxed">
                {formatText(warning)}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (data.drugInteractions && data.drugInteractions.length > 0) {
      sections.push(
        <div key="interactions" className="bg-red-50 border-l-2 border-red-500 rounded-lg p-3 mb-3">
          <h4 className="text-sm font-bold text-red-800 mb-2">⚠️ Interactions</h4>
          <div className="space-y-2">
            {data.drugInteractions.map((interaction, index) => (
              <div key={index} className="text-xs text-red-900 leading-relaxed bg-white rounded p-2 border border-red-200">
                {formatText(interaction)}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return sections.length > 0 ? <>{sections}</> : (
      <div className="bg-gray-50 rounded-lg p-3">
        <p className="text-xs text-gray-500 italic">No personalized information available.</p>
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe':
        return 'bg-green-100 border-green-500 text-green-800';
      case 'caution':
        return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'warning':
        return 'bg-orange-100 border-orange-500 text-orange-800';
      case 'danger':
        return 'bg-red-100 border-red-500 text-red-800';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'high':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const validResults = medicationResults.filter(r => !r.error);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Compatibility Analysis Section */}
      {compatibilityAnalysis && (
        <div className={`border-l-4 rounded-lg p-6 ${getStatusColor(compatibilityAnalysis.overallStatus)}`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Compatibility Analysis</h2>
              <p className={`text-lg font-semibold ${getRiskColor(compatibilityAnalysis.riskLevel)}`}>
                Risk Level: {compatibilityAnalysis.riskLevel.toUpperCase()}
              </p>
            </div>
            <div className={`px-4 py-2 rounded-lg font-semibold ${getStatusColor(compatibilityAnalysis.overallStatus)}`}>
              {compatibilityAnalysis.overallStatus.toUpperCase()}
            </div>
          </div>
          
          <div className="bg-white/80 rounded-lg p-4 mb-4">
            <p className="text-gray-800 leading-relaxed">{compatibilityAnalysis.summary}</p>
          </div>

          {compatibilityAnalysis.interactions && compatibilityAnalysis.interactions.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-bold mb-3">Specific Interactions</h3>
              <div className="space-y-3">
                {compatibilityAnalysis.interactions.map((interaction, index) => (
                  <div key={index} className="bg-white/80 rounded-lg p-4 border border-gray-300">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-800">
                        {interaction.medication1} + {interaction.medication2}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        interaction.severity === 'severe' ? 'bg-red-200 text-red-800' :
                        interaction.severity === 'moderate' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-green-200 text-green-800'
                      }`}>
                        {interaction.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{interaction.description}</p>
                    <p className="text-sm font-medium text-blue-700">{interaction.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {compatibilityAnalysis.recommendations && compatibilityAnalysis.recommendations.length > 0 && (
            <div>
              <h3 className="text-lg font-bold mb-3">Recommendations</h3>
              <ul className="list-disc list-inside space-y-2 bg-white/80 rounded-lg p-4">
                {compatibilityAnalysis.recommendations.map((rec, index) => (
                  <li key={index} className="text-gray-800">{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Medications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicationResults.map((result, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            {result.error ? (
              <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4">
                <h3 className="text-lg font-bold text-red-800 mb-2">{result.medication.name}</h3>
                <p className="text-sm text-red-700">{result.error}</p>
              </div>
            ) : (
              <>
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold mb-1">{result.medication.name}</h3>
                      {result.medication.brandName && result.medication.brandName !== result.medication.name && (
                        <p className="text-blue-100 text-sm">Brand: {result.medication.brandName}</p>
                      )}
                      {result.medication.genericName && (
                        <p className="text-blue-100 text-sm">Generic: {result.medication.genericName}</p>
                      )}
                    </div>
                    {/* View Mode Toggle */}
                    {result.personalizedData && (
                      <div className="flex items-center gap-1 bg-white/20 rounded-lg p-1">
                        <button
                          onClick={() => handleViewModeChange(index, 'standard')}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            viewModes[index] === 'standard'
                              ? 'bg-white text-blue-800'
                              : 'text-white hover:bg-white/10'
                          }`}
                        >
                          Standard
                        </button>
                        <button
                          onClick={() => handleViewModeChange(index, 'personalized')}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            viewModes[index] === 'personalized'
                              ? 'bg-white text-blue-800'
                              : 'text-white hover:bg-white/10'
                          }`}
                        >
                          Personalized
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Render based on view mode */}
                {(() => {
                  const currentViewMode = viewModes[index] ?? (result.personalizedData ? 'personalized' : 'standard');
                  const showPersonalized = currentViewMode === 'personalized' && result.personalizedData;
                  
                  if (showPersonalized && result.personalizedData) {
                    return (
                      <div className="space-y-3">
                        <div className="bg-blue-50 border-l-2 border-blue-500 rounded p-2 mb-3">
                          <p className="text-xs text-blue-700 font-semibold">Personalized Summary</p>
                        </div>
                        {renderPersonalizedData(result.personalizedData)}
                      </div>
                    );
                  }
                  
                  return (
                    <div className="space-y-3">
                      {renderSection('Dosage', result.medication.dosages, 'No dosage info')}
                      {renderSection('Side Effects', result.medication.sideEffects, 'No side effects info')}
                      {result.medication.warnings && result.medication.warnings.length > 0 && (
                        <div className="bg-yellow-50 border-l-2 border-yellow-500 rounded-lg p-3">
                          <h4 className="text-sm font-bold text-yellow-800 mb-2">⚠️ Warnings</h4>
                          <div className="space-y-2">
                            {result.medication.warnings.slice(0, 3).map((warning, idx) => (
                              <div key={idx} className="text-xs text-yellow-900 leading-relaxed">
                                {formatText(warning)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {result.medication.drugInteractions && result.medication.drugInteractions.length > 0 && (
                        <div className="bg-red-50 border-l-2 border-red-500 rounded-lg p-3">
                          <h4 className="text-sm font-bold text-red-800 mb-2">⚠️ Drug Interactions</h4>
                          <div className="space-y-2">
                            {result.medication.drugInteractions.slice(0, 2).map((interaction, idx) => (
                              <div key={idx} className="text-xs text-red-900 leading-relaxed bg-white rounded p-2 border border-red-200">
                                {formatText(interaction)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MultiMedicationInfo;
