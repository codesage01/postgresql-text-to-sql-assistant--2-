# SQLWise AI - Python + FastAPI + Pydantic Backend

This directory contains the complete Python backend implementation using **FastAPI**, **Pydantic v2**, and the official Google Gen AI Python SDK (`google-genai`).

## 🌟 Why Pydantic with Gemini API?

1. **Native Schema Enforcement**: Pydantic models (`SqlGenerationResponse`, `TableSchema`, `ClarificationQuestion`) can be passed directly as `response_schema` to `genai.Client().models.generate_content()`.
2. **Type Safety & Data Validation**: FastAPI validates request bodies against Pydantic models automatically and returns formatted OpenAPI/Swagger docs at `/docs`.
3. **Seamless Parsing**: You can parse Gemini JSON responses directly with `SqlGenerationResponse.model_validate_json(response.text)`.

## 🚀 How to Run

### 1. Install Dependencies
```bash
cd backend_python
pip install -r requirements.txt
```

### 2. Set Environment Variables
```bash
export GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Run the FastAPI Server
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API documentation will be available at `http://localhost:8000/docs`.

## 📌 Pydantic Code Highlights (`main.py`)

```python
from pydantic import BaseModel, Field
from google import genai

class SqlGenerationResponse(BaseModel):
    isAmbiguous: bool = Field(..., description="True if prompt requires clarification")
    clarificationQuestions: Optional[List[ClarificationQuestion]] = None
    sql: Optional[str] = None
    explanation: Optional[str] = None
    assumptions: Optional[List[str]] = None
    suggestedFollowUps: Optional[List[str]] = None

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

response = client.models.generate_content(
    model="gemini-3.6-flash",
    contents="USER REQUEST: Find top 5 customers by revenue",
    config={
        "response_mime_type": "application/json",
        "response_schema": SqlGenerationResponse,  # Passes Pydantic model directly!
    }
)

result = SqlGenerationResponse.model_validate_json(response.text)
```
