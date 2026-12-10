import movementTypeLabels from "./movementTypeLabels";
import "./css/MovementCard.css";

// כרטיס בודד שמציג תנועת מלאי אחת - משותף בין היסטוריה כללית (כל המוצרים) להיסטוריה של מוצר בודד
// כל שדה מוצג עם תווית (label) שמסבירה מה הוא, כדי שההיסטוריה תהיה קריאה ולא רק ערכים גולמיים
// props: movement, showProduct (האם להציג את שם/מק"ט המוצר - רלוונטי רק בהיסטוריה הכללית)
function MovementCard({ movement, showProduct = false }) {
  // כמות לפני התנועה = היתרה אחרי פחות השינוי החתום (quantity)
  const balanceBefore = movement.resultingBalance - movement.quantity;

  return (
    <article className="movement-card">
      <div className="movement-card__top">
        <div className="movement-card__identity">
          {showProduct && (
            <div className="movement-card__product">
              <strong>{movement.productId?.name ?? "מוצר נמחק"}</strong>
              <span>{movement.productId?.sku ?? "—"}</span>
            </div>
          )}
          <span className={`movement-card__type ${movement.quantity < 0 ? "movement-card__type--out" : "movement-card__type--in"}`}>
            {movementTypeLabels[movement.type] ?? movement.type}
          </span>
        </div>
        <div className="movement-card__change">
          <strong className={movement.quantity < 0 ? "movement-card__quantity--negative" : "movement-card__quantity--positive"}>
            {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
          </strong>
          <time dateTime={movement.date}>{new Date(movement.date).toLocaleString("he-IL")}</time>
        </div>
      </div>

      <div className="movement-card__details">
        <div className="movement-card__balance">
          <span>מלאי לפני</span><strong>{balanceBefore}</strong>
          <span aria-hidden="true">←</span>
          <span>מלאי אחרי</span><strong>{movement.resultingBalance}</strong>
        </div>
        <span className="movement-card__actor">
          בוצע על ידי {movement.performedBy?.username ?? movement.performedBy?.email ?? "—"}
        </span>
      </div>

      {movement.note && <p className="movement-card__note">{movement.note}</p>}
    </article>
  );
}

export default MovementCard;
