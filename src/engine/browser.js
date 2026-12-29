// engine/browser.js — THE single source of truth for the automated browser's identity.
// Consumed two ways, exactly like engine/login.js:
//   1. require()'d by the main process (license-cap check, elastic checker).
//   2. Interpolated VERBATIM into spawned child templates (pool worker, logout sweeper) via
//      ${BROWSER_IDENTITY_SRC}; the guarded export at the bottom is harmless there.
// Do NOT add a second copy of this logic anywhere — every browser.newContext in BUU gets its
// identity from buuBrowserIdentity() here.
//
// WHY THIS EXISTS (Matthew + WorkWave, 2026-12-29): PestPac now signs in through WorkWave ID
// (Amazon Cognito adaptive auth), which was rejecting BUU's logins as automated. WorkWave
// (Joe, CSM) reviewed what BUU does and authorized BUU to get past the automation check for
// this account until WorkWave ships a supported bypass (email on file; account note pending).
// The old code set a hard-coded "Chrome/126" User-Agent while the real headless Chromium sent
// Sec-CH-UA "Chromium";v="147" — a self-contradiction no real Chrome produces, and an obvious
// automation tell. This presents one CONSISTENT ordinary-Chrome identity instead:
//   - a Chrome-branded UA whose major version is the REAL bundled Chromium's (derived at
//     runtime from browser.version(), so it never drifts on a Chromium upgrade),
//   - Sec-CH-UA request headers + navigator.userAgentData that match that same version,
//   - navigator.webdriver = false.
// buuBrowserIdentity is PURE (no Playwright): it just returns the context options + an init
// script string. Each caller does: const id = buuBrowserIdentity(browser.version());
// const ctx = await browser.newContext({ userAgent: id.userAgent, extraHTTPHeaders: id.extraHTTPHeaders });
// await ctx.addInitScript(id.initScript); const page = await ctx.newPage();
function buuBrowserIdentity(browserVersion){
  // browser.version() looks like "147.0.7727.15"; fall back to a sane modern major if unknown.
  var major = String(browserVersion || '').split('.')[0];
  if(!/^\d+$/.test(major)) major = '131';
  var ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/' + major + '.0.0.0 Safari/537.36';
  // Sec-CH-UA brands, consistent with the UA major. The greased "Not?A_Brand" entry matches
  // Chrome's current format closely enough; the point is UA-major == brand-version consistency.
  var brandsHeader = '"Chromium";v="' + major + '", "Google Chrome";v="' + major + '", "Not?A_Brand";v="24"';
  var extraHTTPHeaders = {
    'sec-ch-ua': brandsHeader,
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"'
  };
  // Runs before any page script, in the page context. Overrides the three JS-visible tells so
  // navigator.userAgent / navigator.userAgentData / navigator.webdriver all agree with the
  // headers above. Built as an IIFE string with the major baked in (addInitScript takes a string).
  var initScript = '(' + (function(M){
    try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: function(){ return false; }, configurable: true }); } catch(e){}
    try {
      var brands = [
        { brand: 'Chromium', version: M },
        { brand: 'Google Chrome', version: M },
        { brand: 'Not?A_Brand', version: '24' }
      ];
      var full = [
        { brand: 'Chromium', version: M + '.0.0.0' },
        { brand: 'Google Chrome', version: M + '.0.0.0' },
        { brand: 'Not?A_Brand', version: '24.0.0.0' }
      ];
      var data = {
        brands: brands, mobile: false, platform: 'Windows',
        getHighEntropyValues: function(){ return Promise.resolve({
          architecture: 'x86', bitness: '64', brands: brands, fullVersionList: full,
          mobile: false, model: '', platform: 'Windows', platformVersion: '10.0.0',
          uaFullVersion: M + '.0.0.0'
        }); },
        toJSON: function(){ return { brands: brands, mobile: false, platform: 'Windows' }; }
      };
      Object.defineProperty(Navigator.prototype, 'userAgentData', { get: function(){ return data; }, configurable: true });
    } catch(e){}
  }).toString() + ')(' + JSON.stringify(major) + ')';
  return { userAgent: ua, extraHTTPHeaders: extraHTTPHeaders, initScript: initScript };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buuBrowserIdentity };
}
