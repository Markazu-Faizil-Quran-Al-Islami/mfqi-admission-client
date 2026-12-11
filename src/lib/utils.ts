// Class merging. The default `cn` rules fit globals.css: font sizes, radii and the shadow use
// Tailwind's size names (text-xs…4xl, rounded-sm/md, shadow-md), and every other `text-*`,
// `bg-*` or `border-*` name is a color. tests/components/cn.test.ts checks the merges we rely on.
export { cn } from "cn";
