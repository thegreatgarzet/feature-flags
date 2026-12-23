interface SwitchProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function Switch({ label, checked, disabled, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
    />
  );
}
