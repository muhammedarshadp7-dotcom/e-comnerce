
const API_URL = "http://localhost:3000";

// Admin login
export const loginAdmin = async (email, password) => {
  const response = await fetch(
    `${API_URL}/admins?email=${encodeURIComponent(email)}`
  );

  if (!response.ok) {
    throw new Error("Unable to connect to server");
  }

  const admins = await response.json();

  const admin = admins.find(
    (item) => item.password === password
  );

  if (!admin) {
    throw new Error("Invalid email or password");
  }

  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
  };
};
