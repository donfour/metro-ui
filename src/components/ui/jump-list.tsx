"use client";
export function JumpList({
  letters,
  onJump,
}: {
  letters: string[];
  onJump: (letter: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-[2.5cqw] p-[5%] bg-white dark:bg-black">
      {Array.from("#abcdefghijklmnopqrstuvwxyz").map((c) => (
        <button
          key={c}
          disabled={!letters.includes(c)}
          onClick={() => onJump(c)}
          className="aspect-square flex items-end px-[2cqw] text-[10cqw] leading-tight bg-[var(--metro-accent,#1ba1e2)] text-white disabled:bg-neutral-500 disabled:opacity-40"
        >
          {c}
        </button>
      ))}
    </div>
  );
}
