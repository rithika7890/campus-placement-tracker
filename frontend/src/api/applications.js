import client from './client.js';

export const fetchApplications = (params, signal) =>
  client.get('/applications', { params, signal }).then((r) => r.data);

export const fetchStats = (signal) =>
  client.get('/applications/stats', { signal }).then((r) => r.data.data);

export const createApplication = (values) =>
  client.post('/applications', values).then((r) => r.data.data);

export const updateApplication = (id, values) =>
  client.put(`/applications/${id}`, values).then((r) => r.data.data);

export const deleteApplication = (id) =>
  client.delete(`/applications/${id}`).then((r) => r.data);
