// מחזיר את ה-Header עם הטוקן (JWT) שנשמר ב-localStorage אחרי התחברות
// משמש את כל הקריאות ל-API שדורשות התחברות (למשל מוצרים)
export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// בודק בצד הקליינט שהטוקן קיים ושלא פג תוקפו (שדה exp בתוך ה-JWT, בשניות)
// זו בדיקה נוחה בלבד - האימות האמיתי (חתימה) קורה תמיד בשרת
export function isTokenValid() {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// עוטף fetch לקריאות שדורשות התחברות: מוסיף את ה-Authorization header,
// ואם השרת החזיר 401 (טוקן חסר/פג תוקף/משתמש לא קיים) - מנקה את הטוקן ומעביר ל-login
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
