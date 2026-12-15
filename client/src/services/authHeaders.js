// הכנת כותרת אימות עם הטוקן
export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// בדיקה מקומית של קיום הטוקן ותוקפו
export function isTokenValid() {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// שליחת בקשה עם הטוקן והפניה להתחברות בתשובת 401
export async function authFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...options.headers, ...getAuthHeaders() },
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.assign("/login");
  }

  return response;
}
