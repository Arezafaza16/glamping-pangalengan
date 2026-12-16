// Full-width photos (hero*, gallery*) also exist as an 800px "-800.webp" variant.
const HAS_SMALL = /\/images\/(hero|gallery)\d+\.webp$/;

/** URL of the 800px variant when one exists, for cards and thumbnails. */
export const thumb = (url: string) => (HAS_SMALL.test(url) ? url.replace(/\.webp$/, '-800.webp') : url);
