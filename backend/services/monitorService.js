import axios from "axios";
import https from "node:https";
import { performance } from "node:perf_hooks";

import validateUrl from "../utils/validateUrl.js";
import safeLookup from "../utils/safeLookup.js";

export const checkApiHealth = async (url, method = "GET") => {

  // Validate again before sending any request
  if (!validateUrl(url)) {
    return {
      status: "DOWN",
      statusCode: null,
      responseTime: null,
      errorMessage: "Unsafe or unsupported URL"
    };
  }

  if (!["GET", "HEAD"].includes(method)) {
    return {
      status: "DOWN",
      statusCode: null,
      responseTime: null,
      errorMessage: "Unsupported HTTP method"
    };
  }

  const agent = new https.Agent({
    lookup: safeLookup,
    keepAlive: false
  });

  const startTime = performance.now();

  try {
    const response = await axios({
      url,
      method,

      timeout: 10000,

      signal: AbortSignal.timeout(10000),

      // Do not follow redirects
      maxRedirects: 0,

      // Disable environment-configured proxies
      proxy: false,

      httpsAgent: agent,

      // We only need response headers
      responseType: "stream",

      // Accept all HTTP status codes
      validateStatus: () => true,

      headers: {
        "User-Agent": "PulseAPI-Monitor/1.0",
        "Accept": "application/json, */*"
      }
    });

    const responseTime = Math.round(
      performance.now() - startTime
    );

    // Do not download the response body
    response.data.destroy();

    const isUp =
      response.status >= 200 &&
      response.status < 300;

    return {
      status: isUp ? "UP" : "DOWN",

      statusCode: response.status,

      responseTime,

      errorMessage: isUp
        ? null
        : `HTTP ${response.status}`
    };

  } catch (error) {

    const responseTime = Math.round(
      performance.now() - startTime
    );

    let errorMessage = "API request failed";

if (
  error.code === "ECONNABORTED" ||
  error.code === "ERR_CANCELED" ||
  error.code === "ETIMEDOUT"
) {
  errorMessage = "Request timed out";

} else if (error.code === "ENOTFOUND") {
  errorMessage = "Hostname not found";

} else if (error.code === "ECONNREFUSED") {
  errorMessage = "Connection refused";

} else if (error.code === "ECONNRESET") {
  errorMessage = "Connection reset by server";

} else if (error.code === "EAI_AGAIN") {
  errorMessage = "Temporary DNS resolution failure";

} else if (
  error.message === "Unsafe destination blocked"
) {
  errorMessage = "Unsafe destination blocked";
}

    return {
      status: "DOWN",
      statusCode: null,
      responseTime,
      errorMessage
    };

  } finally {
    agent.destroy();
  }
};