import React, { useState } from 'react';
import MedicationSearch from './components/MedicationSearch';
import MedicationInfo from './components/MedicationInfo';
import LoadingSpinner from './components/LoadingSpinner';
import { searchMedication } from './services/openfdaApi';
import { MedicationInfo as MedicationInfoType, APIError } from './types/medication';

function App() {
  const [medicationData, setMedicationData] = useState<MedicationInfoType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (medicationName: string) => {
    setIsLoading(true);
    setError(null);
    setMedicationData(null);

    try {
      const result = await searchMedication(medicationName);
      
      if ('message' in result) {
        // It's an error
        setError((result as APIError).message);
      } else {
        // It's medication data
        setMedicationData(result as MedicationInfoType);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Medication Information Lookup
          </h1>
          <p className="text-gray-600 mt-2">
            Search for medication dosages and side effects
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <MedicationSearch onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* Loading State */}
        {isLoading && <LoadingSpinner />}

        {/* Error State */}
        {error && !isLoading && (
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
        {medicationData && !isLoading && (
          <MedicationInfo medication={medicationData} />
        )}

        {/* Empty State */}
        {!medicationData && !isLoading && !error && (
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
            <h3 className="mt-4 text-lg font-medium text-gray-900">Search for a medication</h3>
            <p className="mt-2 text-sm text-gray-500">
              Enter a medication name above to view dosages and side effects information.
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
