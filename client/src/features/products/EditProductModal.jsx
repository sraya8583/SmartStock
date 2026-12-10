import { useState } from "react";
import useUpdateProduct from "../../hooks/products/useUpdateProduct";
import Button from "../../ui/Button";
import "./css/EditProductModal.css";

// מודאל לעריכת שם המוצר וסף המלאי הנמוך
// props: product (המוצר לעריכה), onClose (סגור בלי שמירה), onSaved (נשמר בהצלחה)
function EditProductModal({ product, onClose, onSaved }) {
  const [name, setName] = useState(product.name);
  const [lowStockThreshold, setLowStockThreshold] = useState(String(product.lowStockThreshold ?? 5));
  const { editProduct, isLoading, error } = useUpdateProduct();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const threshold = Number(lowStockThreshold);
    if (!Number.isFinite(threshold) || threshold < 0) return;

    const success = await editProduct(product._id, { name, lowStockThreshold: threshold });
    if (success) onSaved();
  };

  return (
    // רקע כהה מאחורי המודאל
    <div className="modal-overlay">
      <div className="modal-box">
        <h2 className="modal-title">עריכת מוצר</h2>

        <form onSubmit={handleSubmit} className="modal-form">
          <input
            name="name"
            placeholder="שם המוצר"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="modal-input"
          />

          <label className="edit-product__label" htmlFor="low-stock-threshold">
            סף מלאי נמוך
          </label>
          <input
            id="low-stock-threshold"
            name="lowStockThreshold"
            type="number"
            min="0"
            step="1"
            placeholder="סף מלאי נמוך"
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
            required
            className="modal-input"
          />
          <small className="edit-product__hint">תוצג התראת מלאי כשהכמות תרד לסף הזה או מתחתיו.</small>

          {/* הודעת שגיאה - למשל אם עדכון השם נכשל בשרת */}
          {error && <p className="modal-error">{error}</p>}

          <div className="modal-actions">
            <Button
              type="submit"
              label={isLoading ? "שומר..." : "שמור"}
              variant="primary"
              disabled={isLoading}
              className="modal-actions__button"
            />
            <Button
              type="button"
              label="ביטול"
              variant="secondary"
              disabled={isLoading}
              className="modal-actions__button"
              onClick={onClose}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProductModal;
