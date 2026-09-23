import { useState, useEffect } from "react";
import useAllMovements from "../../../hooks/products/useAllMovements";
import MovementCard from "./MovementCard";
import Button from "../../../ui/Button";
import "./css/AllMovementsModal.css";

// מחזיר תאריך כמחרוזת yyyy-mm-dd, כמו שדה input type="date" מצפה
const toDateInputValue = (date) => date.toISOString().slice(0, 10);

// מודאל שמציג טבלת היסטוריית תנועות מלאי של כל המוצרים יחד
// שולף נתונים מ-GET /api/movements (populate מביא גם name/sku של המוצר לכל שורה)
// אפשר לסנן לפי מוצר אחד או כמה ביחד באמצעות תגיות (הסינון עצמו קורה בצד הקליינט)
// props: products (מערך המוצרים - לבניית תגיות הסינון), onClose
function AllMovementsModal({ products, onClose }) {
  const { data: movements, isLoading, error } = useAllMovements();

  // selectedProductIds - מזהי המוצרים שנבחרו לסינון. מערך ריק = מציגים הכל
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  // dateFrom/dateTo - הערכים שהמשתמש מקליד בשדות התאריך, עוד לפני לחיצה על "חפש"
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // appliedDateFrom/appliedDateTo - טווח התאריכים שבפועל מסנן את הרשימה, מתעדכן רק בלחיצה על "חפש"
  const [appliedDateFrom, setAppliedDateFrom] = useState("");
  const [appliedDateTo, setAppliedDateTo] = useState("");

  // ברגע שהתנועות נטענות - ברירת המחדל היא מהתנועה הראשונה (המוקדמת ביותר) ועד היום
  useEffect(() => {
    if (isLoading || movements.length === 0) return;

    const earliestTime = Math.min(...movements.map((movement) => new Date(movement.date).getTime()));
    const from = toDateInputValue(new Date(earliestTime));
    const to = toDateInputValue(new Date());

    setDateFrom(from);
    setDateTo(to);
    setAppliedDateFrom(from);
    setAppliedDateTo(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  // הוספה/הסרה של מוצר מרשימת הסינון בלחיצה על התגית שלו
  const toggleProduct = (productId) => {
    setSelectedProductIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  const filteredMovements = movements.filter((movement) => {
    if (selectedProductIds.length > 0 && !selectedProductIds.includes(movement.productId?._id)) {
      return false;
    }
    const movementDate = new Date(movement.date);
    if (appliedDateFrom && movementDate < new Date(appliedDateFrom)) return false;
    if (appliedDateTo && movementDate > new Date(`${appliedDateTo}T23:59:59.999`)) return false;
    return true;
  });

  // סיכום כניסות/יציאות לפי הסינון הנוכחי (quantity חיובי = כניסה, שלילי = יציאה)
  const totalIn = filteredMovements
    .filter((movement) => movement.quantity > 0)
    .reduce((sum, movement) => sum + movement.quantity, 0);
  const totalOut = filteredMovements
    .filter((movement) => movement.quantity < 0)
    .reduce((sum, movement) => sum + Math.abs(movement.quantity), 0);

  return (
    // רקע כהה מאחורי המודאל
    <div className="modal-overlay">
      <div className="modal-box--all-movements">
        <h2 className="modal-title">היסטוריית מלאי - כל המוצרים</h2>

        {/* תגיות סינון לפי מוצר - multi-select, לחיצה חוזרת מבטלת בחירה */}
        <div className="filter-tags">
          {products.map((product) => {
            const isSelected = selectedProductIds.includes(product._id);
            return (
              <button
                key={product._id}
                type="button"
                onClick={() => toggleProduct(product._id)}
                className={`filter-tag ${isSelected ? "filter-tag--selected" : ""}`}
              >
                {product.name}
              </button>
            );
          })}
        </div>

        {/* סינון לפי טווח תאריכים - מופעל רק בלחיצה על "חפש", לא בזמן הקלדה */}
        <div className="date-filter">
          <label className="date-filter__field">
            מתאריך
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </label>
          <label className="date-filter__field">
            עד תאריך
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </label>
          <Button
            label="חפש"
            variant="primary"
            size="sm"
            className="date-filter__search-button"
            onClick={() => {
              setAppliedDateFrom(dateFrom);
              setAppliedDateTo(dateTo);
            }}
          />
        </div>

        {isLoading && <p className="loading-message">טוען היסטוריה...</p>}
        {error && <p className="error-message">שגיאה: {error}</p>}

        {!isLoading && !error && (
          <p className="movements-summary">
            סה"כ {filteredMovements.length} תנועות — כניסות: +{totalIn}, יציאות: -{totalOut}
          </p>
        )}

        {!isLoading && !error && filteredMovements.length === 0 && (
          <p className="empty-message">אין תנועות מלאי להצגה.</p>
        )}

        {!isLoading && !error && filteredMovements.length > 0 && (
          <div className="movement-list">
            {filteredMovements.map((movement) => (
              <MovementCard key={movement._id} movement={movement} showProduct />
            ))}
          </div>
        )}

        <Button label="סגור" variant="secondary" className="modal-close-button" onClick={onClose} />
      </div>
    </div>
  );
}

export default AllMovementsModal;
