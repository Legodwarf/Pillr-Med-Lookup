import React, { useState, FormEvent } from 'react';
import { DemographicInfo } from '../types/medication';

interface MedicationSearchProps {
  onSearch: (medicationNames: string[], demographics: DemographicInfo) => void;
  isLoading: boolean;
}

type WizardStep = 1 | 2 | 3;

const MedicationSearch: React.FC<MedicationSearchProps> = ({ onSearch, isLoading }) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [numberOfMeds, setNumberOfMeds] = useState<number>(1);
  const [ageRange, setAgeRange] = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [medicationNames, setMedicationNames] = useState<string[]>(['']);

  const handleNumberOfMedsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const num = parseInt(e.target.value, 10);
    setNumberOfMeds(num);
    // Initialize medication names array
    setMedicationNames(Array(num).fill('').map((_, i) => medicationNames[i] || ''));
  };

  const handleMedicationNameChange = (index: number, value: string) => {
    const updated = [...medicationNames];
    updated[index] = value;
    setMedicationNames(updated);
  };

  const handleNext = () => {
    if (currentStep === 1 && numberOfMeds > 0) {
      setCurrentStep(2);
    } else if (currentStep === 2 && (ageRange || gender)) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as WizardStep);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validNames = medicationNames.filter(name => name.trim() !== '');
    if (validNames.length === numberOfMeds && !isLoading) {
      onSearch(validNames, {
        ageRange: ageRange || undefined,
        gender: gender || undefined
      });
    }
  };

  const canProceedStep1 = numberOfMeds > 0 && numberOfMeds <= 5;
  const canProceedStep2 = ageRange || gender;
  const canProceedStep3 = medicationNames.filter(name => name.trim() !== '').length === numberOfMeds;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Step Indicators */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((step) => (
          <React.Fragment key={step}>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  currentStep === step
                    ? 'bg-blue-600 text-white'
                    : currentStep > step
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {step}
              </div>
              {step < 3 && (
                <div
                  className={`w-16 h-1 mx-2 ${
                    currentStep > step ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Number of Medications */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="numberOfMeds" className="block text-lg font-medium text-gray-700 mb-2">
                How many medications would you like to check?
              </label>
              <select
                id="numberOfMeds"
                value={numberOfMeds}
                onChange={handleNumberOfMedsChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                disabled={isLoading}
              >
                <option value={1}>1 medication</option>
                <option value={2}>2 medications</option>
                <option value={3}>3 medications</option>
                <option value={4}>4 medications</option>
                <option value={5}>5 medications</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceedStep1 || isLoading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Demographics */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-700 mb-4">Demographic Information (Optional)</h3>
            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="ageRange" className="block text-sm font-medium text-gray-700 mb-1">
                  Age Range
                </label>
                <select
                  id="ageRange"
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading}
                >
                  <option value="">Select age range</option>
                  <option value="18-25">18-25</option>
                  <option value="26-35">26-35</option>
                  <option value="36-45">36-45</option>
                  <option value="46-55">46-55</option>
                  <option value="56-65">56-65</option>
                  <option value="65+">65+</option>
                </select>
              </div>
              <div className="flex-1">
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:bg-gray-200 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceedStep2 || isLoading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Medication Names */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-700 mb-4">
              Enter {numberOfMeds} medication {numberOfMeds === 1 ? 'name' : 'names'}
            </h3>
            {medicationNames.map((name, index) => (
              <div key={index}>
                <label htmlFor={`med-${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                  Medication {index + 1}
                </label>
                <input
                  id={`med-${index}`}
                  type="text"
                  value={name}
                  onChange={(e) => handleMedicationNameChange(index, e.target.value)}
                  placeholder={`Enter medication ${index + 1} name (e.g., Aspirin, Ibuprofen)`}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  disabled={isLoading}
                />
              </div>
            ))}
            <div className="flex justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:bg-gray-200 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!canProceedStep3 || isLoading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                {isLoading ? 'Analyzing...' : 'Check Compatibility'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default MedicationSearch;
