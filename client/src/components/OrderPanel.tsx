import { store, unpaidPortions, type State } from "../store/CoffeeShopStore";
import type { Order } from "../types";
import { OrderCard } from "./OrderCard";
import { EmptyState } from "./ScreenStates";

export function OrderPanel({ state, portionLimit }: { state: State; portionLimit: number | null }) {
  const mine = state.orders.filter((o) => o.guestId === state.guestId);
  const open = mine.filter((o) => o.status === "open");
  const closed = mine.filter((o) => o.status !== "open").reverse();
  const unpaid = unpaidPortions(state);

  const renderOrder = (order: Order) => (
    <OrderCard
      key={order.id}
      order={order}
      drinks={state.drinks}
      limitReached={portionLimit !== null && unpaid >= portionLimit}
      pending={state.pending}
      onQuantity={(orderId, drinkId, quantity) => void store.setQuantity(orderId, drinkId, quantity)}
      onPay={(id) => void store.payOrder(id)}
      onCancel={(id) => void store.cancelOrder(id)}
    />
  );

  return (
    <section className="panel" aria-label="Заказы гостя">
      <h2>Заказ</h2>
      {portionLimit !== null && (
        <p className="hint">
          Неоплаченных порций: {unpaid} из {portionLimit}
        </p>
      )}
      {open.length > 0 ? (
        open.map(renderOrder)
      ) : (
        <EmptyState text="Открытого заказа нет. Выберите напиток в меню и нажмите «В заказ»." />
      )}
      {closed.length > 0 && (
        <>
          <h3>История</h3>
          {closed.map(renderOrder)}
        </>
      )}
    </section>
  );
}
