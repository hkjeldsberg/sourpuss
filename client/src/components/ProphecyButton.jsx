export default function ProphecyButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-sm italic text-[var(--color-muted-lavender)] hover:text-[var(--color-flour-gold)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 underline-offset-4 hover:underline"
    >
      Daily Bread Prophecy
    </button>
  );
}
