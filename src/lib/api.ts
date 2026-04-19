const getApiUrl = (path: string) => {
  const baseUrl = import.meta.env.VITE_API_URL || '';
  // Ensure we don't end up with double slashes if baseUrl ends with /
  const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};

export const API_ENDPOINTS = {
  UPLOAD: getApiUrl('/api/files/upload'),
  INFO: (id: string) => getApiUrl(`/api/files/info/${id}`),
  VERIFY: (id: string) => getApiUrl(`/api/files/verify/${id}`),
  DOWNLOAD: (id: string) => getApiUrl(`/api/files/download/${id}`),
  MY_FILES: getApiUrl('/api/files/my-files'),
};
