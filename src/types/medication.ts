// OpenFDA API Response Types
export interface OpenFDADrugLabel {
  results: DrugLabel[];
  meta: {
    disclaimer: string;
    terms: string;
    license: string;
    last_updated: string;
    results: {
      skip: number;
      limit: number;
      total: number;
    };
  };
}

export interface DrugLabel {
  effective_time: string;
  purpose: string[];
  indications_and_usage: string[];
  dosage_and_administration: string[];
  adverse_reactions: string[];
  warnings_and_precautions: string[];
  drug_interactions?: string[];
  openfda: {
    brand_name?: string[];
    generic_name?: string[];
    product_ndc?: string[];
    product_type?: string[];
    route?: string[];
    substance_name?: string[];
    spl_id?: string[];
    spl_set_id?: string[];
    package_ndc?: string[];
    nui?: string[];
    pharm_class_pe?: string[];
    pharm_class_moa?: string[];
    pharm_class_cs?: string[];
    pharm_class_epc?: string[];
    unii?: string[];
    rxcui?: string[];
    spl_product_data_elements?: string[];
    upc?: string[];
  };
}

// Processed medication data for display
export interface MedicationInfo {
  name: string;
  brandName?: string;
  genericName?: string;
  dosages: string[];
  sideEffects: string[];
  warnings?: string[];
  drugInteractions?: string[];
}

// API Error types
export interface APIError {
  message: string;
  code?: number;
}

// Demographic information
export interface DemographicInfo {
  ageRange?: string;
  gender?: string;
}

// View mode for medication display
export type ViewMode = 'standard' | 'personalized';

// Personalized medication information
export interface PersonalizedMedicationInfo extends MedicationInfo {
  personalizedSummary?: string;
}

// Personalized medication data structure from AI (JSON format)
export interface PersonalizedMedicationData {
  medicationName?: string; // Medication identifier
  dosage?: string[];
  sideEffects?: string[];
  warnings?: string[];
  drugInteractions?: string[];
}

// Multi-medication search state
export interface MultiMedicationSearch {
  numberOfMeds: number;
  medicationNames: string[];
  demographics: DemographicInfo;
}

// Medication result with personalized data
export interface MedicationResult {
  medication: MedicationInfo;
  personalizedData?: PersonalizedMedicationData;
  error?: string;
}

// Compatibility analysis result
export interface CompatibilityAnalysis {
  overallStatus: 'safe' | 'caution' | 'warning' | 'danger';
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
  interactions: MedicationInteraction[];
  recommendations: string[];
}

// Interaction between two medications
export interface MedicationInteraction {
  medication1: string;
  medication2: string;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  recommendation: string;
}
