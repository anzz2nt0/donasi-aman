export const getToken = () => localStorage.getItem("admin_token");
export const setToken = (token: string) => localStorage.setItem("admin_token", token);
export const removeToken = () => localStorage.removeItem("admin_token");

export const authHeaders = (): Record<string, string> => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
