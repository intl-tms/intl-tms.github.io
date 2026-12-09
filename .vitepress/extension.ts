// Where the Extension is installed from: its Chrome Web Store listing.
//
// Every install link on the site reads this file. While Google reviews the
// Extension the listing does not open yet, so the site shows an "in review"
// notice instead. Once it is published, set `inChromeWebStore` to true and
// every "Add to Chrome" appears at once.
const chromeWebStoreId = 'cnapjcipohjhobjhkmigljjfkagjcbke';
const inChromeWebStore = false;

export const chromeWebStoreUrl = inChromeWebStore
  ? `https://chromewebstore.google.com/detail/${chromeWebStoreId}`
  : '';
