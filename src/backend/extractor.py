import json
from .llm_client import call_llm


def _get_schema(doc_type: str) -> str:
    if doc_type in ["invoice", "receipt"]:
        return """
{
  "company_name": {"value": "", "confidence": 0},
  "date": {"value": "", "confidence": 0},
  "total": {"value": "", "confidence": 0},
  "currency": {"value": "", "confidence": 0}
}
"""
    if doc_type == "contract":
        return """
{
  "parties": {"value": "", "confidence": 0},
  "effective_date": {"value": "", "confidence": 0},
  "obligations": {"value": [], "confidence": 0}
}
"""
    return ""


def extract_data(text: str, doc_type: str) -> dict:
    schema = _get_schema(doc_type)
    if not schema:
        return {}

    prompt = f"""
Extract structured data from this {doc_type}.

STRICT DATA RULES:
1. Dates: Convert to YYYY-MM-DD format (e.g., "2024-10-12").
2. Company Names: Standardize to UPPERCASE.
3. Currency: Use 3-letter ISO codes (e.g., "USD").
4. Totals: Provide as a string representing a number (e.g., "750.00").
5. Confidence must be a float between 0.0 and 1.0.
6. For obligations in contracts, return a list of strings. Use 


Return ONLY valid JSON in this exact format with a "value" and a numeric "confidence" for each field:
{schema}

Document:
{text[:3000]}
"""

    response = call_llm(prompt)

    # Clean up LLM response: remove markdown code blocks
    response = response.strip()
    if response.startswith("```") and response.endswith("```"):
        response = response[3:-3].strip()
        if response.startswith("json"):
            response = response[4:].strip()

    try:
        return json.loads(response)
    except json.JSONDecodeError:
        return {"error": "Invalid JSON from LLM", "llm_response": response}

# To summarize this entirely in one sentence, 
# the `extractor.py` file contains a function `extract_data` that takes in the text of a document and its classified type,
# then uses a language model to extract structured data with confidence scores based on predefined schemas for invoices, receipts, and contracts.
