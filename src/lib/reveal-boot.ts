/**
 * Runs inline at the end of <body>, before any JavaScript bundle loads.
 * [data-reveal] elements start hidden (globals.css). Those already inside the first viewport are shown
 * here at first paint, without the fade: a fade on above-the-fold text holds back its paint (and the
 * page's LCP) until the transition ends, and on a first visit to home the blueprint intro covers it
 * anyway. The IntersectionObserver in SiteEffects still fades in everything below the fold on scroll. Each [data-reveal] element sets
 * suppressHydrationWarning because this script adds its class before React hydrates.
 */
export const revealBootScript = `(function(){try{var d=document.documentElement;if(!d.classList.contains("js"))return;var h=window.innerHeight,els=document.querySelectorAll("[data-reveal]");for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.top<h&&r.bottom>0)els[i].classList.add("is-visible","reveal-instant")}}catch(e){}})();`;
