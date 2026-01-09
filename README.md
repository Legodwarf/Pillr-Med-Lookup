# Medication Information Lookup

A React + TypeScript web application that allows users to search for medications by name and view dosages and side effects information from the OpenFDA API.

## Features

- 🔍 Search medications by brand or generic name
- 📊 View dosage and administration information
- ⚠️ Display side effects and adverse reactions
- 🤖 AI-powered personalized medication summaries based on demographics
- 👤 Demographic filtering (age range, gender)
- 🔄 Toggle between standard and personalized views
- 🎨 Modern, responsive UI built with Tailwind CSS
- 🔒 Type-safe implementation with TypeScript
- ⚡ Fast and efficient API integration

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenFDA API** - Medication data source
- **Google AI Studio Gemini API** - AI-powered personalization
- **Create React App** - Build tooling

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up your Google AI Studio Gemini API key:
   - Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create a `.env` file in the root directory:
   ```bash
   REACT_APP_GEMINI_API_KEY=your_api_key_here
   ```
   - Note: The `.env` file is already in `.gitignore` and will not be committed to version control

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Usage

1. (Optional) Select your age range and gender from the dropdowns for personalized information
2. Enter a medication name in the search box (e.g., "Aspirin", "Ibuprofen", "Lisinopril")
3. Click "Search" or press Enter
4. View the medication information:
   - **Standard View**: Complete medication information including:
     - Dosage and administration instructions
     - Side effects and adverse reactions
     - Warnings and precautions (if available)
     - Drug interactions (if available)
   - **Personalized View** (when demographics are provided): AI-synthesized summary highlighting:
     - Age-appropriate dosage recommendations
     - Demographically relevant side effects and warnings
     - Important safety considerations for your profile
5. Toggle between Standard and Personalized views using the buttons in the medication header

## API Information

This application uses two APIs:

### OpenFDA API
The [OpenFDA Drug Label API](https://open.fda.gov/apis/drug/label/) provides public access to FDA drug labeling data.

**Rate Limits**: The OpenFDA API has rate limits. If you encounter rate limit errors:
- Wait a few moments before trying again
- Consider obtaining an API key for higher rate limits (optional)

### Google AI Studio Gemini API
The [Google AI Studio Gemini API](https://aistudio.google.com/) is used to synthesize medication information into personalized summaries based on user demographics.

**Setup**: 
- Get your free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- Add it to your `.env` file as `REACT_APP_GEMINI_API_KEY`
- The API key is required for personalized summaries but optional for standard medication information

**Rate Limits**: Google AI Studio has rate limits based on your plan. Free tier includes generous quotas for development.

## Project Structure

```
src/
├── components/
│   ├── MedicationSearch.tsx    # Search input component
│   ├── MedicationInfo.tsx      # Display medication data
│   └── LoadingSpinner.tsx      # Loading indicator
├── services/
│   └── openfdaApi.ts           # API integration
├── types/
│   └── medication.ts           # TypeScript interfaces
├── App.tsx                      # Main application component
├── index.tsx                    # Application entry point
└── index.css                    # Global styles
```

## License

This project is open source and available under the MIT License.

## Disclaimer

This application provides information from the OpenFDA API for educational purposes only. It is not intended to replace professional medical advice, diagnosis, or treatment. Always consult with a healthcare provider before making decisions about medications.
