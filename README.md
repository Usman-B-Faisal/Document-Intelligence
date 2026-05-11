# Document Intelligence MVP

A lightweight document intelligence system that processes multiple documents, extracts structured data, detects inconsistencies, and generates AI summaries.

## Features

- **Multi-document processing**: Handle 1-3 documents simultaneously (PDF and text files)
- **Automatic classification**: Identify invoices, receipts, contracts, or unknown types
- **Structured data extraction**: Extract company names, dates, totals, currencies, parties, obligations
- **Confidence scoring**: Each extracted field includes a confidence score (0.0-1.0)
- **Cross-document validation**: Detect inconsistencies like amount mismatches, company mismatches, date mismatches
- **AI summary generation**: Generate 3-5 line summaries highlighting key findings
- **Modern web interface**: Drag-and-drop file upload with real-time results

## Tech Stack

- **Backend**: FastAPI (Python) with python-multipart for file uploads
- **AI**: Groq LLM
- **Frontend**: HTML5, CSS3, JavaScript
- **Document Processing**: PyPDF2 for PDF parsing

## Setup Instructions

### Prerequisites

- Python 3.8+
- A Groq API key (get one at [groq.com](https://groq.com))

### Installation

1. **Clone or download the project**:
   ```bash
   cd path/to/project/src
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
   
   Or install individually:
   ```bash
   pip install fastapi uvicorn python-dotenv python-multipart groq PyPDF2
   ```

4. **Set up environment variables**:
   - Create a `.env` file in the `src` directory
   - Add your Groq API key:
     ```
     GROQ_API_KEY=your_api_key_here
     ```

### Running the Application

1. **Start the server**:
   ```bash
   uvicorn backend.main:app --reload
   ```

2. **Open your browser** and go to:
   ```
   http://127.0.0.1:8000/
   ```

3. **Upload documents**:
   - Drag and drop PDF or text files (up to 3)
   - Click "Process Documents"
   - View results: classification, extracted data, validation issues, and AI summary

### API Usage

The backend provides a REST API endpoint:

**POST /process/**
- Accepts multiple files via FormData
- Returns JSON with document analysis, validation, and summary

Example using curl:
```bash
curl -X POST "http://127.0.0.1:8000/process/" \
     -F "files=@invoice.pdf" \
     -F "files=@receipt.txt"
```

## Project Structure

```
src/
├── backend/
│   ├── main.py          # FastAPI app and endpoints
│   ├── classifier.py    # Document type classification
│   ├── extractor.py     # Structured data extraction
│   ├── validator.py     # Cross-document validation
│   ├── summarizer.py    # AI summary generation
│   ├── llm_client.py    # Groq API integration
│   └── schemas.py       # Data schemas (empty)
├── frontend/
│   ├── index.html       # Main UI
│   ├── styles.css       # Styling
│   └── script.js        # Frontend logic
├── requirements.txt     # Python dependencies
├── .env                 # Environment variables (create this)
└── README.md           # This file
```

## Development Notes

- The system uses Groq's Llama 3.3 model for AI tasks
- All extracted fields include confidence scores
- Validation detects inconsistencies across multiple documents
- Frontend is served statically by FastAPI
- Error handling includes LLM response parsing and fallback

## Troubleshooting

- **File upload errors**: Ensure `python-multipart` is installed for FastAPI file handling
- **"Invalid JSON from LLM"**: The system handles LLM formatting quirks automatically
- **Missing dependencies**: Ensure all packages from requirements.txt are installed
- **API key issues**: Verify your GROQ_API_KEY in .env file
- **Port conflicts**: Change the port with `uvicorn backend.main:app --port 8001`

## License

This project was built as a commissioned solution for a client project. It is now part of the developer's portfolio showcasing AI/LLM integration and fullstack development capabilities.