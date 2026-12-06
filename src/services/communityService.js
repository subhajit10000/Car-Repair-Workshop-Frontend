import axiosInstance from "../api/axiosInstance.js";

// Feature 1: persisted advisor <-> customer conversation, matching
// backend/routes/stakeholder.route.js's /messages endpoints.
const communityService = {
  // Service-advisor side: repairs of their workshop (with last message +
  // unread count) to pick who to chat with.
  getAppointments: async () => (await axiosInstance.get("/stakeholder/appointments")).data,

  // Full thread for one appointment. Works for the customer who owns it, the
  // workshop's own advisor/manager, or an admin.
  getConversation: async (appointmentId) =>
    (await axiosInstance.get(`/stakeholder/appointments/${appointmentId}/messages`)).data,

  // Service advisor or customer: send a message with optional text and/or an image.
  sendMessage: async (appointmentId, { text, subject, image } = {}) => {
    const body = new FormData();
    if (text) body.append("text", text);
    if (subject) body.append("subject", subject);
    if (image) body.append("image", image);

    const response = await axiosInstance.post(
      `/stakeholder/appointments/${appointmentId}/messages`,
      body,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },

  // Customer only: one row per appointment { appointment, lastMessage,
  // unreadCount } — powers the Chat page.
  getMyConversations: async () => (await axiosInstance.get("/stakeholder/messages/my")).data,
};

export default communityService;
