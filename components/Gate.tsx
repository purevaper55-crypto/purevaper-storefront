// The 18+ check. Its words are in the page code; lib/client/gate.js opens it and moves the water.
const drops = "<i></i>".repeat(7);
const html = `<div class="g-l g-m" aria-hidden="true"></div><p class="g-n" aria-hidden="true">18+</p><div class="g-l g-w" aria-hidden="true">${drops}<p class="g-n">18+</p></div>
<img class="g-logo" src="/logo.webp" width="600" height="140" alt="Pure Vaper"><div class="g-t"><div><h2 id="gt" tabindex="-1" autofocus>You must be over 18 years old to access this website</h2><p>Products are intended for adults aged 18+ only.</p></div><div class="g-b"><button type="button" class="g-yes" data-gate="yes">I am over 18 years old</button><button type="button" class="g-no" data-gate="no">I am under 18 years old</button></div></div>`;
export const Gate = () => <dialog className="gate" aria-labelledby="gt" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
