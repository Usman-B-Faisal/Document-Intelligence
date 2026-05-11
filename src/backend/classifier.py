from .llm_client import call_llm


def classify_document(text: str) -> str:
    prompt = f"""
Classify the following document into one of:
- invoice
- receipt
- contract
- unknown

Return ONLY one word.

Document:
{text[:2000]}
"""

    result = call_llm(prompt).strip().lower()

    if result not in ["invoice", "receipt", "contract"]:
        return "unknown"

    return result

# To summarize this entirely, the `classifier.py` file contains a function `classify_document` that takes in the text of a document 
# and uses a language model (via the `call_llm` function) to classify it into one of three categories: "invoice", "receipt", or "contract". 
# If the model returns a classification that doesn't match any of these categories, it defaults to "unknown". 
# The function is designed to handle large documents by only sending the first 2000 characters to the language model for classification.