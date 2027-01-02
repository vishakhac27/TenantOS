import { apiRequest } from "./api";

export const getBranding = async () => {
  const response = await apiRequest("/branding");
  return response.data?.branding || response.data || {};
};

export const updateBranding = async (brandingData) => {
  const response = await apiRequest("/branding", {
    method: "PUT",
    body: JSON.stringify(brandingData),
  });

  return response.data?.branding || response.data || {};
};