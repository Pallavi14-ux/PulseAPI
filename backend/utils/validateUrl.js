const allowedHosts = new Set([
  "api.github.com",
  "jsonplaceholder.typicode.com",
  "dummyjson.com",
  "httpbin.org"
]);

const validateUrl = (url) => {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:") {
      return false;
    }

    if (parsedUrl.username || parsedUrl.password) {
      return false;
    }

    if (parsedUrl.port && parsedUrl.port !== "443") {
      return false;
    }

    return allowedHosts.has(parsedUrl.hostname);

  } catch {
    return false;
  }
};

export default validateUrl;