import * as React from "react";

type Props = { children: React.ReactNode };
type State = { hasError: boolean };

// Ошибка рендера гасит только обёрнутый раздел, остальная страница работает.
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Ошибка рендера:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="panel" role="alert">
        <p>Раздел не удалось отобразить.</p>
        <button className="btn" onClick={() => location.reload()}>
          Перезагрузить
        </button>
      </div>
    );
  }
}
