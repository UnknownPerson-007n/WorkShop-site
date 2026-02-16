## Packages
(none needed)

## Notes
Fonts are loaded via existing Google Fonts link in client/index.html (Montserrat + Inter).
SEO: per-page title/meta/OG tags are set via a small Helmet-like component (no external deps).
Admin routes included: /admin/bookings and /admin/contacts (no auth enforced on frontend; backend should protect).
Booking date/time: UI constructs a JS Date from selected date + time slot and sends to api.bookings.create (z.coerce.date()).
