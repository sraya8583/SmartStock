import { useState } from "react";
import useAllMovements from "../../../hooks/products/useAllMovements";
import MovementCard from "./MovementCard";
import Button from "../../../ui/Button";
import "./css/AllMovementsModal.css";

// מודאל שמציג היסטוריית תנועות מלאי של כל המוצרים יחד
// שולף נתונים מ-GET /api/movements (populate מביא גם name/sku של המוצר לכל שורה)
// הסינון היחיד הוא חיפוש לפי שם מוצר (קורה בצד הקליינט)
// props: onClose
function AllMovementsModal({ onClose }) {
  const { data: movements, isLoading, error } = useAllMovements();
  const [searchTerm, setSearchTerm] = useState("");

  const term = searchTerm.trim().toLocaleLowerCase("he-IL");
  const filteredMovements = movements.filter(
    (movement) => !term || movement.productId?.name?.toLocaleLowerCase("he-IL").includes(term)
  );

  // סיכום כניסות/יציאות לפי החיפוש הנוכחי (quantity חיובי = כניסה, שלילי = יציאה)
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
        <header className="history-header">
          <div>
            <h2 className="history-header__title">היסטוריית תנועות</h2>
            <p className="history-header__subtitle">כל כניסות והוצאות המלאי במקום אחד</p>
          </div>
        </header>

        <input
          type="search"
          className="history-filters__search history-search"
          aria-label="חיפוש לפי שם מוצר"
          placeholder="חיפוש לפי שם מוצר"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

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
          <p className="history-empty">לא נמצאו תנועות.</p>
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
