
import { apiRequest } from "./api.js";

export const getInvitations = async () => {
  const response = await apiRequest("/invitations");
  return response.data.invitations || [];
};

export const createInvitation = async (invitationData) => {
  const response = await apiRequest("/invitations", {
    method: "POST",
    body: JSON.stringify(invitationData),
  });

  return response.data.invitation;
};

export const deleteInvitation = async (id) => {
  return apiRequest(`/invitations/${id}`, {
    method: "DELETE",
  });
};
