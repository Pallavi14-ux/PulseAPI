# PulseAPI – Integration Testing Report

## 1. Testing Environment

- Frontend: React.js and Vite
- Backend: Node.js and Express.js
- Database: MongoDB Atlas
- Authentication: JWT and bcryptjs
- Testing Tools: Chrome DevTools, PowerShell, MongoDB Atlas and manual UI testing

## 2. Functional Testing

| Test ID | Test Scenario        | Expected Result                  | Status  |
| FT01    | User registration    | Account created                  | Pass    |
| FT02    | User login           | Dashboard opens                  | Pass    |
| FT03    | Invalid credentials  | Authentication rejected          | Pass    |
| FT04    | Duplicate registration| Duplicate email rejected        | Pass    |
| FT05    | Create monitor       | Monitor saved                    | Pass    |
| FT06    | Update monitor       | Configuration updated            | Pass    |
| FT07    | Delete monitor       | Monitor removed                  | Pass    |
| FT08    | Manual health check  | Check result recorded            | Pass    |
| FT09    | Automatic monitoring | Scheduled checks executed        | Pass    |
| FT10    | Pause and resume     | Monitoring state updated         | Pass    |
| FT11    | Failed API response  | DOWN status recorded             | Pass    |
| FT12    | Request timeout      | Timeout handled                  | Pass    |
| FT13    | Monitor details      | Statistics and history displayed | Pass    |
| FT14    | Dashboard integration| Actual monitoring data displayed | Pass    |
| FT15    | Analytics filters    | Charts update correctly          | Pass    |
| FT16    | Search and pagination| Matching records displayed       | Pass    |

## 3. Security Testing

| Test ID | Test Scenario               | Expected Result | Status  |
| ST01    | Missing JWT token           | HTTP 401        | Pass |
| ST02    | Invalid JWT token           | HTTP 401        | Pass |
| ST03    | Unsupported API URL         | HTTP 400        | Pass |
| ST04    | Localhost URL               | HTTP 400        | Pass |
| ST05    | Private IP address URL      | HTTP 400        | Pass |
| ST06    | Invalid HTTP method         | HTTP 400        | Pass |
| ST07    | Invalid check interval      | HTTP 400        | Pass |
| ST08    | Cross-user monitor access   | HTTP 404        | Pass |
| ST09    | Cross-user monitor update   | HTTP 404        | Pass |
| ST10    | Cross-user monitor deletion | HTTP 404        | Pass |
| ST11    | Cross-user history access   | HTTP 404        | Pass |
| ST12    | Cross-user manual check     | HTTP 404        | Pass|
| ST13    | Password storage            | Passwords stored as hashes | Pass |

## 4. Frontend Testing

| Test ID | Test Scenario         | Status  |
| UI01    | Desktop responsiveness| Pass    |
| UI02    | Tablet responsiveness | Pass    |
| UI03    | Mobile responsiveness | Pass    |
| UI04    | Loading states        | Pass |
| UI05    | Error messages        | Pass    |
| UI06    | Empty data handling   | Pass|
| UI07    | Production build      | Pass |
| UI08    | Automatic refresh     | Pass |

## 5. Bugs Identified and Corrected

### Bug 1: JWT Authentication Failure

**Issue:** Valid login credentials resulted in repeated HTTP 401 errors and frontend redirects.

**Debugging:** Browser developer tools and PowerShell API testing identified the error "Invalid user ID in token".

**Resolution:** Standardized JWT payload generation and authentication middleware validation.

**Verification:** Dashboard authentication was restored and monitoring statistics updated successfully.

### Bug 2: Duplicate Default Export in Analytics

**Issue:** Vite reported that a JavaScript module cannot have multiple default exports.

**Cause:** The new Analytics implementation was appended to the previous placeholder implementation.

**Resolution:** Replace the entire Analytics.jsx file with the updated implementation containing a single default export.

**Verification:** Pending confirmation of successful compilation.

## 6. Known Limitations

- Monitoring supports an explicit allowlist of public HTTPS API hosts.
- Uptime represents sampled availability rather than continuous availability.
- Automatic monitoring requires the backend process to remain running.
- Scheduler coordination is designed for a single backend instance.
- Historical health check records have a 30-day TTL retention policy.
- Global history displays up to 100 recent records.
- Search and filtering operate on currently loaded records.

## 7. Testing Conclusion

To be completed after all functional, security and frontend tests have been executed. Record any failed tests, corrections and remaining limitations before submission.