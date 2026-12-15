import useMovementHistory from "../../../hooks/products/useMovementHistory";
import MovementCard from "./MovementCard";
import Button from "../../../ui/Button";
import "./css/MovementHistoryModal.css";

// מודאל שמציג טבלת היסטוריית תנועות מלאי למוצר בודד
// שולף נתונים מ-GET /api/products/:id/movements
// props: product (המוצר שעבורו מוצגת ההיסטוריה), onClose
function MovementHistoryModal({ product, onClose }) {
  const { data: movements, isLoading, error } = useMovementHistory(product._id);

  return (
    // רקע כהה מאחורי המודאל
    <div className="modal-overlay">
      <div className="modal-box--history">
        <header className="history-header">
          <div>
            <h2 className="history-header__title">תנועות מלאי</h2>
            <p className="history-header__subtitle">{product.name} · מק״ט {product.sku}</p>
          </div>
          <span className="history-header__count">{movements.length} תנועות</span>
        </header>

        <div className="history-summary">
          <div><span>מלאי נוכחי</span><strong>{product.currentStock}</strong></div>
          <div><span>סף התראה</span><strong>{product.lowStockThreshold}</strong></div>
        </div>

        {isLoading && <p className="loading-message">טוען היסטוריה...</p>}
        {error && <p className="error-message">שגיאה: {error}</p>}

        {!isLoading && !error && movements.length === 0 && (
          <p className="history-empty">עדיין לא נרשמו תנועות למוצר הזה.</p>
        )}

        {!isLoading && !error && movements.length > 0 && (
          <div className="movement-list">
            {movements.map((movement) => (
              <MovementCard key={movement._id} movement={movement} />
            ))}
          </div>
        )}

        <Button label="סגור" variant="secondary" className="history-close" onClick={onClose} />
      </div>
    </div>
  );
}

export default MovementHistoryModal;
