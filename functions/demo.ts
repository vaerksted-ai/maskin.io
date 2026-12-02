// Cloudflare Pages Function: /demo (demo booking link). Handler shared with /bookseb and /bookmagnus.
// The old exact-path Cloudflare rule only matched the bare /demo, so /demo?utm_source=x returned a 404 and sent no event.
import { bookingLink } from "./_lib/booking-link";

export const onRequest = bookingLink("https://calendar.app.google/aBHoDoBefTqvJCKM8");
