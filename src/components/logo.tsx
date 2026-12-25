export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#431c54" />
      <circle cx="24" cy="24" r="18.5" fill="none" stroke="#c9d1d4" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="5" fill="#f7bd1e" />
      <circle cx="24" cy="12.6" r="4.4" fill="#e4573d" />
      <circle cx="33.9" cy="18.3" r="4.4" fill="#f3f6f2" />
      <circle cx="33.9" cy="29.7" r="4.4" fill="#5fb274" />
      <circle cx="24" cy="35.4" r="4.4" fill="#d99a4e" />
      <circle cx="14.1" cy="29.7" r="4.4" fill="#f3f6f2" />
      <circle cx="14.1" cy="18.3" r="4.4" fill="#5fb274" />
    </svg>
  );
}
