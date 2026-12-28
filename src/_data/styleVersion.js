// The name of the stylesheet and scripts in every page (assets/css/site-<version>.css). It stays the same on purpose:
// a CSS or JS change then uploads one file in a minute, and visitors get it within about 10 minutes (htaccess.txt).
// Raise it (v2, v3 ...) only when new HTML and new CSS must arrive together, e.g. a new header or homepage layout:
// otherwise returning visitors can see the new page with the old styles once. Raising it re-uploads every page (about 15 minutes).
export default "v1";
