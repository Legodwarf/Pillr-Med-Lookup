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
