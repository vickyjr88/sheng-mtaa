// AdSense, loaded once the page has finished loading and the browser is
// idle, so ad code never competes with the first paint or with the app
// starting up. Ad slots queued before then (window.adsbygoogle.push) are
// filled as soon as the script arrives; Auto ads still run.
//
// index.html keeps <meta name="google-adsense-account">, which is how
// AdSense verifies the site now that the script is not in the HTML.
const AD_CLIENT = 'ca-pub-7584137573418930'

let started = false

export function loadAdsWhenIdle() {
  if (!import.meta.env.PROD || started) return
  started = true

  const inject = () => {
    const script = document.createElement('script')
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`
    document.head.appendChild(script)
  }
  const whenIdle = () =>
    'requestIdleCallback' in window ? window.requestIdleCallback(inject, { timeout: 4000 }) : setTimeout(inject, 2000)

  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
