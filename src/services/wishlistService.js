
const API_URL = `${import.meta.env.VITE_API_URL}/wishlists`;

// FETCH USER WISHLIST
export const getUserWishlist = async (userId) => {
  const response = await fetch(
    `${API_URL}?userId=${userId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch wishlist");
  }

  return response.json();
};

// ADD WISHLIST ITEM
export const addWishlistItem = async (wishlistItem) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(wishlistItem),
  });

  if (!response.ok) {
    throw new Error("Failed to add wishlist item");
  }

  return response.json();
};

// REMOVE WISHLIST ITEM
export const deleteWishlistItem = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to remove wishlist item");
  }

  return true;
};

// CLEAR USER WISHLIST
export const clearUserWishlist = async (userId) => {
  const items = await getUserWishlist(userId);

  await Promise.all(
    items.map((item) => deleteWishlistItem(item.id))
  );

  return true;
};
