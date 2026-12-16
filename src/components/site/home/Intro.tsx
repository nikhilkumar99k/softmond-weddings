/**
 * The first moment on the home page: two dark doors with the Softmond mark between them; they part to show the page.
 * Pure CSS (it ends even without JavaScript), shown once per visit: a tiny script marks later loads as "skip".
 * People who prefer reduced motion never see it (globals.css shortens every animation to nothing).
 * Nor do visitors from an ad or a campaign link (fbclid, gclid, utm_…) or inside the Instagram / Facebook app:
 * each ad tap opens a fresh in-app browser, so they would get the dark doors every time, before seeing anything.
 */
export default function Intro() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var d=document.documentElement,ad=/[?&](fbclid|gclid|utm_[a-z]+)=/.test(location.search)||/Instagram|FBAN|FBAV|FB_IAB/.test(navigator.userAgent);if(ad||sessionStorage.getItem('sm-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='skip'}else{sessionStorage.setItem('sm-intro','1');d.dataset.intro='play'}}catch(e){document.documentElement.dataset.intro='skip'}",
        }}
      />
      <div aria-hidden="true" className="sm-intro pointer-events-none fixed inset-0 z-[100]">
        <div className="sm-intro-door sm-intro-left absolute inset-y-0 left-0 w-1/2 border-r border-[#f1a532]/40 bg-[#171512]" />
        <div className="sm-intro-door sm-intro-right absolute inset-y-0 right-0 w-1/2 border-l border-[#f1a532]/40 bg-[#171512]" />
        <div className="sm-intro-mark absolute inset-0 flex flex-col items-center justify-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/mark-gold.png" alt="" width={84} height={84} className="h-[84px] w-[84px]" />
          <p className="font-ui text-[1.15rem] font-medium tracking-[-0.01em] text-[#ECE4D6]">
            Softmond <span className="font-normal text-[#9A9184]">Weddings</span>
          </p>
        </div>
      </div>
    </>
  );
}
