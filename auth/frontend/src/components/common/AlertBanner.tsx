export type AlertType = 'error' | 'success' | null;

interface AlertBannerProps {
  type: AlertType;
  message: string;
}

/** Replaces the original `#alertBanner` / `#alertMessage` + `showAlert(type, msg)` DOM manipulation. */
export function AlertBanner({ type, message }: AlertBannerProps) {
  return (
    <div className={`alert-banner${type ? ` ${type}` : ''}`} role="alert">
      <span>{message}</span>
    </div>
  );
}
