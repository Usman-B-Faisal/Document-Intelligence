from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def call_llm(prompt: str) -> str:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_completion_tokens=1000
    )

    return response.choices[0].message.content.strip()

# To summarize this entirely in one sentence, the `llm_client.py` file defines a function `call_llm` that takes a text prompt as input 
# and uses the Groq API to generate a response from a specified language model, returning the generated content as a string.   