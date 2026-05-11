def validate_documents(docs: list) -> dict:
    issues = []

    totals = [d.get("total", {}).get("value") for d in docs if "total" in d]
    companies = [d.get("company_name", {}).get("value") for d in docs if "company_name" in d]
    dates = []
    contract_issues = []

    for index, doc in enumerate(docs):
        if "date" in doc and doc["date"].get("value"):
            dates.append(doc["date"]["value"])
        elif "effective_date" in doc and doc["effective_date"].get("value"):
            dates.append(doc["effective_date"]["value"])

        if "obligations" in doc:
            obligations = doc["obligations"].get("value")
            if not isinstance(obligations, list):
                contract_issues.append({
                    "type": "contract_obligations_invalid_format",
                    "document_index": index,
                    "details": f"Expected obligations list but got {type(obligations).__name__}"
                })
            elif len(obligations) == 0:
                contract_issues.append({
                    "type": "contract_obligations_missing",
                    "document_index": index,
                    "details": "Contract obligations list is empty"
                })
            else:
                invalid_items = [item for item in obligations if not isinstance(item, str) or not item.strip()]
                if invalid_items:
                    contract_issues.append({
                        "type": "contract_obligations_invalid_items",
                        "document_index": index,
                        "details": f"Found invalid obligation entries: {invalid_items}"
                    })

        if "parties" in doc and not doc["parties"].get("value"):
            contract_issues.append({
                "type": "contract_parties_missing",
                "document_index": index,
                "details": "Contract parties field is empty"
            })

        if "effective_date" in doc and not doc["effective_date"].get("value"):
            contract_issues.append({
                "type": "contract_effective_date_missing",
                "document_index": index,
                "details": "Contract effective date is missing"
            })

    if len(set(totals)) > 1:
        issues.append({
            "type": "amount_mismatch",
            "details": totals
        })

    if len(set(companies)) > 1:
        issues.append({
            "type": "company_mismatch",
            "details": companies
        })

    if len(set(dates)) > 1:
        issues.append({
            "type": "date_mismatch",
            "details": dates
        })

    issues.extend(contract_issues)
    return {"issues": issues}

# To summarize this entirely in one sentence, the `validator.py` file contains a function `validate_documents` 
# that takes a list of extracted document data and checks for inconsistencies in key fields such as "total", "company_name", and dates,
# while also validating contract-specific structure like parties, effective dates, and obligations formatting,
# returning a structured list of issues when mismatches or formatting problems are found across the documents.