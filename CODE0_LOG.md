# Code0 AI Development Experience

## Activity 2: Authentication and Security Review

**Objective:** Review the authentication module for security, input validation and error handling.

**Code0 assistance:**
- Reviewed bcrypt password hashing and JWT authentication.
- Examined duplicate email handling.
- Identified missing email format validation during login.
- Suggested validating MongoDB user IDs in JWT middleware.
- Recommended centralized Express error handling.

**Independent verification:**
-Reviewed the suggested changes manually.
-Used PowerShell to test protected authentication and analytics endpoints.
-Used browser developer tools to investigate HTTP 401 errors.
-Verified successful login and dashboard access after correcting JWT payload validation.

**Outcome:**
Authentication functionality was successfully restored, and the dashboard displayed monitoring data. Additional negative authentication test results are documented in TESTING.md.

## Activity 3: API Endpoint Management and Security Review

**Objective:** Review monitor CRUD operations, authorization, URL validation and MongoDB schema design.

**Code0 assistance:**
- Reviewed monitor CRUD operations and user ownership filtering.
- Identified potential missing route registration.
- Identified SSRF risks in user-supplied API URLs.
- Recommended pagination, compound indexes and duplicate-name protection.

**Selected improvements:**
- Verify monitor route registration.
- Introduce a restricted public API hostname allowlist.
- Implement pagination with validated query parameters.

**Independent verification:**
- Test monitor creation using a supported public API.
- Test rejection of local URLs.
- Test pagination using PowerShell.
- Test cross-user access restrictions.

**Outcome:** 
Implemented API monitor management with URL validation, pagination and user ownership filtering. During integration testing, the dashboard successfully displayed five registered API monitors.
Detailed validation and cross-user authorization test results are documented in TESTING.md.

**Additional security improvements:**
-Implemented request-time DNS and IP address validation.
-Disabled HTTP redirects and proxy usage for outbound monitoring requests.
-Restricted monitoring to approved public HTTPS API hosts.

**Future enhancements:**
Configurable hostname allowlist and additional database performance optimizations.

## Activity 4: Health Monitoring Engine Review

**Objective:** Review the API health monitoring engine for reliability, security, performance and concurrency issues.

**Code0 assistance:**
- Reviewed HTTP request handling and response time calculation.
- Analyzed SSRF and DNS rebinding protections.
- Reviewed timeout handling and resource cleanup.
- Identified duplicate authentication route registration.
- Suggested additional network error classification.
- Recommended HTTP status code validation, automatic scheduling and distributed concurrency protection.

**Selected improvements:**
- Remove duplicate authentication route registration.
- Expand network error handling.
- Add HTTP status code range validation.
- Improve the concurrency guard after independent code review.

**Independent verification:**
- Test successful API responses.
- Test HTTP 503 responses.
- Test request timeout handling.
- Verify monitoring history in MongoDB.
- Test unauthorized access and concurrent requests.

**Outcome:** 
The health monitoring engine successfully generated monitoring results displayed on the dashboard.
During integration testing, the dashboard displayed:
-Total API monitors: 5
-Online APIs: 3
-Offline APIs: 2
-Total health checks: 54
-Overall uptime: 62.96%
-Average response time: 638 ms
Individual timeout, concurrency and security test results are documented separately in TESTING.md.

**Future enhancements:** 
Distributed locking, configurable hostname allowlist, configurable request timeouts and expected HTTP status codes.

## Activity 5: Automatic Monitoring Scheduler Review

**Objective:** Review the automatic API monitoring scheduler for correctness, concurrency, performance and reliability.

**Code0 assistance:**
- Reviewed cron scheduling and monitoring interval calculations.
- Verified the intended database connection and scheduler startup order.
- Reviewed active and paused monitor handling.
- Analyzed shared concurrency protection between manual and automatic checks.
- Identified missing log retention, rate limiting, cursor cleanup and scheduler lifecycle management.
- Suggested PowerShell test cases.

**Selected improvements:**
- Introduce a 30-day TTL index for monitoring history.
- Implement per-user rate limiting for manual health checks.
- Add explicit database cursor cleanup.
- Prevent duplicate scheduler registration.
- Add a scheduler stop function and UTC timezone configuration.

**Independent decision:**
Retain the additional database fetch in the shared check service to revalidate the latest monitor configuration before performing a health check.

**Independent verification:**
- Verify automatic scheduler startup.
- Test automatic monitoring intervals.
- Test pause and resume functionality.
- Verify HTTP 429 rate-limit responses.
- Verify the TTL index in MongoDB Atlas.
- Confirm monitoring history storage.

