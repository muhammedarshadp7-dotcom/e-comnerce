
import api from "../api/axios";

// Get all products with filters
export const getProducts = async (filters = {}) => {
  const response = await api.get("/products", {
    params: filters,
  });

  return response.data;
};

// Search products
export const searchProducts = async (search) => {
  return getProducts({ name_like: search });
};

// Filter by category
export const getProductsByCategory = async (category) => {
  return getProducts({ category });
};

// Get product by ID
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// Update product stock
export const updateProductStock = async (id, stock) => {
  const response = await api.patch(`/products/${id}`, {
    stock,
  });

  return response.data;
};
