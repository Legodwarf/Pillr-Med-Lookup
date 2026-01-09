import { GoogleGenerativeAI } from '@google/generative-ai';
import { MedicationInfo, DemographicInfo, APIError, PersonalizedMedicationData } from '../types/medication';

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

// Debug: Log if API key is present (without showing the actual key)
console.log('API Key configured:', !!API_KEY, '(length:', API_KEY?.length || 0, ')');

/**
 * Synthesize medication information into a personalized summary using Gemini AI
 * @param medication - The medication information from OpenFDA
 * @param demographics - User demographic information (age range, gender)
 * @returns Promise with personalized medication data (JSON) or error
 */
export async function synthesizeMedicationInfo(
  medication: MedicationInfo,
  demographics: DemographicInfo
): Promise<PersonalizedMedicationData | APIError> {
  if (!API_KEY) {
    console.error('API_KEY is missing. Check .env file and restart dev server.');
    return {
      message: 'Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables and restart the dev server.'
    };
  }

  if (!demographics.ageRange && !demographics.gender) {
    return {
      message: 'Demographic information is required for personalized synthesis.'
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    // Use gemini-pro which is the standard model available in v1beta
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Construct the prompt
    const prompt = buildPrompt(medication, demographics);

    console.log('Calling Gemini API with demographics:', demographics);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log('Gemini API response received, length:', text.length);
    
    // Parse JSON from response (may be wrapped in markdown code blocks)
    const jsonText = extractJsonFromResponse(text);
    try {
      const parsedData: PersonalizedMedicationData = JSON.parse(jsonText);
      console.log('Parsed personalized data:', parsedData);
      return parsedData;
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError);
      console.error('Response text:', text);
      return {
        message: 'Failed to parse AI response. The response was not in the expected JSON format.'
      };
    }
  } catch (error) {
    console.error('Gemini API error:', error);
    if (error instanceof Error) {
      // Handle rate limiting or API errors
      if (error.message.includes('429') || error.message.includes('rate limit')) {
        return {
          message: 'API rate limit exceeded. Please try again in a moment.',
          code: 429
        };
      }
      return {
        message: `Failed to synthesize medication information: ${error.message}`
      };
    }
    return {
      message: 'An unexpected error occurred while synthesizing medication information.'
    };
  }
}

/**
 * Build a prompt for Gemini AI to synthesize medication information
 */
function buildPrompt(medication: MedicationInfo, demographics: DemographicInfo): string {
  const demographicContext = [];
  if (demographics.ageRange) {
    demographicContext.push(`Age range: ${demographics.ageRange}`);
  }
  if (demographics.gender) {
    demographicContext.push(`Gender: ${demographics.gender}`);
  }

  const contextStr = demographicContext.length > 0 
    ? `User demographics: ${demographicContext.join(', ')}.`
    : '';

  return `You are a medical information assistant. Based on the following medication information from the FDA, provide a personalized, concise summary that highlights information most relevant to the user's demographics.

${contextStr}

Medication: ${medication.name}
${medication.brandName && medication.brandName !== medication.name ? `Brand Name: ${medication.brandName}\n` : ''}
${medication.genericName ? `Generic Name: ${medication.genericName}\n` : ''}

Dosage and Administration:
${medication.dosages.length > 0 ? medication.dosages.join('\n') : 'Not available'}

Side Effects and Adverse Reactions:
${medication.sideEffects.length > 0 ? medication.sideEffects.join('\n') : 'Not available'}

${medication.warnings && medication.warnings.length > 0 ? `Warnings and Precautions:\n${medication.warnings.join('\n')}\n` : ''}

${medication.drugInteractions && medication.drugInteractions.length > 0 ? `Drug Interactions:\n${medication.drugInteractions.join('\n')}\n` : ''}

Please provide a personalized summary that:
1. Focuses on dosage recommendations appropriate for the user's age range
2. Highlights side effects and warnings that are more common or relevant to the user's demographic profile
3. Emphasizes any age or gender-specific considerations
4. Maintains medical accuracy and includes important safety information
5. Is written in clear, accessible language
6. Organizes information into clear sections (Dosage, Side Effects, Warnings, Interactions if applicable)

IMPORTANT: You MUST respond with ONLY valid JSON, no other text. The JSON must have this exact structure:
{
  "dosage": ["array of personalized dosage recommendations as strings"],
  "sideEffects": ["array of relevant side effects as strings"],
  "warnings": ["array of relevant warnings as strings"],
  "drugInteractions": ["array of relevant interactions as strings"]
}

All fields are optional arrays. Only include sections that have relevant personalized information. Each array item should be a clear, concise string. Do not include markdown formatting, code blocks, or any text outside the JSON object.`;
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
