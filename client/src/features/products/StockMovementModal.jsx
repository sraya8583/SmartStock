import { useState } from "react";
import useRecordStockMovement from "../../hooks/products/useRecordStockMovement";
import Button from "../../ui/Button";
import "./css/StockMovementModal.css";

// מודאל לעדכון מלאי - הכנסה (restock) או הוצאה (withdrawal) ממוצר קיים
// עובד מול POST /api/products/:id/movement שמפעיל את recordStockMovement בשרת
// props: products (מערך המוצרים לבחירה), onClose (סגירת המודאל), onSuccess (רענון רשימת המוצרים אחרי הצלחה)
function StockMovementModal({ products, onClose, onSuccess }) {
  // activeTab: "in" = הכנסה למלאי (restock), "out" = הוצאה מהמלאי (withdrawal)
  const [activeTab, setActiveTab] = useState("in");
  const [productId, setProductId] = useState(products[0]?._id ?? "");
  const [productSearch, setProductSearch] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [successMessage, setSuccessMessage] = useState(null);

  const { recordMovement, isLoading: isSubmitting, error } = useRecordStockMovement();

  const filteredProducts = products.filter((product) => {
    const term = productSearch.trim().toLocaleLowerCase("he-IL");
    return !term || [product.name, product.sku, product.category]
      .some((value) => value.toLocaleLowerCase("he-IL").includes(term));
  });
  const selectedProductId = filteredProducts.some((product) => product._id === productId)
    ? productId
    : (filteredProducts[0]?._id ?? "");
  const selectedProduct = products.find((product) => product._id === selectedProductId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const type = activeTab === "in" ? "restock" : "withdrawal";
    // כמות מסומנת (signed): חיובית בהכנסה, שלילית בלקיחה - כמו ב-recordStockMovement בשרת
    const signedQuantity = activeTab === "in" ? Number(quantity) : -Number(quantity);

    const success = await recordMovement(selectedProductId, { type, quantity: signedQuantity, note });

    if (success) {
      setSuccessMessage("המלאי עודכן בהצלחה!");
      onSuccess(); // מרענן את רשימת המוצרים ברקע, בלי לסגור את המודאל
    }
  };

  return (
    // רקע כהה מאחורי המודאל
    <div className="modal-overlay">
      <div className="modal-box stock-movement__modal">
        <h2 className="modal-title">עדכון מלאי</h2>
        <p className="stock-movement__intro">בחרו מוצר והזינו את הכמות להוספה או להוצאה מהמלאי.</p>

        {successMessage ? (
          // אחרי הצלחה - מציגים רק את ההודעה, והיוזר סוגר בעצמו
          <div className="stock-movement__success">
            <p className="stock-movement__success-message">✔ {successMessage}</p>
            <Button label="סגור" variant="secondary" onClick={onClose} />
          </div>
        ) : (
          <>
            {/* טאבים למעבר בין הכנסה ללקיחה */}
            <div className="stock-movement__tabs">
              <button
                type="button"
                onClick={() => setActiveTab("in")}
                className={`stock-movement__tab ${activeTab === "in" ? "stock-movement__tab--active-in" : ""}`}
              >
                <span aria-hidden="true">＋</span> הכנסה למלאי
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("out")}
                className={`stock-movement__tab ${activeTab === "out" ? "stock-movement__tab--active-out" : ""}`}
              >
                <span aria-hidden="true">−</span> הוצאה מהמלאי
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <label className="stock-movement__label" htmlFor="movement-product-search">חיפוש מוצר</label>
              <input
                id="movement-product-search"
                type="search"
                placeholder="שם, מק״ט או קטגוריה"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="modal-input"
              />
              <label className="stock-movement__label" htmlFor="movement-product">מוצר</label>
              <select
                id="movement-product"
                value={selectedProductId}
                onChange={(e) => setProductId(e.target.value)}
                required
                disabled={!filteredProducts.length}
                className="modal-input"
              >
                {filteredProducts.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} · {product.sku}
                  </option>
                ))}
              </select>
              {filteredProducts.length === 0 && <p className="stock-movement__empty">לא נמצאו מוצרים תואמים לחיפוש.</p>}
              {selectedProduct && <div className="stock-movement__stock-summary">
                <span>מלאי נוכחי</span><strong>{selectedProduct.currentStock}</strong>
                <span>סף התראה</span><strong>{selectedProduct.lowStockThreshold}</strong>
              </div>}

              <input
                type="number"
                min="1"
                step="1"
                placeholder="כמות"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="modal-input"
              />

              <input
                type="text"
                placeholder="הערה (לא חובה)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="modal-input"
              />

              {/* הודעת שגיאה - למשל אם אין מספיק מלאי ללקיחה, או שגיאת רשת */}
              {error && <p className="stock-movement__error">{error}</p>}

              <div className="modal-actions">
                <Button
                  type="submit"
                  label={isSubmitting ? "מעדכן..." : "עדכן מלאי"}
                  variant="primary"
                  disabled={isSubmitting || !selectedProductId || !filteredProducts.length}
                  className="modal-actions__button"
                />
                <Button
                  type="button"
                  label="ביטול"
                  variant="secondary"
                  disabled={isSubmitting}
                  className="modal-actions__button"
                  onClick={onClose}
                />
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default StockMovementModal;
