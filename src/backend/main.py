# main.py
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from typing import List
import io
from PyPDF2 import PdfReader  # pip install PyPDF2

from backend.classifier import classify_document
from backend.extractor import extract_data
from backend.validator import validate_documents
from backend.summarizer import generate_summary

static_dir = Path(__file__).resolve().parent.parent / "frontend"
app = FastAPI()
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


@app.get("/", response_class=HTMLResponse)
async def homepage():
    return static_dir.joinpath("index.html").read_text(encoding="utf-8")


async def read_file(file: UploadFile) -> str:
    """Read text from uploaded file, supports PDF and plain text."""
    content = await file.read()
    if file.filename.lower().endswith(".pdf"):
        reader = PdfReader(io.BytesIO(content))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text
    else:
        # Assume plain text file
        return content.decode("utf-8", errors="ignore")


@app.post("/process/")
async def process_documents(files: List[UploadFile] = File(...)):
    results = []

    for file in files:
        text = await read_file(file)

        doc_type = classify_document(text)
        extracted = extract_data(text, doc_type)

        results.append({
            "filename": file.filename,
            "type": doc_type,
            "data": extracted
        })

    # Collect data for validation
    validation = validate_documents([r["data"] for r in results])

    # Generate AI summary
    summary = generate_summary(results, validation)

    return {
        "documents": results,
        "validation": validation,
        "summary": summary
    }

# To summarize this entirely in one sentence, the `main.py` file defines a FastAPI application that provides an endpoint for processing uploaded documents,
# where it reads the content of each file, classifies the document type, extracts structured data
# based on the classification, validates the extracted data for inconsistencies, and generates a summary of the results using a language model,
# ultimately returning a comprehensive response containing the processed document information, validation results, and summary.