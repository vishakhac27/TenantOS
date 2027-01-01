import { apiRequest } from "./api.js";

export const getAllRoles = async () => {
  const response = await apiRequest("/roles");
  return response.data.roles || [];
};

export const getRoleById = async (id) => {
  const response = await apiRequest(`/roles/${id}`);
  return response.data.role;
};

export const createRole = async (roleData) => {
  const response = await apiRequest("/roles", {
    method: "POST",
    body: JSON.stringify(roleData),
  });
  return response.data.role;
};

export const updateRole = async (id, roleData) => {
  const response = await apiRequest(`/roles/${id}`, {
    method: "PUT",
    body: JSON.stringify(roleData),
  });
  return response.data.role;
};

export const deleteRole = async (id) => {
  return apiRequest(`/roles/${id}`, {
    method: "DELETE",
  });
};