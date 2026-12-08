// Button styles from the style guide:
//   primary   = blue, for the main action ("Book", "Sign in")
//   secondary = grey, for the other action ("Back to course")
//   outline   = white with a border ("New application")
//   danger    = white with red text ("Sign out", "Cancel booking")
type ButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
};

const colours = {
  primary: "bg-blue text-white",
  secondary: "bg-soft text-ink",
  outline: "bg-white text-ink border border-rule",
  danger: "bg-white text-red border border-rule",
};

export function Button({
  children,
  variant = "primary",
  type = "button",
  disabled,
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-button text-meta disabled:bg-rule disabled:text-muted flex h-12 w-full items-center justify-center gap-2 px-4 font-bold transition-[scale,background-color,color] duration-150 enabled:active:scale-[.97] disabled:border-transparent ${colours[variant]}`}
    >
      {children}
    </button>
  );
}
