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
  const [filterSearch, setFilterSearch] = useState("");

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

  const visibleProducts = products.filter((product) => {
    const term = filterSearch.trim().toLocaleLowerCase("he-IL");
    return !term || [product.name, product.sku, product.category]
      .some((value) => value?.toLocaleLowerCase("he-IL").includes(term));
  });

  return (
    // רקע כהה מאחורי המודאל
    <div className="modal-overlay">
      <div className="modal-box--all-movements">
        <header className="history-header">
          <div>
            <h2 className="history-header__title">היסטוריית תנועות</h2>
            <p className="history-header__subtitle">כל כניסות והוצאות המלאי במקום אחד</p>
          </div>
        </header>

        <section className="history-filters" aria-label="סינון היסטוריית תנועות">
          <div className="history-filters__heading">
            <strong>סינון לפי מוצר</strong>
            <span>{selectedProductIds.length ? `${selectedProductIds.length} נבחרו` : "כל המוצרים"}</span>
          </div>
          <input
            type="search"
            className="history-filters__search"
            aria-label="חיפוש מוצר בסינון ההיסטוריה"
            placeholder="חיפוש לפי שם, מק״ט או קטגוריה"
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
          />
          {/* לחיצה חוזרת מבטלת בחירה; ללא בחירה מוצגים כל המוצרים */}
          <div className="filter-tags">
            <button
              type="button"
              onClick={() => setSelectedProductIds([])}
              className={`filter-tag ${selectedProductIds.length === 0 ? "filter-tag--selected" : ""}`}
              aria-pressed={selectedProductIds.length === 0}
            >
              כל המוצרים
            </button>
            {visibleProducts.map((product) => {
              const isSelected = selectedProductIds.includes(product._id);
              return (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => toggleProduct(product._id)}
                  className={`filter-tag ${isSelected ? "filter-tag--selected" : ""}`}
                  aria-pressed={isSelected}
                >
                  {product.name}
                </button>
              );
            })}
          </div>
          {visibleProducts.length === 0 && <p className="history-filters__empty">לא נמצאו מוצרים בחיפוש.</p>}

          {/* שינוי התאריכים מוחל לאחר לחיצה על הכפתור */}
          <div className="date-filter">
            <label className="date-filter__field">
              <span>מתאריך</span>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </label>
            <label className="date-filter__field">
              <span>עד תאריך</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </label>
            <Button
              label="הצג תוצאות"
              variant="primary"
              size="sm"
              className="date-filter__search-button"
              onClick={() => {
                setAppliedDateFrom(dateFrom);
                setAppliedDateTo(dateTo);
              }}
            />
          </div>
        </section>

        {isLoading && <p className="loading-message">טוען היסטוריה...</p>}
        {error && <p className="error-message">שגיאה: {error}</p>}

        {!isLoading && !error && (
          <div className="history-summary history-summary--totals">
            <div><span>תנועות</span><strong>{filteredMovements.length}</strong></div>
            <div><span>כניסות</span><strong className="history-summary__in">+{totalIn}</strong></div>
            <div><span>יציאות</span><strong className="history-summary__out">−{totalOut}</strong></div>
          </div>
        )}

        {!isLoading && !error && filteredMovements.length === 0 && (
          <p className="history-empty">לא נמצאו תנועות בטווח ובסינון שבחרת.</p>
        )}

        {!isLoading && !error && filteredMovements.length > 0 && (
          <div className="movement-list">
            {filteredMovements.map((movement) => (
              <MovementCard key={movement._id} movement={movement} showProduct />
            ))}
          </div>
        )}

        <Button label="סגור" variant="secondary" className="history-close" onClick={onClose} />
      </div>
    </div>
  );
}

export default AllMovementsModal;
