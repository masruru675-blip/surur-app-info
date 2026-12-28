// Draws the QR code on the sample class's Invite screen, with the app's own QR maker. It opens the teachers page, as there is no real class behind it.
// Run from the repository root, with the app beside it:  node tools/qr-from-app.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const APP = path.resolve(process.env.SURUR_APP ?? '../surur'), qrcode = createRequire(APP + '/package.json')('qrcode-generator');
const { qrPath } = await import(APP + '/src/domain/class-link.ts');
const code = qrcode(0, 'M'); code.addData('https://surur.app/teachers'); code.make(); const n = code.getModuleCount();
fs.writeFileSync('assets/img/class-qr.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#121A33" d="${qrPath(n, (r, c) => code.isDark(r, c))}"/></svg>\n`);
