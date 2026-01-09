import { GoogleGenerativeAI } from '@google/generative-ai';
import { MedicationResult, CompatibilityAnalysis, APIError, PersonalizedMedicationData } from '../types/medication';

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

/**
 * Analyze compatibility between multiple medications using Gemini AI
 * @param medicationResults - Array of medication results with personalized data
 * @returns Promise with compatibility analysis or error
 */
export async function analyzeCompatibility(
  medicationResults: MedicationResult[]
): Promise<CompatibilityAnalysis | APIError> {
  if (!API_KEY) {
    return {
      message: 'Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables and restart the dev server.'
    };
  }

  if (medicationResults.length < 2) {
    return {
      message: 'At least two medications are required for compatibility analysis.'
    };
  }

  // Filter out medications with errors
  const validMedications = medicationResults.filter(r => !r.error && r.medication);
  
  if (validMedications.length < 2) {
    return {
      message: 'At least two valid medications are required for compatibility analysis.'
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Construct the prompt
    const prompt = buildCompatibilityPrompt(validMedications);

    console.log('Calling Gemini API for compatibility analysis with', validMedications.length, 'medications');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log('Compatibility analysis response received, length:', text.length);
    
    // Parse JSON from response
    const jsonText = extractJsonFromResponse(text);
    try {
      const parsedData: CompatibilityAnalysis = JSON.parse(jsonText);
      console.log('Parsed compatibility analysis:', parsedData);
      return parsedData;
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError);
      console.error('Response text:', text);
      return {
        message: 'Failed to parse compatibility analysis. The response was not in the expected JSON format.'
      };
    }
  } catch (error) {
    console.error('Compatibility analysis error:', error);
    if (error instanceof Error) {
      if (error.message.includes('429') || error.message.includes('rate limit')) {
        return {
          message: 'API rate limit exceeded. Please try again in a moment.',
          code: 429
        };
      }
      return {
        message: `Failed to analyze medication compatibility: ${error.message}`
      };
    }
    return {
      message: 'An unexpected error occurred while analyzing medication compatibility.'
    };
  }
}

/**
 * Build a prompt for Gemini AI to analyze medication compatibility
 */
function buildCompatibilityPrompt(medicationResults: MedicationResult[]): string {
  let prompt = `You are a medical information assistant specializing in medication interactions and compatibility analysis. Analyze the compatibility of the following medications when taken together.

Medications to analyze:
`;

  medicationResults.forEach((result, index) => {
    const med = result.medication;
    const personalized = result.personalizedData;
    
    prompt += `\n${index + 1}. ${med.name}`;
    if (med.brandName && med.brandName !== med.name) {
      prompt += ` (Brand: ${med.brandName})`;
    }
    if (med.genericName) {
      prompt += ` (Generic: ${med.genericName})`;
    }
    
    // Include personalized data if available, otherwise use standard data
    if (personalized) {
      if (personalized.dosage && personalized.dosage.length > 0) {
        prompt += `\n   Dosage: ${personalized.dosage.join('; ')}`;
      }
      if (personalized.sideEffects && personalized.sideEffects.length > 0) {
        prompt += `\n   Side Effects: ${personalized.sideEffects.join('; ')}`;
      }
      if (personalized.warnings && personalized.warnings.length > 0) {
        prompt += `\n   Warnings: ${personalized.warnings.join('; ')}`;
      }
      if (personalized.drugInteractions && personalized.drugInteractions.length > 0) {
        prompt += `\n   Known Interactions: ${personalized.drugInteractions.join('; ')}`;
      }
    } else {
      // Fallback to standard medication data
      if (med.dosages && med.dosages.length > 0) {
        prompt += `\n   Dosage: ${med.dosages.slice(0, 2).join('; ')}`;
      }
      if (med.sideEffects && med.sideEffects.length > 0) {
        prompt += `\n   Side Effects: ${med.sideEffects.slice(0, 3).join('; ')}`;
      }
      if (med.warnings && med.warnings.length > 0) {
        prompt += `\n   Warnings: ${med.warnings.slice(0, 2).join('; ')}`;
      }
      if (med.drugInteractions && med.drugInteractions.length > 0) {
        prompt += `\n   Known Interactions: ${med.drugInteractions.slice(0, 2).join('; ')}`;
      }
    }
    prompt += '\n';
  });

  prompt += `\nAnalyze the compatibility of these medications when taken together. Consider:
1. Direct drug-drug interactions
2. Additive or synergistic effects
3. Contraindications
4. Increased risk of side effects
5. Dosage adjustments that may be needed
6. Timing considerations (if medications should be taken at different times)

IMPORTANT: You MUST respond with ONLY valid JSON, no other text. The JSON must have this exact structure:
{
  "overallStatus": "safe" | "caution" | "warning" | "danger",
  "riskLevel": "low" | "medium" | "high",
  "summary": "Overall compatibility summary as a string",
  "interactions": [
    {
      "medication1": "name of first medication",
      "medication2": "name of second medication",
      "severity": "mild" | "moderate" | "severe",
      "description": "Description of the interaction",
      "recommendation": "Recommendation for managing this interaction"
    }
  ],
  "recommendations": ["array of general recommendations as strings"]
}

Include all relevant medication pairs in the interactions array. Only include interactions that are significant. The recommendations array should contain general advice for taking these medications together.`;

  return prompt;
}

/**
 * Extract JSON from AI response, handling cases where it might be wrapped in markdown code blocks
 */
function extractJsonFromResponse(text: string): string {
  // Remove markdown code blocks if present
  let cleaned = text.trim();
  
  // Remove ```json and ``` markers
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  
  // Try to find JSON object boundaries
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    return cleaned.substring(jsonStart, jsonEnd + 1);
  }
  
  return cleaned;
}
