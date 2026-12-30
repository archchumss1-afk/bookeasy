# BookEasy

BookEasy is a full-stack appointment booking platform designed to help customers discover service providers and book appointments online. The platform is intended for businesses such as salons, clinics and other appointment-based service providers.

## Project Status

🚧 Currently under active development.

The initial backend foundation and user authentication system have been implemented.

## Project Objectives

- Simplify online appointment booking.
- Help service providers manage their services and availability.
- Provide secure user authentication and role-based access.
- Build a scalable and maintainable full-stack application.

## Technology Stack

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Zod
- dotenv
- Helmet
- CORS
- Morgan

### Frontend — Planned

- React.js
- Vite

### Development Tools

- Visual Studio Code
- Git and GitHub
- REST Client
- npm

## Implemented Features

- Express REST API foundation.
- MongoDB Atlas database integration.
- Customer and provider registration.
- Secure password hashing using bcryptjs.
- User login and JWT authentication.
- Protected user profile endpoint.
- Request validation.
- Environment-based configuration.
- HTTP security middleware.
- Request logging.
- API health check.

## User Roles

| Role     | Intended responsibility                             |
| -------- | --------------------------------------------------- |
| Customer | Discover services and book appointments             |
| Provider | Manage business profiles, services and availability |

## Getting Started

### Prerequisites

- Node.js 24 recommended
- npm
- MongoDB Atlas account
- Git

### Installation

Navigate to the backend directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a template.

### Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration.

Never commit the actual `.env` file or sensitive credentials to version control.

### Running the Application

Start the development server:

```bash
npm run dev
```

Start the server without watch mode:

```bash
npm start
```

Default backend address:

```text
http://localhost:5000
```

## Authentication API

| Method | Operation                  | Authentication required |
| ------ | -------------------------- | ----------------------- |
| GET    | Health check               | No                      |
| POST   | User registration          | No                      |
| POST   | User login                 | No                      |
| GET    | Current authenticated user | Yes                     |

Protected endpoints require a valid JWT in the Authorization header.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Security

- Passwords are hashed using bcryptjs.
- Authentication is handled using signed JWTs.
- Sensitive configuration is managed through environment variables.
- Request validation is handled using Zod.
- Helmet provides HTTP security headers.
- CORS controls permitted browser origins.

## Development Roadmap

### Phase 1 — Backend Foundation

- [x] Project initialization
- [x] Express server setup
- [x] MongoDB integration
- [x] User registration
- [x] User login
- [x] JWT authentication
- [x] Protected user endpoint
- [x] Initial Git commit
- [x] Negative API testing

### Phase 2 — Business and Service Management

- [x] Business profiles
- [x] Service creation and management
- [x] Provider availability
- [x] Role-based authorization

### Phase 3 — Appointment Management

- [x] Appointment booking
- [x] Appointment cancellation
- [ ] Appointment rescheduling
- [x] Booking conflict prevention
- [x] Appointment history

### Phase 4 — Frontend Development

- [x] React application setup
- [x] Registration and login pages
- [x] Business listing, search and filtering
- [x] Session persistence
- [x] Role-based protected routes
- [x] Business detail page
- [x] Customer booking interface
- [x] Interactive calendar and slot selection
- [x] Appointment confirmation
- [x] Customer booking history
- [x] Appointment cancellation interface
- [ ] Provider dashboard
- [ ] Appointment rescheduling interface
- [ ] Responsive design verification

### Phase 5 — Testing and Deployment

- [ ] Automated API testing
- [ ] Integration testing
- [ ] Security review
- [ ] Backend deployment
- [ ] Frontend deployment
- [ ] Production configuration

## Author

Sureshkumar Archchuthan

## License

MIT — as declared in the backend package configuration.
