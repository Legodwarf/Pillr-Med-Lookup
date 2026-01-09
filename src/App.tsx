import React, { useState } from 'react';
import MedicationSearch from './components/MedicationSearch';
import MedicationInfo from './components/MedicationInfo';
import MultiMedicationInfo from './components/MultiMedicationInfo';
import LoadingSpinner from './components/LoadingSpinner';
import { searchMedication } from './services/openfdaApi';
import { synthesizeMedicationInfo } from './services/geminiApi';
import { analyzeCompatibility } from './services/compatibilityApi';
import { MedicationInfo as MedicationInfoType, APIError, DemographicInfo, ViewMode, PersonalizedMedicationData, MedicationResult, CompatibilityAnalysis } from './types/medication';

function App() {
  const [medicationResults, setMedicationResults] = useState<MedicationResult[]>([]);
  const [compatibilityAnalysis, setCompatibilityAnalysis] = useState<CompatibilityAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (medicationNames: string[], demographics: DemographicInfo) => {
    setIsLoading(true);
    setIsSynthesizing(false);
    setIsAnalyzing(false);
    setError(null);
    setMedicationResults([]);
    setCompatibilityAnalysis(null);

    try {
      // Step 1: Fetch all medications from OpenFDA
      const results: MedicationResult[] = [];
      
      for (const medName of medicationNames) {
        try {
          const result = await searchMedication(medName);
          if ('message' in result) {
            results.push({
              medication: { name: medName, dosages: [], sideEffects: [] },
              error: (result as APIError).message
            });
          } else {
            results.push({
              medication: result as MedicationInfoType
            });
          }
        } catch (err) {
          results.push({
            medication: { name: medName, dosages: [], sideEffects: [] },
            error: 'Failed to fetch medication information'
          });
        }
      }

      setMedicationResults(results);
      setIsLoading(false);

      // Step 2: Generate personalized summaries for each medication
      const validResults = results.filter(r => !r.error && r.medication);
      if (validResults.length > 0 && (demographics.ageRange || demographics.gender)) {
        console.log('Demographics provided, starting synthesis for', validResults.length, 'medications');
        setIsSynthesizing(true);
        
        // Process medications in parallel for better performance
        const synthesisPromises = validResults.map(async (result) => {
          try {
            const synthesisResult = await synthesizeMedicationInfo(result.medication, demographics);
            if (!('message' in synthesisResult)) {
              return {
                ...result,
                personalizedData: {
                  ...synthesisResult,
                  medicationName: result.medication.name
                }
              };
            } else {
              console.warn('Failed to synthesize for', result.medication.name, ':', synthesisResult.message);
              return result;
            }
          } catch (err) {
            console.error('Error synthesizing for', result.medication.name, ':', err);
            return result;
          }
        });

        const updatedResults = await Promise.all(synthesisPromises);
        setMedicationResults(updatedResults);
        setIsSynthesizing(false);

        // Step 3: Analyze compatibility if we have 2+ medications
        if (updatedResults.filter(r => !r.error).length >= 2) {
          console.log('Analyzing compatibility for', updatedResults.filter(r => !r.error).length, 'medications');
          setIsAnalyzing(true);
          try {
            const compatibilityResult = await analyzeCompatibility(updatedResults);
            if (!('message' in compatibilityResult)) {
              setCompatibilityAnalysis(compatibilityResult);
            } else {
              console.warn('Compatibility analysis failed:', compatibilityResult.message);
            }
          } catch (err) {
            console.error('Error analyzing compatibility:', err);
          } finally {
            setIsAnalyzing(false);
          }
        }
      } else if (validResults.length >= 2) {
        // Analyze compatibility even without demographics
        console.log('Analyzing compatibility for', validResults.length, 'medications (no demographics)');
        setIsAnalyzing(true);
        try {
          const compatibilityResult = await analyzeCompatibility(results);
          if (!('message' in compatibilityResult)) {
            setCompatibilityAnalysis(compatibilityResult);
          } else {
            console.warn('Compatibility analysis failed:', compatibilityResult.message);
          }
        } catch (err) {
          console.error('Error analyzing compatibility:', err);
        } finally {
          setIsAnalyzing(false);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Medication Compatibility Checker
          </h1>
          <p className="text-gray-600 mt-2">
            Check compatibility and get personalized information for multiple medications
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <MedicationSearch 
            onSearch={handleSearch}
            isLoading={isLoading || isSynthesizing || isAnalyzing} 
          />
        </div>

        {/* Loading State */}
        {(isLoading || isSynthesizing || isAnalyzing) && (
          <LoadingSpinner />
        )}

        {/* Error State */}
        {error && !isLoading && !isSynthesizing && !isAnalyzing && (
          <div className="max-w-2xl mx-auto bg-red-50 border-l-4 border-red-500 rounded-lg p-6 shadow-md">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-red-800">Error</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Medication Information */}
        {medicationResults.length > 0 && !isLoading && !isSynthesizing && !isAnalyzing && (
          medicationResults.length === 1 ? (
            <MedicationInfo 
              medication={medicationResults[0].medication} 
              personalizedSummary={medicationResults[0].personalizedData}
              viewMode="personalized"
              onViewModeChange={() => {}}
            />
          ) : (
            <MultiMedicationInfo 
              medicationResults={medicationResults}
              compatibilityAnalysis={compatibilityAnalysis}
            />
          )
        )}

        {/* Empty State */}
        {medicationResults.length === 0 && !isLoading && !isSynthesizing && !isAnalyzing && !error && (
          <div className="max-w-2xl mx-auto text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Check Medication Compatibility</h3>
            <p className="mt-2 text-sm text-gray-500">
              Follow the steps above to check compatibility and get personalized information for your medications.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <p className="text-center text-sm text-gray-600">
            Data provided by{' '}
            <a
              href="https://open.fda.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              OpenFDA
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
