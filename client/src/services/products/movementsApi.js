import { authFetch } from "../authHeaders";

const PRODUCTS_URL = "http://localhost:5000/api/products";
const MOVEMENTS_URL = "http://localhost:5000/api/movements";

// שליפת היסטוריית תנועות מלאי של מוצר מסוים
export async function fetchProductMovements(productId) {
  const response = await authFetch(`${PRODUCTS_URL}/${productId}/movements`);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "שגיאה בשליפת היסטוריית המלאי");
  }

  return response.json();
}

// שליפת היסטוריית תנועות מלאי של כל המוצרים יחד
export async function fetchAllMovements() {
  const response = await authFetch(MOVEMENTS_URL);
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "שגיאה בשליפת היסטוריית המלאי");
  }

  return response.json();
}
