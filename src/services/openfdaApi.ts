import { OpenFDADrugLabel, MedicationInfo, APIError } from '../types/medication';

const OPENFDA_BASE_URL = 'https://api.fda.gov/drug/label.json';

/**
 * Search for medication information by name
 * @param medicationName - The name of the medication to search for
 * @returns Promise with medication information or error
 */
export async function searchMedication(medicationName: string): Promise<MedicationInfo | APIError> {
  if (!medicationName.trim()) {
    return { message: 'Please enter a medication name' };
  }

  try {
    // Try searching by brand name first
    const brandNameUrl = `${OPENFDA_BASE_URL}?search=openfda.brand_name:"${encodeURIComponent(medicationName)}"&limit=1`;
    
    let response = await fetch(brandNameUrl);
    
    // Handle rate limiting
    if (response.status === 429) {
      return {
        message: 'API rate limit exceeded. Please try again in a moment.',
        code: 429
      };
    }

    // Handle other HTTP errors
    if (!response.ok) {
      return {
        message: `Failed to fetch medication data: ${response.statusText}`,
        code: response.status
      };
    }

    let data: OpenFDADrugLabel = await response.json();
    
    // If not found by brand name, try generic name
    if (!data.results || data.results.length === 0) {
      const genericNameUrl = `${OPENFDA_BASE_URL}?search=openfda.generic_name:"${encodeURIComponent(medicationName)}"&limit=1`;
      response = await fetch(genericNameUrl);
      
      // Handle rate limiting for second request
      if (response.status === 429) {
        return {
          message: 'API rate limit exceeded. Please try again in a moment.',
          code: 429
        };
      }

      // Handle other HTTP errors for second request
      if (!response.ok) {
        return {
          message: `Failed to fetch medication data: ${response.statusText}`,
          code: response.status
        };
      }

      data = await response.json();
    }

    // Check if results are empty
    if (!data.results || data.results.length === 0) {
      return {
        message: `No medication found with the name "${medicationName}". Please check the spelling and try again.`
      };
    }

    // Process the first result
    const drugLabel = data.results[0];
    return processDrugLabel(drugLabel);

  } catch (error) {
    if (error instanceof Error) {
      return {
        message: `Network error: ${error.message}`
      };
    }
    return {
      message: 'An unexpected error occurred while fetching medication data.'
    };
  }
}

/**
 * Process raw drug label data into a more usable format
 */
function processDrugLabel(drugLabel: any): MedicationInfo {
  const brandName = drugLabel.openfda?.brand_name?.[0];
  const genericName = drugLabel.openfda?.generic_name?.[0];
  const name = brandName || genericName || 'Unknown Medication';

  // Extract dosages
  const dosages: string[] = [];
  if (drugLabel.dosage_and_administration) {
    if (Array.isArray(drugLabel.dosage_and_administration)) {
      dosages.push(...drugLabel.dosage_and_administration);
    } else if (typeof drugLabel.dosage_and_administration === 'string') {
      dosages.push(drugLabel.dosage_and_administration);
    }
  }

  // Extract side effects from adverse_reactions or warnings
  const sideEffects: string[] = [];
  if (drugLabel.adverse_reactions) {
    if (Array.isArray(drugLabel.adverse_reactions)) {
      sideEffects.push(...drugLabel.adverse_reactions);
    } else if (typeof drugLabel.adverse_reactions === 'string') {
      sideEffects.push(drugLabel.adverse_reactions);
    }
  }

  // Extract warnings
  const warnings: string[] = [];
  if (drugLabel.warnings_and_precautions) {
    if (Array.isArray(drugLabel.warnings_and_precautions)) {
      warnings.push(...drugLabel.warnings_and_precautions);
    } else if (typeof drugLabel.warnings_and_precautions === 'string') {
      warnings.push(drugLabel.warnings_and_precautions);
    }
  }

  // If no side effects in adverse_reactions, use warnings
  if (sideEffects.length === 0 && warnings.length > 0) {
    sideEffects.push(...warnings);
  }

  // Extract drug interactions
  const drugInteractions: string[] = [];
  if (drugLabel.drug_interactions) {
    if (Array.isArray(drugLabel.drug_interactions)) {
      drugInteractions.push(...drugLabel.drug_interactions);
    } else if (typeof drugLabel.drug_interactions === 'string') {
      drugInteractions.push(drugLabel.drug_interactions);
    }
  }

  return {
    name,
    brandName,
    genericName,
    dosages,
    sideEffects,
    warnings: warnings.length > 0 ? warnings : undefined,
    drugInteractions: drugInteractions.length > 0 ? drugInteractions : undefined
  };
}
