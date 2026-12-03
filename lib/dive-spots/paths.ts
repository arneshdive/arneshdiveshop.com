import { DIVE_SPOT_SLUGS } from './types';

export const DIVE_SPOT_INDEX_PATH = '/spot-diving';

/**
 * Unprefixed (default-locale) paths for the dive-spot directory: the index
 * plus one page per spot. Locale variants are derived with getPathname().
 */
export const DIVE_SPOT_PATHS: string[] = [
  DIVE_SPOT_INDEX_PATH,
  ...DIVE_SPOT_SLUGS.map((slug) => `${DIVE_SPOT_INDEX_PATH}/${slug}`),
];
