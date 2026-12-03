/**
 * Public, locale-agnostic paths of the "tools for divers" section. Exported
 * for whoever wires the sitemap/nav, so the list lives next to the tools
 * rather than being retyped there.
 */
export const TOOL_PATHS = [
  '/tools',
  '/tools/tabel-co2-o2',
  '/tools/kalkulator-pemberat',
  '/tools/panduan-ukuran',
] as const;

export type ToolPath = (typeof TOOL_PATHS)[number];
