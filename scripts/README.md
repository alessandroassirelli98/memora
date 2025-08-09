# ThinkInk Backend

This directory contains the FastAPI backend for the ThinkInk application with support for both mock data and database storage.

## Structure

```
scripts/
├── interfaces.py              # Normalized interfaces and Pydantic models
├── mock_repository.py         # Mock data repository implementation
├── database_repository.py     # Database repository implementation
├── fastapi_backend.py         # Main FastAPI application
├── test_repository.py         # Test script for repositories
└── README.md                 # This file
```

## Features

- **Normalized Interface**: All data access is abstracted through a common `DataRepository` interface
- **Flexible Data Source**: Switch between mock data and database using command-line flags
- **Type Safety**: Full type hints and Pydantic models for API validation
- **Authentication**: JWT-based authentication using Supabase
- **CORS Support**: Configured for Next.js frontend

## Usage

### Running with Mock Data

```bash
# Run with mock data (default)
python fastapi_backend.py --use-mock

# Or explicitly
python fastapi_backend.py --use-mock --host 0.0.0.0 --port 8000
```

### Running with Database

```bash
# Run with database (requires Supabase configuration)
python fastapi_backend.py

# Or explicitly
python fastapi_backend.py --host 0.0.0.0 --port 8000
```

### Command Line Options

- `--use-mock`: Use mock data instead of database
- `--host`: Host to bind to (default: 0.0.0.0)
- `--port`: Port to bind to (default: 8000)

## API Endpoints

### Books

- `GET /books` - Get all books for authenticated user
- `POST /books` - Create a new book
- `GET /book/details?book_id={id}` - Get book details

### Highlights

- `GET /book/highlights?book_id={id}` - Get highlights for a book
- `POST /book/highlights?book_id={id}` - Create a new highlight

### Insights

- `GET /book/insights?book_id={id}` - Get AI insights for a book
- `POST /books/insights?book_id={id}` - Create a new AI insight

## Data Models

### Book

```python
class Book(BaseModel):
    id: str
    title: str
    author: str
    status: str  # "reading", "completed", "want-to-read"
    rating: Optional[int] = None
    notes: Optional[str] = None
    date_added: datetime
    date_completed: Optional[datetime] = None
    user_id: str
```

### Highlight

```python
class Highlight(BaseModel):
    id: str
    book_id: str
    text: str
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    date_created: datetime
    color: str  # "yellow", "blue", "green", "red", "purple", "pink", "orange"
    user_id: str
    parent_id: Optional[str] = None
    child_ids: List[str] = []
    type: str  # "general", "fact", "reflection", "data"
```

### AIInsight

```python
class AIInsight(BaseModel):
    id: str
    book_id: str
    title: str
    content: str
    date_generated: datetime
    user_id: str
```

## Repository Pattern

The backend uses a repository pattern to abstract data access:

```python
from interfaces import DataRepository
from mock_repository import MockDataRepository
from database_repository import DatabaseRepository

# Use mock data
repo: DataRepository = MockDataRepository()

# Use database
repo: DataRepository = DatabaseRepository()
```

### Repository Interface

```python
class DataRepository(ABC):
    @abstractmethod
    def get_all_books(self, user_id: str) -> List[Dict[str, Any]]:
        pass
    
    @abstractmethod
    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        pass
    
    @abstractmethod
    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        pass
    
    # ... other methods
```

## Testing

Run the test script to verify repository implementations:

```bash
python test_repository.py
```

## Environment Variables

For database mode, you need to set these environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_JWT_SECRET=your_jwt_secret
```

## Development

### Adding New Endpoints

1. Add the endpoint to `fastapi_backend.py`
2. Use the repository pattern: `repo = get_repository()`
3. Add corresponding methods to the `DataRepository` interface
4. Implement in both `MockDataRepository` and `DatabaseRepository`

### Adding New Models

1. Add Pydantic model to `interfaces.py`
2. Update repository methods to handle the new model
3. Add corresponding database table if using database mode

## Notes

- All dates are handled as `datetime` objects for Pydantic compatibility
- Mock data is converted from ISO strings to datetime objects automatically
- Database data is converted from ISO strings to datetime objects automatically
- The repository pattern allows easy switching between data sources
- Authentication is handled via JWT tokens from Supabase 