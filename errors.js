// Tells our own server when something breaks on a page: the kind of error, where in our code, the page and the version,
// never its message nor who met it (kit errors.js; the privacy policy, section 2). In the pages' heads, before it, the
// kit's EARLY keeps what goes wrong until this has loaded.
import { errors } from '/kit/v0.21.1/src/errors.js';
// An address that isn't one of ours is the 404's, and somebody typed it: it isn't told.
const at = location.pathname.replace(/(index)?\.html$/, '');
const page = /^(\/de)?\/(privacy|terms|impressum|confirm|north-star\/|logos\/)?$/.test(at) ? at : '/404';
// The version is when Pages put the site up, which is what it says each page was last changed.
const put = new Date(document.lastModified);
const local = location.hostname === '127.0.0.1' && new URLSearchParams(location.search).get('api');
const to = local ? local + '/error' : 'https://api.atem-lab.com/error';
// Sent as the kit would send it, and kept in this page's memory: only after a yes does events.js say that this visitor met it.
const send = (r) => { (self.atemTold ||= []).push(r); return fetch(`${to}/atem-lab.com`, { method: 'POST', body: JSON.stringify(r), mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin', keepalive: true, signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined }); };
if (local || /(^|\.)atem-lab\.com$/.test(location.hostname)) errors({ app: 'atem-lab.com', version: isNaN(put) ? '' : put.toISOString().slice(0, 16) + 'Z', page, send }).watch();
