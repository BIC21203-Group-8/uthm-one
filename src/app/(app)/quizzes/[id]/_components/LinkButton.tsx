import Link from "next/link";

// A link that looks like <Button> from ~/shared/ui (a <button> can't go inside a link).
type LinkButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
};

const colours = {
  primary: "bg-blue text-white",
  secondary: "bg-soft text-ink",
};

export function LinkButton({
  href,
  children,
  variant = "primary",
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={`rounded-button text-meta flex h-12 w-full items-center justify-center gap-2 px-4 font-bold ${colours[variant]}`}
    >
      {children}
    </Link>
  );
}
