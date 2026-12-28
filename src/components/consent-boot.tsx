import { CONSENT_COOKIE, consentCookiePattern } from "@/lib/tracking/consent";

/**
 * The cookie dialog is part of the page's HTML, so it shows with the first
 * paint instead of seconds later on a slow phone (it was the page's largest
 * element, so it also decided the loading time Google measures). This small
 * script covers the time before React has started:
 *
 * - A visitor who has already chosen never sees the dialog flash up.
 * - A tap on one of its buttons is remembered and the dialog goes away at
 *   once. ConsentBanner stores the choice, as always, when React is ready.
 *   Until then nothing is stored and nothing is tracked.
 *
 * Without JavaScript no choice can be stored and nothing is tracked, so the
 * dialog stays hidden.
 */
const SCRIPT = `(function(d){
var r=d.documentElement,m=d.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);
if(m&&new RegExp(${JSON.stringify(consentCookiePattern())}).test(decodeURIComponent(m[1])))r.dataset.consent="chosen";
d.addEventListener("click",function(e){
var b=e.target.closest&&e.target.closest("[data-consent-early] [data-consent-action]");
if(b){r.dataset.consentAction=b.dataset.consentAction;r.dataset.consent="chosen"}
});
})(document)`;

export function ConsentBoot() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <noscript>
        <style>{"[data-consent-early]{display:none!important}"}</style>
      </noscript>
    </>
  );
}
