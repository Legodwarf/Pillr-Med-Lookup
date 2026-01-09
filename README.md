# Medication Information Lookup

A React + TypeScript web application that allows users to search for medications by name and view dosages and side effects information from the OpenFDA API.

## Features

- 🔍 Search medications by brand or generic name
- 📊 View dosage and administration information
- ⚠️ Display side effects and adverse reactions
- 🎨 Modern, responsive UI built with Tailwind CSS
- 🔒 Type-safe implementation with TypeScript
- ⚡ Fast and efficient API integration

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenFDA API** - Medication data source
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

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Usage

1. Enter a medication name in the search box (e.g., "Aspirin", "Ibuprofen", "Lisinopril")
2. Click "Search" or press Enter
3. View the medication information including:
   - Dosage and administration instructions
   - Side effects and adverse reactions
   - Warnings and precautions (if available)

## API Information

This application uses the [OpenFDA Drug Label API](https://open.fda.gov/apis/drug/label/), which provides public access to FDA drug labeling data.

### Rate Limits

The OpenFDA API has rate limits. If you encounter rate limit errors:
- Wait a few moments before trying again
- Consider obtaining an API key for higher rate limits (optional)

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
