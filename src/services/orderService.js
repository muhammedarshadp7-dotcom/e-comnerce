
import api from "../api/axios";

export const getOrders = async (userId) => {
  const response = await api.get("/orders", {
    params: { userId },
  });
  return response.data;
};

export const createNewOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  return response.data;
};
