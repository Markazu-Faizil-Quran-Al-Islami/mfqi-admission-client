// next/font/google is compiled away by Next.js at build time; under Vitest each family is a plain
// function that returns the class names a component reads.
type Font = { className: string; variable: string; style: { fontFamily: string } };

const font = (name: string) => (): Font => ({
  className: `font-${name}`,
  variable: `font-${name}-variable`,
  style: { fontFamily: name },
});

export const Amiri = font("amiri");
export const Anek_Bangla = font("anek-bangla");
export const Aref_Ruqaa = font("aref-ruqaa");
export const Noto_Naskh_Arabic = font("noto-naskh-arabic");
