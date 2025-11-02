# Workflow Automation SaaS Platform

A professional, production-ready SaaS platform for workflow automation powered by n8n. This application provides a beautiful, modern interface for creating, managing, and monitoring automated workflows with enterprise-grade features.

## Features

### Core Features
- **Visual Workflow Builder**: Intuitive interface powered by n8n for creating complex automation workflows
- **User Authentication**: Secure JWT-based authentication with password hashing
- **14-Day Free Trial**: Automatic trial management with subscription tracking
- **Role-Based Access Control**: User roles (user, admin, premium) with permission management
- **Real-time Analytics**: Dashboard with workflow statistics and execution monitoring
- **Comprehensive Error Handling**: Advanced error detection, logging, and recovery
- **API Key Authentication**: Support for programmatic API access

### Technical Features
- **n8n Integration**: Full integration with n8n workflow automation engine
- **Database Support**: MongoDB and PostgreSQL support (configurable)
- **Redis Caching**: High-performance caching layer
- **Rate Limiting**: Protection against abuse with configurable limits
- **Security**: Helmet.js security headers, CORS, input validation
- **Docker Support**: Complete containerization with Docker Compose
- **Responsive UI**: Beautiful, mobile-friendly interface built with React and Tailwind CSS
- **Real-time Updates**: React Query for efficient data fetching and caching

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **PostgreSQL** with Sequelize ORM (optional)
- **Redis** for caching
- **n8n** workflow automation engine
- **JWT** for authentication
- **Winston** for logging

### Frontend
- **React 18** with Hooks
- **Vite** for blazing-fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Zustand** for state management
- **React Query** for data fetching
- **Recharts** for data visualization

## Quick Start

### Prerequisites
- Node.js 18+
- Docker and Docker Compose
- MongoDB (if not using Docker)
- Redis (if not using Docker)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd workflow-saas-platform
```

2. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration.

3. **Frontend environment**
```bash
cd frontend
cp .env.example .env
```

### Running with Docker (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- n8n: http://localhost:5678
- MongoDB: localhost:27017
- Redis: localhost:6379

### Running Locally (Development)

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..

# Run both backend and frontend
npm run dev
```

## Project Structure

```
workflow-saas-platform/
├── backend/             # Backend API
│   ├── config/         # Database configuration
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth, validation
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   └── utils/          # Utilities
├── frontend/           # React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       └── lib/
└── docker-compose.yml
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user

### Workflows
- `GET /api/v1/workflows` - List workflows
- `POST /api/v1/workflows` - Create workflow
- `GET /api/v1/workflows/:id` - Get workflow details
- `PUT /api/v1/workflows/:id` - Update workflow
- `DELETE /api/v1/workflows/:id` - Delete workflow
- `POST /api/v1/workflows/:id/activate` - Activate workflow
- `POST /api/v1/workflows/:id/execute` - Execute workflow

## Features in Detail

### User Management
- Secure JWT authentication
- Password hashing with bcrypt
- Role-based access control
- 14-day free trial tracking
- API key generation

### Workflow Management
- Create and manage workflows
- Integration with n8n
- Real-time execution tracking
- Execution history and logs
- Workflow statistics

### Security
- Helmet.js security headers
- CORS protection
- Rate limiting
- Input validation
- Error handling

## License

MIT License

---

Built with professional standards for production deployment.