**Outcome:** 
The automatic monitoring scheduler was implemented using node-cron with configurable monitoring intervals, active and paused monitor handling, and shared concurrency protection.
The implementation includes per-user manual check rate limiting, a 30-day log retention policy, explicit cursor cleanup and scheduler lifecycle management.
Specific automatic scheduling, pause/resume, rate-limiting and TTL verification results are documented in TESTING.md.

**Future enhancements:** 
Distributed locking, database transactions, bounded parallel processing, graceful shutdown and configurable API hostname allowlists.

## Activity 6: Backend Analytics and Performance Review

**Objective:** Review backend analytics endpoints, MongoDB aggregation pipelines, uptime calculations, response time calculations, pagination and database performance.

**Code0 assistance:**
- Reviewed dashboard statistics and analytics aggregation pipelines.
- Analyzed uptime and average response time calculations.
- Reviewed user ownership enforcement across analytics endpoints.
- Examined pagination and empty data handling.
- Reviewed database indexing and deleted monitor handling.
- Recommended aggregation execution time limits.
- Suggested rate limiting for analytics endpoints.
- Identified potential performance limitations for large datasets.

**Selected improvements:**
- Added a five-second execution time limit to MongoDB aggregation queries.
- Implemented per-user analytics rate limiting of 30 requests per minute.
- Retained user-specific filtering across analytics endpoints.
- Maintained separate active and paused monitor counts.
- Retained hourly and daily aggregation for different analytics periods.

**Independent decisions:**
- Retained paused monitors in overall health status statistics because their last known health status remains relevant.
- Retained daily UTC aggregation timestamps because they intentionally represent daily monitoring buckets.
- Deferred pre-aggregated statistics and additional indexing until larger datasets require further optimization.

These decisions were made after evaluating Code0 recommendations against the application requirements rather than accepting every suggestion automatically.

**Independent verification:**
- Verified that the dashboard retrieved monitoring statistics from backend APIs.
- Checked consistency between total, online and offline monitor counts.
- Manually verified the displayed uptime calculation.
- Prepared PowerShell tests for analytics endpoints, invalid parameters and rate limiting.

**Observed dashboard results:**

| Metric                | Observed Value |
| Total Monitors        | 5              |
| Online APIs           | 3              |
| Offline APIs          | 2              |
| Active Monitors       | 5              |
| Paused Monitors       | 0              |
| Total Health Checks   | 54             |
| Overall Uptime        | 62.96%         |
| Average Response Time | 638 ms         |

**Uptime verification:**

The displayed uptime corresponds to an inferred 34 successful checks out of 54 total checks.
Uptime = (34 / 54) × 100 = 62.96%.
The exact successful and failed check counts require confirmation against the stored records or analytics API response.

**Outcome:**
The analytics dashboard successfully displayed monitoring statistics, and the visible monitor counts and uptime calculation were mathematically consistent.
Additional analytics test results are documented in TESTING.md.

**Future enhancements:** Pre-aggregated analytics, cursor-based pagination, advanced reporting and database query optimization for larger datasets.

--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
## Independent Debugging Activity – JWT Authentication and Dashboard Integration

### Problem Identified
After entering valid login credentials, the frontend repeatedly redirected between the login page and dashboard. The browser console displayed HTTP 401 Unauthorized errors for the analytics endpoints.

### Debugging Approach
- Inspected the browser Console to identify failed API requests.
- Tested the authentication and analytics endpoints independently using PowerShell.
- Identified the backend error message: Invalid user ID in token.
- Traced the issue to JWT payload validation in the authentication middleware.

### Solution Implemented
- Standardized the JWT payload to use the id property containing the MongoDB user ID as a string.
- Ensured consistency between JWT generation and authentication middleware.
- Retained ObjectId validation to prevent invalid user IDs from reaching database queries.
- Restarted the backend and generated a fresh JWT token.
- Cleared the previously stored browser token and logged in again.

### Independent Verification
- Successfully accessed the dashboard after correcting authentication.
- Created test API monitors and generated health check records.
- Refreshed the dashboard and confirmed that monitoring statistics updated using backend data.

### Outcome
Resolved the authentication failure and restored dashboard functionality without bypassing JWT security validation.

### Key Learnings
- JWT payload consistency between token generation and verification.
- Debugging HTTP 401 Unauthorized errors.
- Using browser developer tools and PowerShell for API testing.
- Understanding authentication-related frontend redirect behavior.
- Verifying frontend and backend integration using actual database records.

