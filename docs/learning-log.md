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

- Implemented the appointment booking model.
- Developed automatic appointment slot generation.
- Added timezone-aware availability calculations.
- Implemented appointment creation and cancellation.
- Implemented customer booking history.
- Added database-level double-booking prevention.
- Implemented automated unit tests and concurrency testing.

### Learned

- How service duration affects appointment availability.
- How overlapping time intervals are detected.
- How MongoDB unique multikey indexes prevent conflicting bookings.
- The difference between unit testing and integration testing.
- How race conditions occur during concurrent requests.
- How Promise.all() executes asynchronous operations concurrently.
- How appointment cancellation restores available slots.
- How HTTP 409 Conflict represents resource conflicts.

### Key Concepts

**How does slot generation work?**

The backend calculates possible appointment start times from
business working hours, service duration and existing bookings.
It excludes overlapping appointments, lunch breaks and past times.

**How does double-booking prevention work?**

The application checks availability before creating a booking.
A unique MongoDB multikey index prevents confirmed appointments
from occupying the same minute at the same business on the same date.

**What is a race condition?**

A race condition occurs when the outcome of an operation depends
on the timing of concurrent operations. Multiple customers may
attempt to reserve the same appointment simultaneously.

**Why are service details stored in the booking document?**

Service name, duration and price are stored as snapshots to
preserve historical appointment information when a provider
changes service details.

### Testing Results

- [x] Slot generation unit tests (10/10 passed)
- [x] Available slot retrieval
- [x] Appointment creation
- [x] Duplicate booking rejection
- [x] Overlapping slot removal
- [x] Customer booking history
- [x] Appointment cancellation
- [x] Repeated cancellation rejection
- [x] Slot restoration
- [x] Concurrent booking test

### Concurrency Test Results

Five simultaneous booking requests were submitted for the
same appointment slot using the same customer account.

- Successful bookings: 1
- Rejected conflicts: 4
- Unexpected errors: 0
- Result: PASS

### Challenges and Solutions

- Resolved REST Client JSON formatting errors.
- Troubleshot MongoDB authentication and DNS resolution errors.
- Improved concurrency test assertions to reject unexpected
  HTTP status codes.
- Learned how to identify confirmed and cancelled bookings
  using query parameters.

### To Revisit

- Appointment rescheduling.
- Concurrent bookings with different overlapping start times.
- Atomic weekly availability updates.
- Automated API integration testing.
- Multi-staff appointment scheduling.


---

## Day 4 — React Frontend and Authentication

### Built

- Initialized React using Vite and Tailwind CSS.
- Integrated the frontend with the Express backend using Axios.
- Implemented customer and provider registration.
- Implemented login and logout functionality.
- Created authentication state management using React Context.
- Implemented role-based protected routes.
- Developed business listings with search, filters and pagination.
- Implemented session persistence using localStorage.
- Added reusable UI components and automated component tests.

### Learned

- React components, props and state management.
- React Router and client-side navigation.
- Authentication using React Context.
- Axios request and response interceptors.
- JWT storage and session restoration.
- Debouncing search inputs.
- URL query parameters and filtering.
- The difference between frontend and backend authorization.
- Component testing using Vitest and React Testing Library.

### Key Concepts

**Why does AuthContext start in a loading state when a token exists?**

The frontend must verify the saved token through the backend
before deciding whether the user is authenticated. This avoids
premature redirects during page refresh.

**Why are search filters stored in the URL?**

URL parameters allow users to refresh, bookmark and share
filtered search results without losing the selected filters.

**Why does the Axios interceptor skip logout for login failures?**

A failed login may indicate incorrect credentials. It should
display an appropriate error instead of triggering the global
session expiration handler.

**What is the downside of storing JWTs in localStorage?**

JavaScript running on the page can access stored tokens,
making them vulnerable to cross-site scripting attacks.
Secure HttpOnly cookies are an alternative with appropriate
CSRF protections.

**Why does GuestOnly handle redirects after login?**

It centralizes navigation decisions based on authentication
state and allows users to return to their originally requested
protected page.

### Testing Results

- [x] Frontend component tests (10/10 passed)
- [x] Production build
- [x] Backend API integration
- [x] Business listing
- [x] Search and filtering
- [x] Customer registration
- [x] Provider registration
- [x] Session persistence
- [x] Provider route protection
- [ ] Reconfirm customer protected-route redirects
- [ ] Mobile responsiveness testing

### Challenges and Observations

- Understood the difference between static demonstration
  components and live database-driven content.
- Learned how frontend authentication interacts with JWT APIs.
- Identified a mismatch between the search label and backend
  search functionality.
- Identified opportunities to improve session restoration
  during temporary network failures.

### To Revisit

- Business detail interface.
- Interactive appointment slot picker.
- Customer booking history interface.
- Provider dashboard.
- Secure token storage improvements.
- Mobile responsiveness and accessibility.

---

## Day 5 — Customer Booking Interface

### Built

- Implemented the business detail page.
- Integrated the frontend with the booking backend APIs.
- Developed reusable service, date and time slot selection components.
- Implemented an interactive three-week appointment calendar.
- Added appointment confirmation and conflict handling.
- Implemented the My Bookings page.
- Added appointment cancellation with a confirmation prompt.
- Displayed upcoming, past and cancelled appointments.
- Added timezone-aware date and time formatting.
- Added automated frontend tests for booking functionality.

### Learned

- How React components communicate through props.
- How component state manages selected services, dates and time slots.
- How useEffect retrieves available slots when selections change.
- How Axios communicates with booking API endpoints.
- How conditional rendering controls booking interface states.
- How AbortController cancels outdated API requests.
- How frontend and backend validation work together.
- How HTTP 409 conflicts can trigger availability updates.

### Key Concepts

**Why are available slots retrieved from the backend?**

The backend has access to current appointments, working hours
and service durations. It calculates availability and enforces
booking rules consistently.

**Why does changing the service reset the selected time?**

Different services may have different durations. A previously
selected time may no longer be valid for another service.

**Why is appointment availability checked again during booking?**

Another customer may book the selected appointment after the
available slots were retrieved. The backend must revalidate
availability before confirming the appointment.

**Why is cancellation confirmation necessary?**

It helps prevent accidental cancellations and improves the
customer experience.

**Why does the frontend use timezone-aware date handling?**

Business working hours and appointment times must remain
consistent regardless of the customer's device timezone.

### Testing Results

- [x] Production build
- [x] Business detail retrieval
- [x] Service selection
- [x] Calendar date selection
- [x] Available slot retrieval
- [x] Appointment confirmation
- [x] Booking history retrieval
- [x] Booking persistence after browser refresh
- [x] Overlapping slot removal
- [ ] Confirm appointment cancellation through the frontend
- [ ] Confirm slot restoration after cancellation

### Challenges and Solutions

- Troubleshot intermittent MongoDB Atlas DNS resolution errors.
- Tested DNS resolution using nslookup and Node.js DNS utilities.
- Used an alternative DNS resolver to establish database connectivity.
- Investigated missing Tailwind CSS styles after integrating new files.
- Restored visible styling by restarting Vite and refreshing
  the browser.

### To Revisit

- React props, state and hooks in greater depth.
- Appointment rescheduling.
- Provider dashboard and appointment management.
- Mobile responsiveness and accessibility.
- Frontend conflict handling with multiple customer sessions.