import api from "./axios";

export const getDashboardStats = async (signal) => {
  const response = await api.get(
    "/analytics/dashboard",
    { signal }
  );

  return response.data;
};

export const getResponseTimes = async (
  hours = 24,
  signal
) => {
  const response = await api.get(
    "/analytics/response-times",
    {
      params: { hours },
      signal
    }
  );

  return response.data;
};

export const getRecentChecks = async (
  limit = 10,
  signal
) => {
  const response = await api.get(
    "/analytics/recent-checks",
    {
      params: { limit },
      signal
    }
  );

  return response.data;
};