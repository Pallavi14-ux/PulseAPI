# PulseAPI – API Health Monitoring System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js)
![Express.js](https://img.shields.io/badge/Express.js-REST_API-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![JWT](https://img.shields.io/badge/JWT-Authentication-orange)
![Code0](https://img.shields.io/badge/Code0-AI_Assisted_Development-blue)

PulseAPI is a full-stack API health monitoring application built using the MERN stack. It enables users to monitor API availability, measure response times, track historical health check results and analyze API performance through an interactive dashboard.

The application supports manual and automatic API health checks, secure user authentication, user-specific monitor management and performance analytics.

This project was created as part of the Frigga Cloud Labs Software Developer Intern technical assessment.

---

## Table of Contents

- Project Overview
- Features
- Application Screenshots
- Technology Stack
- System Architecture
- Project Structure
- Installation and Setup
- API Documentation
- Database Design
- Security Features
- Monitoring and Analytics
- Code0 AI-Assisted Development
- Testing
- Known Limitations
- Future Enhancements
- Developer

---

## 1. Project Overview

Modern applications depend on APIs for communication between services. API failures, slow response times and unexpected downtime can negatively affect application reliability and user experience.

PulseAPI provides a centralized platform for monitoring API health and identifying performance issues.

### Project Objectives

- Monitor API availability automatically.
- Detect unsuccessful HTTP responses and connection failures.
- Measure API response times.
- Maintain historical monitoring records.
- Visualize API reliability and performance.
- Provide secure, user-specific monitoring workspaces.

---

## 2. Features

### Authentication and Authorization

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected frontend and backend routes.
- User-specific data access.
- Logout functionality.

### API Monitor Management

- Create, view, update and delete API monitors.
- Configure API URLs and monitor names.
- Support GET and HEAD requests.
- Configure monitoring intervals.
- Pause and resume automatic monitoring.
- Search and filter loaded monitors.
- Paginated monitor listing.

### Health Monitoring

- Manual API health checks.
- Automatic monitoring using node-cron.
- HTTP status code tracking.
- Response time measurement.
- Request timeout handling.
- UP, DOWN and PENDING monitor states.
- Network error reporting.
- Monitoring history storage.

### Interactive Dashboard

- Total API monitors.
- Online and offline API counts.
- Active and paused monitor counts.
- Overall uptime percentage.
- Average response time.
- Total health checks.
- Response time visualization.
- Recent monitoring activity.
- Automatic dashboard refresh.

### Analytics

- Uptime trends.
- Response time trends.
- Successful and failed check distribution.
- Monitoring activity visualization.
- 24-hour, 7-day and 30-day trend filters.
- Monitor health status distribution.

### Health Check History

- Individual health check records.
- HTTP status codes.
- Response times.
- Check timestamps.
- Error details.
- Search and status filtering.
- Recent record limit selection.

### Security and Reliability

- Public HTTPS hostname allowlist.
- Request-time DNS and IP address validation.
- Redirect prevention.
- Request timeouts.
- User ownership validation.
- Endpoint-specific rate limiting.
- Centralized error handling.
- Automatic historical record expiration.

---

## 3. Application Screenshots

### Dashboard

The dashboard provides an overview of API availability, response times and monitoring activity.

![PulseAPI Dashboard](screenshots\code0-dashboard.png)

### API Monitors

Manage API endpoints, configure monitoring intervals and perform manual health checks.

![API Monitors](screenshots\code0-monitors.png)

### Monitor Details

View individual API monitoring statistics and historical health check results.

![Monitor Details](screenshots\code0-monitordetails.png)

### Analytics

Visualize API uptime, response time trends, check distribution and monitoring activity.

![Analytics](screenshots\code0-analytics.png)

### Health Check History

Inspect individual monitoring records, HTTP status codes, response times and error details.

![Health Check History](screenshots\code0-history.png)

---

## 4. Technology Stack

| Category              | Technologies         |
| Frontend              | React.js, Vite, JavaScript |
| Styling               | CSS3                 |
| Backend               | Node.js, Express.js  |
| Database              | MongoDB Atlas        |
| Database ODM          | Mongoose             |
| Authentication        | JSON Web Token (JWT) |
| Password Security     | bcryptjs             |
| HTTP Requests         | Axios                |
| Scheduling            | node-cron            |
| Data Visualization    | Recharts             |
| Routing               | React Router         |
| Icons                 | Lucide React         |
| IP Address Validation | ipaddr.js            |
| Rate Limiting         | express-rate-limit   |
| Development Tools     | VS Code, Git, GitHub |
| API Testing           | PowerShell           |
| AI Development Tool   | Code0                |

---

## 5. System Architecture

PulseAPI follows a client-server architecture with a separate frontend, backend and database.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B -->|REST API and JWT| C[Express Backend]
    C --> D[Authentication Middleware]
    D --> E[Monitor Management]
    D --> F[Analytics Controller]
    D --> G[Manual Health Check]
    H[Node Cron Scheduler] --> I[Shared Check Service]
    G --> I
    I --> J[URL and DNS Validation]
    J --> K[External API]
    K --> I
    I --> L[(MongoDB Atlas)]
    E --> L
    F --> L
    L --> F
    F --> B
```

### Application Workflow

1. The user registers or logs into the application.
2. The backend validates credentials and generates a JWT.
3. The authenticated user creates API monitors.
4. The backend validates the supplied API URL.
5. Health checks are triggered manually or automatically.
6. The monitoring engine sends a request to the approved API endpoint.
7. HTTP status, response time and error details are recorded.
8. Monitoring results are stored in MongoDB.
9. Analytics endpoints aggregate monitoring records.
10. The frontend displays monitoring statistics, charts and historical records.

---

## 6. Project Structure

```text
PulseAPI/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── monitorController.js
│   │   └── analyticsController.js
│   ├── jobs/
│   │   └── monitorScheduler.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── checkRateLimiter.js
│   │   └── analyticsRateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Monitor.js
│   │   └── CheckLog.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── monitorRoutes.js
│   │   └── analyticsRoutes.js
│   ├── services/
│   │   ├── monitorService.js
│   │   └── checkService.js
│   ├── utils/
│   │   ├── validateUrl.js
│   │   └── safeLookup.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── screenshots/
│   ├── code0-dashboard.png
│   ├── code0-monitors.png
│   ├── code0-monitor-details.png
│   ├── code0-analytics.png
│   └── code0-history.png
│
├── CODE0_LOG.md
├── TESTING.md
├── README.md
├──.gitignore
```

---

## 7. Installation and Setup

### Prerequisites

Ensure the following are installed or available:

- Node.js 22 or a compatible version supported by the project dependencies.
- npm.
- Git.
- MongoDB Atlas account or compatible MongoDB instance.
- Internet access for external API monitoring.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Pallavi14-ux/PulseAPI.git
cd PulseAPI
```

### Step 2: Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install


Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Replace the placeholder MongoDB URI and JWT secret with your own values.

For MongoDB Atlas:

1. Create a MongoDB cluster.
2. Create a database user.
3. Configure network access for your IP address.
4. Copy the MongoDB connection string.
5. Configure the connection string to use the `pulseapi` database.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

The automatic monitoring scheduler starts after the database connection is established and the server starts.

### Step 3: Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### Step 4: Using the Application

1. Register a new user account.
2. Log in using the registered credentials.
3. Navigate to API Monitors.
4. Add a supported API endpoint.
5. Configure the HTTP method and monitoring interval.
6. Perform a manual health check or wait for automatic monitoring.
7. View results in Dashboard, Analytics and Check History.

### Production Build

To generate a production frontend build:

```bash
cd frontend
npm run build
```

To preview the production build:

```bash
npm run preview
```

Ensure the backend CORS configuration permits the frontend preview origin when testing the production build locally.

Never commit `.env` files, database credentials or JWT secrets to GitHub.

---

## 8. API Documentation

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication Endpoints

| Method | Endpoint         | Description                 | Authentication |
| POST   | `/auth/register` | Register a user             | No             |
| POST   | `/auth/login`    | Authenticate a user         | No             |
| GET    | `/auth/me`       | Retrieve authenticated user | Yes            |

### Monitor Endpoints

| Method | Endpoint                | Description                   |
| POST   | `/monitors`             | Create a monitor              |
| GET    | `/monitors`             | Retrieve user monitors        |
| GET    | `/monitors/:id`         | Retrieve a specific monitor   |
| PUT    | `/monitors/:id`         | Update a monitor              |
| DELETE | `/monitors/:id`         | Delete a monitor              |
| POST   | `/monitors/:id/check`   | Perform a manual health check |
| GET    | `/monitors/:id/history` | Retrieve monitor history      |
| GET    | `/monitors/:id/stats`   | Retrieve monitor statistics   |

All monitor endpoints require authentication.

### Analytics Endpoints

| Method | Endpoint                    | Description                   |
| GET    | `/analytics/dashboard`      | Retrieve dashboard statistics |
| GET    | `/analytics/response-times` | Retrieve performance trends   |
| GET    | `/analytics/recent-checks`  | Retrieve recent health checks |

All analytics endpoints require authentication.

### Query Parameters

| Endpoint                    | Parameters      |
| `/monitors`                 | `page`, `limit` |
| `/monitors/:id/history`     | `page`, `limit` |
| `/analytics/response-times` | `hours`         |
| `/analytics/recent-checks`  | `limit`         |

Supported analytics trend periods are 24, 168 and 720 hours.

### Example: Create an API Monitor

**Request**

```http
POST /api/monitors
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN
```

```json
{
  "name": "GitHub API",
  "url": "https://api.github.com",
  "method": "GET",
  "interval": 5,
  "isActive": true
}
```

The backend validates the request and creates a monitor associated with the authenticated user.

### HTTP Response Codes

| Status Code | Description                             |
| 200         | Successful request                      |
| 201         | Resource created successfully           |
| 400         | Invalid input or request                |
| 401         | Missing or invalid authentication       |
| 404         | Resource not found or not owned by user |
| 409         | Resource conflict or overlapping check  |
| 429         | Rate limit exceeded                     |
| 500         | Internal server error                   |

---

## 9. Database Design

PulseAPI uses MongoDB with Mongoose schemas.

### Users Collection

Stores user account information.

| Field       | Description                 |
| `_id`       | Unique user identifier      |
| `name`      | User name                   |
| `email`     | Unique email address        |
| `password`  | Bcrypt password hash        |
| `createdAt` | Account creation timestamp  |
| `updatedAt` | Last modification timestamp |

### Monitors Collection

Stores API monitoring configurations and latest health status.

| Field          | Description                          |
| `_id`          | Unique monitor identifier            |
| `user`         | Monitor owner                        |
| `name`         | Monitor name                         |
| `url`          | API endpoint URL                     |
| `method`       | GET or HEAD                          |
| `interval`     | Monitoring interval in minutes       |
| `status`       | UP, DOWN or PENDING                  |
| `statusCode`   | Latest HTTP response code            |
| `responseTime` | Latest response time in milliseconds |
| `errorMessage` | Latest error information             |
| `lastChecked`  | Latest check timestamp               |
| `isActive`     | Automatic monitoring status          |

### CheckLogs Collection

Stores historical health check results.

| Field          | Description                   |
| `_id`          | Unique health check identifier|
| `monitor`      | Associated monitor            |
| `user`         | Associated user               |
| `status`       | UP or DOWN                    |
| `statusCode`   | HTTP response status          |
| `responseTime` | Response time in milliseconds |
| `errorMessage` | Error information             |
| `checkedAt`    | Health check timestamp        |

### Database Relationships

```mermaid
erDiagram
    USERS ||--o{ MONITORS : owns
    USERS ||--o{ CHECKLOGS : has
    MONITORS ||--o{ CHECKLOGS : generates
```

### Database Optimization

- User-based monitor indexing.
- Monitoring history indexes.
- User-specific time-series indexes.
- Scheduler-related indexes.
- A 30-day TTL index for historical monitoring records.
- Pagination for monitor and history retrieval.

---

## 10. Security Features

### JWT Authentication

Protected routes validate JWT tokens and retrieve the authenticated user before granting access.

### Password Hashing

Passwords are hashed using bcrypt before storage. Plaintext passwords are not intentionally stored in the database.

### User Ownership Validation

Monitor and analytics queries are restricted to the authenticated user's data.

Requests for monitors belonging to other users return HTTP 404.

### SSRF Risk Mitigation

Outbound API requests are restricted using multiple security controls:

- Approved HTTPS hostname allowlist.
- Rejection of embedded URL credentials.
- Restriction to standard HTTPS ports.
- DNS resolution and IP address validation.
- Blocking of non-public destination addresses.
- Disabled automatic HTTP redirects.
- Disabled proxy usage for monitoring requests.

These controls reduce SSRF risk within the application's supported monitoring scope.

### Rate Limiting

- Manual health checks: 10 requests per minute per authenticated user.
- Analytics requests: 30 requests per minute per authenticated user.

### Request Validation

The backend validates:

- User registration and login inputs.
- Monitor names and URLs.
- Supported HTTP methods.
- Monitoring intervals.
- MongoDB identifiers.
- Pagination parameters.
- Analytics time periods.

---

## 11. Monitoring and Analytics

### Health Status Classification

| Status  | Meaning                                                             |
| UP      | API returned an HTTP 2xx response                                   |
| DOWN    | API returned a non-2xx response or encountered a request failure    |
| PENDING | Monitor has not yet completed a check for its current configuration |
| PAUSED  | Automatic monitoring is disabled                                    |

Paused is a monitoring configuration state rather than a separate stored health result.

### Automatic Monitoring

The node-cron scheduler runs every minute and identifies active monitors that are due for a health check.

Supported monitoring intervals:

- 1 minute
- 5 minutes
- 10 minutes
- 15 minutes
- 30 minutes
- 60 minutes

Manual and automatic checks share an in-memory concurrency guard to reduce overlapping checks for the same monitor within one backend process.

### Response Time

Response time is measured from the start of an outbound API request until response headers are received or the request fails.

A 10-second timeout prevents indefinitely hanging monitoring requests.

### Uptime Calculation

```text
Uptime (%) = (Successful Checks / Total Checks) × 100
```

Uptime represents sampled API availability based on recorded health checks.

### Supported Example APIs

| API               | URL                                            | Expected Behavior        |
| GitHub API        | `https://api.github.com`                       | Successful response      |
| DummyJSON         | `https://dummyjson.com/products/1`             | Successful response      |
| JSONPlaceholder   | `https://jsonplaceholder.typicode.com/posts/1` | Successful response      |
| HTTP Failure Test | `https://httpbin.org/status/503`               | HTTP 503                 |
| Timeout Test      | `https://httpbin.org/delay/15`                 | Expected request timeout |

Actual results depend on external service availability and network conditions.

---

## 12. Code0 AI-Assisted Development

Code0 was used throughout backend development to review code, identify potential security vulnerabilities, suggest improvements and generate verification scenarios.

### Activity 1: Authentication and Security Review

**Code0 assistance:** Reviewed bcrypt hashing, JWT authentication, duplicate email handling and validation gaps.

**Selected improvements:** Login email validation, JWT identifier validation and centralized error handling.

**Independent verification and outcome:** PowerShell and browser developer tools were used to investigate HTTP 401 errors. JWT payload consistency was corrected, restoring successful dashboard access.

### Activity 2: API Monitor Management Review

**Code0 assistance:** Reviewed CRUD operations, user ownership filtering, URL validation, SSRF risks and pagination.

**Selected improvements:** Restricted hostname allowlist, validated pagination and ownership-based access.

**Independent verification and outcome:** Monitor creation and dashboard integration were exercised. Five registered monitors were displayed during integration testing. Detailed negative and cross-user tests are recorded separately.

### Activity 3: Health Monitoring Engine Review

**Code0 assistance:** Reviewed HTTP request handling, DNS/IP validation, timeouts, concurrency and monitoring history.

**Selected improvements:** Expanded network error classification, HTTP status code validation and concurrency management.

**Independent verification and outcome:** Monitoring results were displayed in the dashboard, including successful and failed health checks. Specific timeout and security tests are tracked in the testing documentation.

### Activity 4: Automatic Monitoring Scheduler Review

**Code0 assistance:** Reviewed cron scheduling, monitoring intervals, concurrency protection, resource cleanup and log retention.

**Selected improvements:** Per-user rate limiting, a 30-day TTL index, cursor cleanup and scheduler lifecycle management.

**Independent decision:** Retained database revalidation before health checks to reduce the risk of using outdated monitor configuration.

**Verification and outcome:** The scheduler implementation supports automatic checks and active/paused monitor handling. Specific runtime verification results are maintained in `TESTING.md`.

### Activity 5: Backend Analytics Review

**Code0 assistance:** Reviewed MongoDB aggregations, uptime calculations, user ownership, pagination and performance.

**Selected improvements:** Aggregation execution time limits and analytics rate limiting.

**Independent decision:** Retained paused monitors in overall health statistics and retained UTC-based daily aggregation timestamps because these behaviors match the intended application design.

**Independent verification and outcome:** Dashboard statistics were displayed successfully, and the visible monitor counts and uptime calculation were checked for mathematical consistency.

### AI Assistance Transparency

Code0 was primarily used for static code review, security analysis, performance recommendations and test scenario generation.

AI-generated suggestions were evaluated against application requirements rather than accepted automatically.

For detailed development activities, decisions and debugging experiences, refer to:

[Code0 AI Development Log](CODE0_LOG.md)

---

## 13. Testing

PulseAPI uses manual functional testing, API testing through PowerShell, browser developer tools and database inspection.

### Functional Testing

- User registration and login.
- Monitor creation, modification and deletion.
- Manual health checks.
- Automatic monitoring.
- Pause and resume functionality.
- Monitoring history.
- Dashboard and analytics integration.

### Security Testing

- Missing and invalid JWT tokens.
- Unsupported API URLs.
- Localhost and private IP address rejection.
- Invalid HTTP methods.
- Invalid monitoring intervals.
- Cross-user access restrictions.
- Password hash storage.

### Frontend Testing

- Desktop responsiveness.
- Tablet responsiveness.
- Mobile responsiveness.
- Loading states.
- Error handling.
- Empty data handling.
- Production build.
- Automatic refresh.

### Observed Integration Results

The following values were observed during dashboard integration testing:

| Metric                | Observed Value |
| Total Monitors        | 5              |
| Online APIs           | 3              |
| Offline APIs          | 2              |
| Total Health Checks   | 54             |
| Overall Uptime        | 62.96%         |
| Average Response Time | 638 ms         |

These values represent a historical testing snapshot and change as new monitoring records are generated.

Detailed test cases, actual results and pending verification items are available in:

[Testing Documentation](TESTING.md)

---

## 14. Known Limitations

- API monitoring is currently restricted to approved public HTTPS hosts.
- Automatic monitoring requires the backend server to remain running.
- Monitoring intervals represent scheduling targets rather than guaranteed exact execution times.
- In-memory concurrency protection is limited to a single backend process.
- Health checks are processed sequentially by the scheduler.
- Monitoring history is configured to expire after 30 days.
- Uptime represents sampled availability rather than continuous availability.
- Response time measures time to response headers rather than complete response-body download.
- Global check history is limited to recent records.
- Monitor search and filtering operate on loaded records.
- Security controls and manual tests do not constitute a comprehensive security audit.

---

## 15. Future Enhancements

- Email and webhook notifications for API failures.
- Configurable expected HTTP status codes.
- Configurable monitoring timeouts.
- Secure support for additional API hosts.
- Distributed concurrency protection.
- Bounded parallel monitoring.
- Transactional health check persistence.
- Exportable monitoring reports.
- Advanced performance analytics.
- Docker-based deployment.
- Automated unit and integration testing.
- Cloud deployment and continuous monitoring.

---

## 16. Developer

**Pallavi Vijay Shetty**

Bachelor of Engineering – Information Science and Engineering

University Visvesvaraya College of Engineering (UVCE), Bengaluru

Graduation Year: 2027

GitHub: [Pallavi14-ux](https://github.com/Pallavi14-ux)

---

## Acknowledgements

This project was created as part of the Frigga Cloud Labs Software Developer Intern technical assessment.

Code0  used as AI-assisted development tools for code review, implementation guidance, troubleshooting and documentation.

PulseAPI demonstrates full-stack development, secure REST API design, database management, automated monitoring, performance analytics and responsible AI-assisted software development.