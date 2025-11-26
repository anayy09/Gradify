# Gradify - CS Graduate Time Management & Research Assistant

## Project Overview
Gradify is a comprehensive, AI-powered fullstack application designed specifically for Computer Science graduate students to manage their academic journey effectively.

## Architecture
- **Backend**: Go with Gin framework, PostgreSQL database, JWT authentication
- **Frontend**: React with TypeScript, Chakra UI, Zustand state management
- **AI Service**: Python FastAPI microservice with LiteLLM integration (planned)

## Development Setup

### Prerequisites
- Go 1.21+
- Node.js 18+
- PostgreSQL 15+
- Git

### Backend Setup
```bash
cd gradify-backend
go mod tidy
go run cmd/server/main.go
```

### Frontend Setup
```bash
cd gradify-frontend
npm install
npm run dev
```

### Database Setup
1. Create PostgreSQL database named `gradify`
2. Update `.env` file with your database credentials
3. The application will auto-migrate tables on startup

## Environment Variables
Copy `.env` file to both backend and frontend directories and update:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=gradify
JWT_SECRET=your_jwt_secret
API_KEY=your_ai_api_key
BASE_URL=https://api.ai.it.ufl.edu
```

## Features Implemented (Phase 1)
- ✅ User authentication (register/login)
- ✅ JWT-based authorization
- ✅ Basic dashboard layout
- ✅ Database models for all entities
- ✅ Responsive UI with Chakra UI
- ✅ TypeScript type definitions

## API Endpoints
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/profile` - Get user profile (protected)
- `GET /health` - Health check

## Technology Stack
### Backend
- **Framework**: Gin v1.10.1
- **ORM**: GORM v1.30.0
- **Database**: PostgreSQL with pgvector extension
- **Authentication**: JWT with golang-jwt/jwt/v5
- **CORS**: gin-contrib/cors v1.7.6

### Frontend
- **Framework**: React 19+ with TypeScript
- **UI Library**: Chakra UI v2.8.2
- **State Management**: Zustand v5.0.6
- **HTTP Client**: Axios v1.10.0
- **Forms**: React Hook Form v7.60.0
- **Router**: React Router v7.6.3
- **Build Tool**: Vite 7.0+

## Project Structure
```
gradify/
├── gradify-backend/          # Go backend API
│   ├── cmd/server/          # Application entry point
│   ├── configs/            # Configuration management
│   ├── internal/           # Internal packages
│   │   ├── database/       # Database connection & migration
│   │   ├── handlers/       # HTTP request handlers
│   │   ├── middleware/     # HTTP middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # Route definitions
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utility functions
│   └── migrations/         # Database migrations
└── gradify-frontend/         # React frontend
    ├── src/
    │   ├── components/     # React components
    │   ├── hooks/          # Custom hooks
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   ├── store/          # State management
    │   ├── types/          # TypeScript types
    │   ├── utils/          # Utility functions
    │   └── theme/          # Chakra UI theme
    └── public/             # Static assets
```

## Development Status
- ✅ Phase 1: Foundation & Core Setup (Completed)
- 🚧 Phase 2: Research Management System (Next)
- ⏳ Phase 3: AI Integration and Intelligence
- ⏳ Phase 4: Advanced Features and Optimization
- ⏳ Phase 5: Security, Testing, and Deployment

## Next Steps
1. Start backend server and test authentication endpoints
2. Test frontend login/register functionality
3. Implement course management features
4. Add assignment tracking capabilities
5. Build project portfolio management
6. Integrate AI-powered research suggestions

## Contributing
This is a structured development project following the detailed specifications in `INSTRUCTIONS.md`.

## License
MIT License
