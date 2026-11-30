// bfe-accounts-path - serves bucklerfamily.estate/accounts/ from the Pages project bucklerfamily-accounts.
// Deployed source of 26 Nov 2026, unchanged except the two lines marked SLOTNAV, which stamp the carousel bar
// ("16 of 59", prev/next) that the estate build stamps into every other slot page. Deploy as an ES module Worker
// with slotnav.mjs alongside. - Claude seat, Cedwyn flywheel 30 Nov 2026
import { withSlotNav } from './slotnav.mjs'; // SLOTNAV

const ORIGIN = "https://bucklerfamily-accounts.pages.dev";
export default {
 async fetch(request) {
  const incoming = new URL(request.url);
  if (incoming.pathname !== "/accounts" && !incoming.pathname.startsWith("/accounts/")) return new Response("Not found",{status:404});
  if (incoming.pathname === "/accounts") return Response.redirect(new URL("/accounts/"+incoming.search,incoming.origin),308);
  const upstream = new URL(ORIGIN);
  upstream.pathname = incoming.pathname.slice("/accounts".length) || "/";
  upstream.search = incoming.search;
  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host",incoming.host);
  headers.set("x-forwarded-prefix","/accounts");
  headers.delete("host");
  const init={method:request.method,headers,redirect:"manual"};
  if(request.method!=="GET"&&request.method!=="HEAD") init.body=request.body;
  const response=await fetch(new Request(upstream,init));
  const outHeaders=new Headers(response.headers);
  const location=outHeaders.get("location");
  if(location){try{const u=new URL(location,upstream);if(u.origin===ORIGIN)outHeaders.set("location","/accounts"+u.pathname+u.search+u.hash);}catch{}}
  outHeaders.set("x-bfe-path-app","accounts-v1");
  const out=new Response(response.body,{status:response.status,statusText:response.statusText,headers:outHeaders});
  return (upstream.pathname === "/" || upstream.pathname === "/index.html") ? withSlotNav(out, "accounts", request) : out; // SLOTNAV
 }
};
