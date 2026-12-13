type UiIconProps = {
  name: string;
  className?: string;
};

export function UiIcon({ name, className = "h-5 w-5" }: UiIconProps) {
  return (
    // Generated line icons are white on transparent. They stay white on both the dark bar and the red pill.
    <img
      src={`/icons/icon-${name}.png`}
      alt=""
      width={64}
      height={64}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
