// Состояния экрана, общие для всех разделов.

export function Skeleton({ rows }: { rows: number }) {
  return (
    <div role="status" aria-label="Загрузка">
      <p className="hint">Загрузка...</p>
      <div className="menu-grid" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="panel state" role="alert">
      <p>{message}</p>
      <button className="btn" onClick={onRetry}>
        Повторить
      </button>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="hint state">{text}</p>;
}
