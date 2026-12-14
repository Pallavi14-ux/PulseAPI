import api from "./axios";

export const getMonitors = async (
  page = 1,
  limit = 9,
  signal
) => {
  const response = await api.get("/monitors", {
    params: { page, limit },
    signal
  });

  return response.data;
};

export const createMonitor = async (data) => {
  const response = await api.post(
    "/monitors",
    data
  );

  return response.data;
};

export const updateMonitor = async (id, data) => {
  const response = await api.put(
    `/monitors/${id}`,
    data
  );

  return response.data;
};

export const deleteMonitor = async (id) => {
  const response = await api.delete(
    `/monitors/${id}`
  );

  return response.data;
};

export const checkMonitor = async (id) => {
  const response = await api.post(
    `/monitors/${id}/check`
  );

  return response.data;
};

export const getMonitorById = async (id, signal) => {
  const response = await api.get(
    `/monitors/${id}`,
    { signal }
  );

  return response.data;
};

export const getMonitorHistory = async (
  id,
  page = 1,
  limit = 20,
  signal
) => {
  const response = await api.get(
    `/monitors/${id}/history`,
    {
      params: { page, limit },
      signal
    }
  );

  return response.data;
};

export const getMonitorStats = async (id, signal) => {
  const response = await api.get(
    `/monitors/${id}/stats`,
    { signal }
  );

  return response.data;
};