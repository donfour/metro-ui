"use client";
export function Toast({
  title,
  message,
  onClick,
}: {
  title: string;
  message: string;
  onClick?: () => void;
}) {
  return (
    <button
      role="status"
      className="block text-left w-full py-3 px-[5%] text-white bg-[var(--metro-accent,#1ba1e2)]"
      onClick={onClick}
    >
      <strong className="block truncate">{title}</strong>
      <span className="block truncate">{message}</span>
    </button>
  );
}
