## New page, in the requested order

1. **Hero:** “RCBA Certified Beekeepers School 2027,” using an existing bee photograph and a **Register Now** button that moves to the registration section.
2. **Quick facts:** Saturdays January 16, 23, 30 and February 6, 2027; optional make-up February 13; 8 AM–Noon, 16 classroom hours; Isothermal Community College; spring hands-on Field Day, date to be announced; $75 individual or $140 for two immediate family members.
3. **About the course:** 16 hours of intensive classroom sessions led by NC Certified, Journeyman, and Master beekeepers, plus a hands-on field day. Written certification exam on the last classroom day.
4. **What tuition includes:** checklist with all eight supplied benefits: one year of mentorship; follow-up hands-on labs; coordinated student handbook; student notes flash drive; shared files, resources and practice tests; information tote bag; beekeeping-item raffle; annual RCBA and NC State Beekeepers Association memberships.
5. **Register and Pay Online:** use the supplied introduction verbatim, then embed `https://pci.jotform.com/form/263347062995063`. Preserve Jotform's own appearance and payment flow. Add the specified new-tab fallback link below it.
6. **Closing:** use the supplied closing sentence and “Questions? Email rutherfordcountyncbeekeepers@gmail.com, Attn: Bee School,” with a clickable email link. No phone numbers.

## Technical details
- Add a separate school page and banner; do not repurpose the 2026 page or alter membership/payment links.
- Calculate the countdown against **`2027-01-16T13:00:00Z`**, equivalent to 8 AM Eastern in January, independently of the visitor's time zone. Update once per second, stop at zero, and clean up the timer when leaving the homepage.
- Embed the iframe at 100% width, without a border, titled **Bee School Registration Form**, with `allow="payment"`; minimum height **1400px desktop / 1800px mobile**.
- Use Jotform's supported iframe-height messaging to expand for the actual form content, including conditional fields and validation. Check the sender before accepting resize messages. Minimum heights alone are not sufficient to guarantee no clipping or nested scrolling.
- Preserve the existing GitHub Pages deployment setup, which already copies the built entry page to `404.html` for direct page navigation.

## Verification
- Add and run focused tests for the exact start instant, countdown units, nonnegative values, and transition from registration-open to in-session.
- Check desktop and mobile navigation, banner placement, readable text, keyboard controls, and Register Now positioning below the sticky header.
- Open the embedded form and exercise non-payment steps to check resizing, validation visibility, and the fallback link. Do not submit registration or make a real payment during testing; Square payment completion remains unverified unless explicitly authorized.
- Confirm the existing 2026 page and other pages are unchanged, and check direct access to the new address after deployment.
