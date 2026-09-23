import { useState } from "react";
import Button from "../../../ui/Button";
import "./css/InventoryReportModal.css";

// מודאל דוח מלאי נוכחי — מציג טבלה של כל המוצרים עם המלאי הנוכחי מולם סף המינימום.
// מקבל products כ-prop (אותם נתונים שכבר נטענו ב-ProductsPage) - אין קריאת שרת נוספת.
function InventoryReportModal({ products, onClose }) {
  const lowStockCount = products.filter(
    (product) => product.currentStock < product.lowStockThreshold
  ).length;

  // copied — מציג הודעת "הועתק!" זמנית אחרי לחיצה על "העתק כ-JSON"
  const [copied, setCopied] = useState(false);

  // stockFilter — "all" (הכל), "low" (רק מלאי נמוך) או "normal" (רק ללא התראה)
  const [stockFilter, setStockFilter] = useState("all");

  const filteredProducts = products.filter((product) => {
    const isLowStock = product.currentStock < product.lowStockThreshold;
    if (stockFilter === "low") return isLowStock;
    if (stockFilter === "normal") return !isLowStock;
    return true;
  });

  // לחיצה חוזרת על אותו כפתור מבטלת את הסינון וחוזרת להצגת הכל
  const toggleStockFilter = (filter) => {
    setStockFilter((current) => (current === filter ? "all" : filter));
  };

  // מעתיק ללוח את נתוני הדוח כ-JSON (רק השדות שמוצגים בטבלה, לפי הסינון הנוכחי)
  const handleCopyJson = () => {
    const reportData = filteredProducts.map((product) => ({
      name: product.name,
      sku: product.sku,
      category: product.category,
      currentStock: product.currentStock,
      lowStockThreshold: product.lowStockThreshold,
    }));
    navigator.clipboard.writeText(JSON.stringify(reportData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box--inventory-report">
        <h2 className="modal-title">דוח מלאי נוכחי</h2>

        <p className="inventory-report__summary">
          סה"כ {products.length} מוצרים, מתוכם {lowStockCount} במלאי נמוך
        </p>

        <div className="inventory-report__filters">
          <Button
            label="הצג רק מוצרים במלאי נמוך"
            variant={stockFilter === "low" ? "primary" : "neutral"}
            size="sm"
            onClick={() => toggleStockFilter("low")}
          />
          <Button
            label="הצג רק מוצרים ללא התראת מלאי"
            variant={stockFilter === "normal" ? "primary" : "neutral"}
            size="sm"
            onClick={() => toggleStockFilter("normal")}
          />
        </div>

        {filteredProducts.length === 0 ? (
          <p className="empty-message">אין מוצרים להצגה.</p>
        ) : (
          <div className="inventory-report__table-wrapper">
            <table className="inventory-report__table">
              <thead>
                <tr>
                  <th>שם</th>
                  <th>מק"ט</th>
                  <th>קטגוריה</th>
                  <th>מלאי נוכחי</th>
                  <th>סף מינימום</th>
                  <th>סטטוס</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const isLowStock = product.currentStock < product.lowStockThreshold;
                  return (
                    <tr key={product._id} className={isLowStock ? "inventory-report__row--low-stock" : ""}>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.category}</td>
                      <td>{product.currentStock}</td>
                      <td>{product.lowStockThreshold}</td>
                      <td>{isLowStock ? "⚠ מלאי נמוך" : "תקין"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="inventory-report__actions">
          <Button
            label={copied ? "הועתק!" : "העתק כ-JSON"}
            variant="neutral"
            onClick={handleCopyJson}
          />
          <Button label="סגור" variant="secondary" onClick={onClose} />
        </div>
      </div>
    </div>
  );
}

export default InventoryReportModal;
