import { formatPrice } from "../rules";
import type { Drink, Order } from "../types";

const STATUS_LABELS: Record<Order["status"], string> = {
  open: "открыт",
  paid: "оплачен",
  cancelled: "отменён",
};

const timeFormat = new Intl.DateTimeFormat("ru", { hour: "2-digit", minute: "2-digit" });

type Props = {
  order: Order;
  drinks: readonly Drink[];
  limitReached: boolean;
  pending: boolean;
  onQuantity: (orderId: string, drinkId: string, quantity: number) => void;
  onPay: (orderId: string) => void;
  onCancel: (orderId: string) => void;
};

export function OrderCard(props: Props) {
  const { order, drinks, limitReached, pending, onQuantity, onPay, onCancel } = props;
  const isOpen = order.status === "open";

  // Кнопка «+» недоступна, если сервер заведомо откажет.
  const canAdd = (drinkId: string) =>
    !limitReached && (drinks.find((d) => d.id === drinkId)?.availablePortions ?? 0) > 0;

  return (
    <article className="order-card" aria-label={`Заказ ${order.id}`}>
      <header>
        <strong>
          {order.id} · {order.guestName}
        </strong>
        <span className={`status status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
      </header>
      <ul className="order-lines">
        {order.items.map((item) => (
          <li key={item.drinkId}>
            <span className="line-name">{item.drinkName}</span>
            {isOpen ? (
              <span className="stepper">
                <button
                  aria-label={`Убрать порцию: ${item.drinkName}`}
                  disabled={pending || (order.items.length === 1 && item.quantity === 1)}
                  onClick={() => onQuantity(order.id, item.drinkId, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  aria-label={`Добавить порцию: ${item.drinkName}`}
                  disabled={pending || !canAdd(item.drinkId)}
                  onClick={() => onQuantity(order.id, item.drinkId, item.quantity + 1)}
                >
                  +
                </button>
              </span>
            ) : (
              <span>× {item.quantity}</span>
            )}
            <span className="line-sum">{formatPrice(item.subtotal)}</span>
          </li>
        ))}
      </ul>
      <p className="order-total">
        <span>Итого</span>
        <strong>{formatPrice(order.total)}</strong>
      </p>
      {isOpen && (
        <>
          <p className={order.overdue ? "field-error" : "hint"}>
            {order.overdue ? "Просрочен: нужно было оплатить до " : "Оплатить до "}
            {timeFormat.format(new Date(order.dueAt))}
          </p>
          <div className="order-actions">
            <button className="btn" disabled={pending} onClick={() => onPay(order.id)}>
              Оплатить
            </button>
            <button className="btn secondary" disabled={pending} onClick={() => onCancel(order.id)}>
              Отменить
            </button>
          </div>
        </>
      )}
    </article>
  );
}
