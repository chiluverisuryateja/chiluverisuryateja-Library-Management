# Library Management REST API

Converted from the original Python CLI Library Management app into a **Django + Django REST Framework (DRF)** REST API connected to **Supabase PostgreSQL**.

- Uses **only class-based views (`APIView`) and DRF `generics`** (no `ModelViewSet`, no routers)
- Uses **DRF TokenAuthentication** (built into DRF)
- Ready for **Render** deployment (`gunicorn` + `whitenoise` + `build.sh`) — **no Docker** required

---

## Project Structure

```text
chiluverisuryateja-Library-Management-main/
├── library_project/
│   ├── settings.py      # Django, DRF, WhiteNoise & Supabase PostgreSQL config
│   ├── urls.py          # Root URLs (/, /admin/, /api/)
│   ├── wsgi.py
│   └── asgi.py
├── library/
│   ├── models.py        # User, Book, BorrowRecord
│   ├── serializers.py   # Validation and JSON formatting
│   ├── permissions.py   # IsAdminRole, IsAdminRoleOrReadOnly
│   ├── views.py         # Class-based APIView & DRF generics only
│   ├── urls.py          # Explicit path() routes
│   ├── admin.py         # Django Admin registrations
│   └── tests.py         # API unit tests
├── frontend/            # React + Vite frontend integrated with backend APIs
│   ├── src/
│   │   ├── api/         # Fetch client & endpoint wrappers
│   │   ├── components/  # Reusable UI components (Layout, BookCard, Modals, etc.)
│   │   ├── context/     # AuthContext & ToastContext
│   │   ├── pages/       # Auth, Catalog, Book Detail, Borrows, Admin views
│   │   └── utils/       # Formatters & helpers
│   ├── vite.config.js   # Dev proxy (/api -> http://127.0.0.1:8000)
│   └── package.json
├── build.sh             # Render build script (install, collectstatic, migrate)
├── .env.example         # Environment variable template
├── .gitignore
├── manage.py
└── requirements.txt
```

---

## API Endpoints

| Method | Endpoint | View Class | Base Type | Access |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | `APIRootView` | `APIView` | Public |
| `POST` | `/api/auth/register/` | `RegisterView` | `generics.CreateAPIView` | Public |
| `POST` | `/api/auth/login/` | `LoginView` | `APIView` | Public |
| `POST` | `/api/auth/logout/` | `LogoutView` | `APIView` | Authenticated |
| `GET` | `/api/auth/me/` | `CurrentUserView` | `generics.RetrieveAPIView` | Authenticated |
| `GET` | `/api/books/?search=` | `BookListCreateView` | `generics.ListCreateAPIView` | Authenticated |
| `POST` | `/api/books/` | `BookListCreateView` | `generics.ListCreateAPIView` | Admin |
| `GET` | `/api/books/<id>/` | `BookDetailView` | `generics.RetrieveUpdateDestroyAPIView` | Authenticated |
| `PUT/PATCH/DELETE` | `/api/books/<id>/` | `BookDetailView` | `generics.RetrieveUpdateDestroyAPIView` | Admin |
| `POST` | `/api/books/<id>/borrow/` | `BorrowBookView` | `APIView` | Authenticated |
| `POST` | `/api/books/<id>/return/` | `ReturnBookView` | `APIView` | Authenticated |
| `GET` | `/api/borrows/my/` | `MyBorrowListView` | `generics.ListAPIView` | Authenticated |
| `GET` | `/api/admin/users/` | `AdminUserListView` | `generics.ListAPIView` | Admin |
| `GET` | `/api/admin/borrows/` | `AdminBorrowListView` | `generics.ListAPIView` | Admin |

### Authentication Header

After calling `POST /api/auth/login/`, pass the returned token on protected requests:

```http
Authorization: Token <your-token>
```

---

## Setup & Run Locally (Windows PowerShell)

```powershell
# 1. Activate virtual environment
.venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment variables
cp .env.example .env
# Edit .env and set DJANGO_SECRET_KEY and your Supabase DATABASE_URL

# 4. Run migrations against Supabase PostgreSQL
python manage.py makemigrations library
python manage.py migrate

# 5. Create an admin account
python manage.py createsuperuser

# 6. Start the backend server
python manage.py runserver

# 7. Start the React frontend (in a second terminal; requires Node.js 18+)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and connects to the live Render backend (`https://chiluverisuryateja-library-management.onrender.com`) by default via `VITE_API_BASE_URL`.

---

## Deploy on Render

1. Push this repo to GitHub (never commit `.env`).
2. Create a new **Web Service** on Render connected to this repository.
3. Configure:
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt && python manage.py collectstatic --no-input && python manage.py migrate`
   - **Start Command:** `gunicorn library_project.wsgi:application --bind 0.0.0.0:$PORT`
4. Add Environment Variables:
   - `DJANGO_SECRET_KEY` (strong random value)
   - `DJANGO_DEBUG` = `False`
   - `DATABASE_URL` = your Supabase PostgreSQL Transaction Pooler URL
   - `PYTHON_VERSION` = `3.12.8` (optional)
5. Click **Create Web Service**.

> **Security:** Never commit `.env` (it contains your Supabase database password). It is already ignored in `.gitignore`.
