/* ============================================================
   Half price court hire — top banner + pop-up, on every page.

   Both are injected from here rather than written into nine
   HTML files, so the copy lives in one place. The old pop-up
   was markup inside index.html, which is why it only ever
   appeared on the home page.

   The banner teases the offer and sends people to the signup.
   It deliberately does NOT carry the code: if it did, nobody
   would need to hand over an email to get one.

   House rule: no hyphens, en dashes or em dashes in any copy
   below. The discount code keeps its hyphens, same exemption
   as a brand name.
   ============================================================ */
(function () {
    'use strict';

    /* HALF PRICE, ran 12 Oct to 16 Nov 2026. Code Padel-Logan-50, 50% off court
       hire, one booking per person, delivered by Klaviyo flow VRTrh6.

       WITHDRAWN 16 Nov 2026 at the club's request. Flow VRTrh6 was put back to
       draft in the same change, so the site is not promising a code the emails
       no longer send. The bar and pop-up code below is left intact rather than
       deleted: the club is considering a monthly membership draw in its place,
       and that would reuse the same furniture.

       If anything here goes live again, flip OFFER_LIVE and set the flow live
       together, never one without the other. */
    var OFFER_LIVE = false;
    if (!OFFER_LIVE) return;

    var COMPANY  = 'Ycnj4g';
    var REVISION = '2025-07-15';
    var LIST     = 'UrR45w';

    var BAR_KEY = 'pl_hp_bar_dismissed';
    var POP_KEY = 'pl_halfprice_popup_seen';  // new key again: 199 people dismissed the
                                              // free game pop-up and would never see this

    function get(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
    function set(k) { try { localStorage.setItem(k, '1'); } catch (e) {} }

    function track(source) {
        try {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ event: 'newsletter_signup', signup_source: source });
        } catch (e) {}
    }


    /* Fire an event on every submit, as well as subscribing.

       The welcome flow triggers on Added to List, so it only ever fires for
       someone genuinely new. Anyone already on the list who fills the form in
       again is silently updated and gets nothing back, which is exactly what
       happened to Steve and would happen to the other 315 people already
       subscribed. This event gives those people something to trigger on. */
    function requestedCode(source, email) {
        try {
            return fetch('https://a.klaviyo.com/client/events/?company_id=' + COMPANY, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'revision': REVISION },
                body: JSON.stringify({ data: { type: 'event', attributes: {
                    properties: { Source: source, Offer: 'Half Price' },
                    metric: { data: { type: 'metric', attributes: { name: 'Requested Discount Code' } } },
                    profile: { data: { type: 'profile', attributes: { email: email } } }
                } } })
            });
        } catch (e) {}
    }

    /* Shared subscribe call. `Signup Offer` is written to the profile,
       not just the subscription, because Klaviyo segments filter on
       profile properties. */
    function subscribe(email, source) {
        return fetch('https://a.klaviyo.com/client/subscriptions/?company_id=' + COMPANY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'revision': REVISION },
            body: JSON.stringify({
                data: {
                    type: 'subscription',
                    attributes: {
                        custom_source: source,
                        profile: { data: { type: 'profile', attributes: {
                            email: email,
                            properties: { 'Signup Offer': 'Half Price' },
                            subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } }
                        } } }
                    },
                    relationships: { list: { data: { type: 'list', id: LIST } } }
                }
            })
        }).then(function (res) {
            if (!res.ok) throw new Error('Klaviyo ' + res.status);
            /* Ties this browser to the profile, so a later booking click
               on /book-court can be attributed without them coming back
               through an email link first. */
            try {
                window.klaviyo = window.klaviyo || [];
                window.klaviyo.push(['identify', { email: email }]);
            } catch (e) {}
            return res;
        });
    }

    /* ── banner ─────────────────────────────────────────── */
    function banner() {
        if (get(BAR_KEY)) return;

        var bar = document.createElement('div');
        bar.className = 'plo-bar';
        bar.innerHTML =
            '<a class="plo-bar-link" href="/#newsletter">' +
                '<span>Half price court hire. Sign up for your code</span>' +
                '<span class="plo-bar-arrow" aria-hidden="true">&rarr;</span>' +
            '</a>' +
            '<button class="plo-bar-x" type="button" aria-label="Close offer banner">&times;</button>';

        document.body.insertBefore(bar, document.body.firstChild);
        document.documentElement.classList.add('has-plo-bar');

        bar.querySelector('.plo-bar-x').addEventListener('click', function () {
            bar.remove();
            document.documentElement.classList.remove('has-plo-bar');
            set(BAR_KEY);
        });
    }

    /* ── pop-up ─────────────────────────────────────────── */
    function popup() {
        if (get(POP_KEY)) return;

        /* Start the photo downloading now rather than when the card opens
           three seconds in. It was finishing last and became the page's
           Largest Contentful Paint at 7.3s on a phone. Warming it here
           rather than with a <link rel=preload> keeps the cost on people
           who will actually see it: anyone who dismissed it already
           returned above. */
        try { new Image().src = '/assets/img/popup-hero.jpg'; } catch (e) {}

        var wrap = document.createElement('div');
        wrap.className = 'plo-pop-overlay';
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        wrap.setAttribute('aria-label', 'Claim half price court hire at Padel Logan');
        wrap.innerHTML =
            '<div class="plo-pop">' +
                '<button class="plo-pop-x" type="button" aria-label="Close">&times;</button>' +
                '<div class="plo-pop-img">' +
                    '<img src="/assets/img/popup-hero.jpg" alt="Four players on court at Padel Logan">' +
                '</div>' +
                '<div class="plo-pop-body">' +
                    '<div class="plo-pop-eyebrow">Half price</div>' +
                    '<h2 class="plo-pop-title">Your court, half price</h2>' +
                    '<p class="plo-pop-sub">Pop your email in and we will send you a code for 50% off court hire. Four championship courts at Meadowbrook Golf Club, open 6:00am to 10:00pm.</p>' +
                    '<form class="plo-pop-form" novalidate>' +
                        '<input type="email" id="ploPopEmail" placeholder="Your email address" autocomplete="email" aria-label="Your email address" required>' +
                        '<button type="submit">Send me the code</button>' +
                        '<p class="plo-pop-err" role="alert">Sorry, something went wrong. Please try again.</p>' +
                    '</form>' +
                    '<p class="plo-pop-fine">One booking per person. No spam, unsubscribe anytime.</p>' +
                    '<div class="plo-pop-success">Check your inbox. Your code is on its way.</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(wrap);

        var panel   = wrap.querySelector('.plo-pop');
        var form    = wrap.querySelector('.plo-pop-form');
        var err     = wrap.querySelector('.plo-pop-err');
        var shown   = false;

        function open()  { if (shown || get(POP_KEY)) return; shown = true; wrap.classList.add('open'); }
        function close() { wrap.classList.remove('open'); set(POP_KEY); }

        /* 3 seconds, not 1: the page gets to paint first, so it reads as
           an offer rather than an ambush. Exit intent catches the rest. */
        setTimeout(open, 3000);
        document.addEventListener('mouseout', function (e) { if (e.clientY <= 0) open(); });

        wrap.querySelector('.plo-pop-x').addEventListener('click', close);
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && wrap.classList.contains('open')) close();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = form.querySelector('#ploPopEmail').value.trim();
            if (!email) return;
            var btn = form.querySelector('button');
            btn.disabled = true;
            btn.textContent = 'Sending…';
            err.style.display = 'none';

            subscribe(email, 'Padel Logan Website Popup').then(function () {
                requestedCode('Padel Logan Website Popup', email);
                track('popup');
                panel.classList.add('done');
                set(POP_KEY);
                setTimeout(close, 3200);
            }).catch(function (e2) {
                console.error('Pop-up signup failed:', e2);
                btn.disabled = false;
                btn.textContent = 'Send me the code';
                err.style.display = 'block';
            });
        });
    }

    function init() { banner(); popup(); }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
