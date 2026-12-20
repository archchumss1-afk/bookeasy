# Learning Log

A daily record of my BookEasy development journey, technical
concepts learned, challenges faced and solutions discovered.

## Day 1 — Backend Foundation and Authentication

### Built

- Initialized the Node.js and Express.js backend.
- Connected the application to MongoDB Atlas using Mongoose.
- Created the User model for customers, providers and admins.
- Implemented registration, login and JWT authentication.
- Implemented password hashing using bcryptjs.
- Added request validation using Zod.
- Created a protected user profile endpoint.
- Initialized the Git repository and pushed the project to GitHub.

### Learned

- The purpose of package.json, package-lock.json and node_modules.
- How environment variables and dotenv work.
- The difference between authentication and authorization.
- How Express routes, controllers and middleware work together.
- How Mongoose schemas and models interact with MongoDB.
- How to test REST APIs using the VS Code REST Client extension.

### Key Concepts

**Why is passwordHash set to select: false?**

It prevents password hashes from being included in database
query results by default, reducing accidental exposure.

**Why do login failures return the same error message?**

To reduce user enumeration by avoiding disclosure of whether
an email address is registered.

**Why can't users register as administrators?**

To prevent unauthorized privilege escalation. Administrator
privileges must be assigned through a trusted process.

**What is the difference between protect and authorize?**

- protect verifies the user's identity using JWT authentication.
- authorize checks whether the authenticated user has the
  required role.

### Challenges and Solutions

- Encountered a MongoDB EBADNAME error because the connection
  string contained placeholder values.
- Learned that .env and .env.example are separate files.
- Corrected a JavaScript syntax error when generating a JWT secret.
- Learned how REST Client automatically extracts JWT tokens
  from previous responses.

### To Revisit

- Complete negative authentication testing.
- Study JWT expiration and refresh token strategies.
- Understand centralized error handling in greater detail.

---

## Day 2 — Business, Services and Availability Management

### Built

- Implemented business profile CRUD operations.
- Implemented service creation, retrieval, updating and deletion.
- Added weekly working hours and support for lunch breaks.
- Implemented business search, filtering and pagination.
- Added provider ownership checks.
- Implemented soft deletion for businesses and services.
- Created a feature branch and merged changes through a
  GitHub Pull Request.

### Learned

- How MongoDB documents are related using ObjectId references.
- How authenticated users are associated with businesses.
- The difference between role-based and resource-level authorization.
- How query parameters support searching and pagination.
- How middleware validates request bodies and URL parameters.
- How Git feature branches and Pull Requests support collaboration.
- How to organize changes into meaningful Git commits.

### Key Concepts

**Why is loadOwnedBusiness necessary when the provider role
is already checked?**

Two users can have the same provider role but own different
businesses. Ownership verification prevents one provider from
modifying another provider's business. Administrators have an
explicit exception in the current implementation.

**Why are businesses and services soft-deleted?**

Soft deletion sets isActive to false while preserving the
database record. This allows historical bookings to retain
their references.

**Why is owner taken from req.user instead of the request body?**

The authenticated user's identity is verified by the backend.
Accepting an owner ID from the request body could allow users
to assign ownership to another account.

**Why must /mine be defined before /:id?**

Express matches routes in their defined order. If /:id is
defined first, Express may interpret "mine" as a business ID,
causing validation to fail.

**Why is escapeRegex used before creating a regular expression?**

It escapes special regular expression characters so user input
is treated as literal search text.

### Manual API Testing

- [x] Provider login
- [x] Business creation
- [x] Service creation
- [x] Service price update
- [x] Weekly availability configuration
- [x] Business search and filtering
- [x] Business detail retrieval
- [x] Provider business retrieval
- [x] Service soft deletion
- [x] Customer access restriction
- [x] Cross-provider ownership restriction

Testing tool: VS Code REST Client.

### Challenges and Solutions

- Encountered a MongoDB ENOTFOUND error due to unavailable
  internet connectivity.
- Resolved a JSON parsing error by moving REST Client variable
  declarations to the beginning of the HTTP file.
- Learned the difference between 401 Unauthorized and
  403 Forbidden.
- Learned how to restore temporary file changes using git restore.
- Practised JWT secret rotation to invalidate previously
  issued tokens.

### To Revisit

- Atomic updates for weekly availability.
- Timezone handling for appointments.
- Automated API and integration testing.
- Concurrency-safe double-booking prevention.

---

## Day 3 — Appointment Booking Engine

### Built

- Pending

### Learned

- Pending

### Challenges and Solutions

- Pending