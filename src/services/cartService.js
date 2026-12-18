
const API_URL = `${import.meta.env.VITE_API_URL}/carts`;

// FETCH USER CART
export const getUserCart = async (userId) => {
  const response = await fetch(
    `${API_URL}?userId=${userId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch cart");
  }

  return response.json();
};

// ADD CART ITEM
export const addCartItem = async (cartItem) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cartItem),
  });

  if (!response.ok) {
    throw new Error("Failed to add cart item");
  }

  return response.json();
};

// UPDATE CART ITEM
export const updateCartItem = async (id, updatedData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updatedData),
  });

  if (!response.ok) {
    throw new Error("Failed to update cart item");
  }

  return response.json();
};

// REMOVE CART ITEM
export const deleteCartItem = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to remove cart item");
  }

  return true;
};

// CLEAR USER CART
export const clearUserCart = async (userId) => {
  const items = await getUserCart(userId);

  await Promise.all(
    items.map((item) => deleteCartItem(item.id))
  );

  return true;
};
