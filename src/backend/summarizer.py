from .llm_client import call_llm


def generate_summary(docs, validation):
    prompt = f"""
Summarize the following documents in 3-5 lines.
Mention inconsistencies if any.

Documents:
{docs}

Validation:
{validation}
"""

    return call_llm(prompt)

# To summarize this entirely in one sentence, the `summarizer.py` file contains a function `generate_summary` 
# that takes in a list of processed documents and their validation results, 
# then uses a language model to generate a concise summary of the documents, highlighting any inconsistencies found during validation. 
# The function returns the generated summary as a string.