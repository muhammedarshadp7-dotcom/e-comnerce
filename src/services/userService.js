
import api from "../api/axios";

export const getUsers = async (params) => {
  const response = await api.get("/users", { params });
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};
