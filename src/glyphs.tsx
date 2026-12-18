import type { ReactNode } from "react";
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" fill="currentColor">
      {children}
    </svg>
  );
}
export const message = (
  <Glyph>
    <path
      fillRule="evenodd"
      d="M3 6H61V48H40L23 61V48H3ZM21 16v8h4v-8zm18 0v8h4v-8zM16 30Q32 48 48 30H43Q32 41 21 30z"
    />
  </Glyph>
);
export const mail = (
  <Glyph>
    <path d="M2 11H62L32 34ZM2 16L32 39L62 16V53H2Z" />
  </Glyph>
);
export const people = (
  <Glyph>
    <circle cx="32" cy="17" r="10" />
    <circle cx="11" cy="24" r="7" />
    <circle cx="53" cy="24" r="7" />
    <path d="M16 56V43a16 13 0 0 1 32 0V56ZM1 50V40q1-9 16-7-5 4-5 12v5zm62 0V40q-1-9-16-7 5 4 5 12v5z" />
  </Glyph>
);
export const headphones = (
  <Glyph>
    <path d="M4 34a28 28 0 0 1 56 0v13q0 8-10 8V32h5a23 23 0 0 0-46 0h5v23Q4 55 4 47ZM16 30h6v27h-6zM42 30h6v27h-6z" />
  </Glyph>
);
