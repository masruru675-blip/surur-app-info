// Made by tools/garden-from-app.cjs from the app's own garden: how beds fit, where each ayah stands, the plants, and the skins' colours. Do not edit by hand.
window.SururPlan = (function () {
'use strict';
const TAU = Math.PI * 2, REPEAT = 62;
function seededRandom(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const ROW_MOST = 12, WIDE_ROW = 24;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
function rowCost(weights, from, to, across, high, row, small) {
    let cost = 0;
    for (let k = from; k < to; k++) {
        const wide = (across * weights[k]) / row, thin = Math.min(wide, high);
        if (thin <= 1)
            return Infinity;
        const off = Math.log(wide / high);
        cost += off * off + (thin < small ? (small / thin - 1) * 6 : 0);
    }
    return cost;
}
function rowsFor(weights, w, h, gap, small) {
    const n = weights.length, all = sum(weights);
    let pick = { rows: [{ from: 0, to: n }], cost: Infinity };
    const tried = new Set();
    let count = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * h) / w))));
    while (!tried.has(count) && tried.size < 4) {
        tried.add(count);
        const usable = Math.max(1, h - gap * (count - 1));
        const best = new Array(n + 1).fill(Infinity), cut = new Array(n + 1).fill(0);
        best[0] = 0;
        for (let j = 1; j <= n; j++) {
            let row = 0;
            for (let i = j - 1; i >= Math.max(0, j - (w > h ? WIDE_ROW : ROW_MOST)); i--) {
                row += weights[i];
                const v = best[i] + rowCost(weights, i, j, w - gap * (j - i - 1), (usable * row) / all, row, small);
                if (v < best[j]) {
                    best[j] = v;
                    cut[j] = i;
                }
            }
        }
        if (best[n] === Infinity)
            break;
        const rows = [];
        for (let j = n; j > 0; j = cut[j])
            rows.unshift({ from: cut[j], to: j });
        const room = h - gap * (rows.length - 1);
        let cost = 0;
        for (const r of rows) {
            const row = sum(weights.slice(r.from, r.to));
            cost += rowCost(weights, r.from, r.to, w - gap * (r.to - r.from - 1), (room * row) / all, row, small);
        }
        if (cost < pick.cost)
            pick = { rows, cost };
        count = rows.length;
    }
    return pick;
}
function lineUp(sizes, other, gap, near) {
    const seams = (s) => { const out = []; let at = 0; for (let i = 0; i < s.length - 1; i++) {
        at += s[i];
        out.push(at + gap * i);
    } return out; };
    const marks = seams(other);
    for (let i = 0; i < sizes.length - 1; i++) {
        const at = seams(sizes)[i];
        let to = at, off = near;
        for (const m of marks)
            if (Math.abs(m - at) < off) {
                off = Math.abs(m - at);
                to = m;
            }
        const move = to - at;
        if (move !== 0 && sizes[i] + move > sizes[i] * 0.75 && sizes[i + 1] - move > sizes[i + 1] * 0.75) {
            sizes[i] = sizes[i] + move;
            sizes[i + 1] = sizes[i + 1] - move;
        }
    }
}
function fitGarden(ayahCounts, area, gap) {
    const n = ayahCounts.length;
    if (n === 0)
        return [];
    const small = Math.min(44, Math.sqrt((area.width * area.height) / n) * 0.6);
    const lengths = ayahCounts.map((c) => Math.pow(Math.max(1, c), 0.6));
    let chosen = null;
    for (const extra of [1.5, 3, 6, 12, 25, 60, 400]) {
        const weights = lengths.map((l) => l + extra), all = sum(weights);
        const { rows, cost } = rowsFor(weights, area.width, area.height, gap, small);
        const heights = rows.map((r) => ((area.height - gap * (rows.length - 1)) * sum(weights.slice(r.from, r.to))) / all);
        const widths = rows.map((r) => { const row = weights.slice(r.from, r.to), total = sum(row); return row.map((v) => ((area.width - gap * (row.length - 1)) * v) / total); });
        if (!chosen || cost < chosen.score)
            chosen = { heights, widths, score: cost };
        if (widths.every((ws, i) => ws.every((v) => Math.min(v, heights[i]) >= small && Math.max(v / heights[i], heights[i] / v) <= 2.2))) {
            chosen = { heights, widths, score: cost };
            break;
        }
    }
    const { heights, widths } = chosen, beds = [];
    for (let i = 1; i < widths.length; i++)
        lineUp(widths[i], widths[i - 1], gap, 9);
    let top = area.y;
    widths.forEach((row, i) => {
        let left = area.x;
        for (const width of row) {
            beds.push({ x: left, y: top, width, height: heights[i] });
            left += width + gap;
        }
        top += heights[i] + gap;
    });
    return beds;
}
const STAND = {
    orange: [1.8, 1.5, 3.2], olive: [1.95, 1.4, 2.45], cypress: [1.2, 2.05, 3.3], rose: [1.95, 1.35, 1.75], palm: [1.95, 1.65, 3.15],
};
const LARGEST = 52;
const PLANT_VARIANTS = 4;
function grove(surah, ayahCount, bed, kind) {
    const [wide, deep, tall] = STAND[kind], w = bed.width - 7, h = bed.height - 6;
    let rows = 1, size = 0;
    for (let n = 1; n <= ayahCount && n < 60; n++) {
        const most = Math.ceil(ayahCount / n);
        const r = Math.min(w / ((most - 1 + (n > 1 ? 0.5 : 0)) * wide + 2.1), h / ((n - 1) * deep + tall + 0.25));
        if (r > size + 1e-9) {
            size = r;
            rows = n;
        }
    }
    const r = Math.min(LARGEST, size), rise = (tall + 0.25) * r;
    const step = rows > 1 ? Math.min((h - rise) / (rows - 1), r * deep * 1.5) : 0;
    const first = bed.y + 3 + tall * r + (h - rise - step * (rows - 1)) / 2;
    const random = seededRandom(surah * 1000), plants = [];
    for (let row = 0; row < rows; row++) {
        const count = Math.floor((ayahCount * (row + 1)) / rows) - Math.floor((ayahCount * row) / rows);
        const cell = w / (count + (rows > 1 ? 0.5 : 0)), shift = row % 2 ? cell * 0.5 : 0;
        for (let i = 0; i < count; i++) {
            plants.push({
                index: plants.length, row, r: r * (0.88 + random() * 0.2),
                x: bed.x + 3.5 + shift + (i + 0.5) * cell + (random() - 0.5) * Math.max(0, Math.min(cell - r * 1.6, r * 0.5)) * 0.6,
                y: first + row * step, variant: Math.floor(random() * PLANT_VARIANTS),
            });
        }
    }
    return plants;
}
"use strict";
const oval = (b, x, y, rx, ry) => b.addOval({ x: x - rx, y: y - ry, width: rx * 2, height: ry * 2 });
function frond(b, x, y, tx, ty, bend, w) {
    const mx = (x + tx) / 2, my = (y + ty) / 2 - bend;
    b.moveTo(x, y);
    b.quadTo(mx, my - w, tx, ty);
    b.quadTo(mx, my + w, x, y);
    b.close();
}
const DRAW = {
    orange(L, a, seed, s) {
        const R = seededRandom(seed), lean = (R() - 0.5) * 0.24, cy = -1.78 * s, t = L.get(1, a.trunk);
        t.moveTo(-0.19, 0);
        t.quadTo(-0.08, -0.6 * s, lean - 0.11, -1.2 * s);
        t.lineTo(lean + 0.11, -1.2 * s);
        t.quadTo(0.1, -0.6 * s, 0.2, 0);
        t.close();
        const lobes = (rank, color, alpha, n, out, r, side) => {
            for (let i = 0; i < n; i++) {
                const q = (i / n) * TAU + seed * 0.7 + rank, m = 0.88 + R() * 0.24;
                L.get(rank, color, alpha).addCircle(lean + side + Math.cos(q) * out * s, cy + side * 1.1 + Math.sin(q) * out * 0.86 * s, r * m * s);
            }
        };
        lobes(3, a.leaves[2], 1, 8, 0.66, 0.48, 0.03);
        L.get(3, a.leaves[2]).addCircle(lean, cy, 0.7 * s);
        lobes(4, a.leaves[0], 1, 7, 0.5, 0.4, -0.07);
        lobes(5, a.leaves[1], a.leafy ? 0.55 : 0.9, 5, 0.3, a.leafy ? 0.24 : 0.28, -0.26);
        if (!a.leafy)
            return;
        const leaf = (rank, color, n, side, out) => {
            for (let i = 0; i < n; i++) {
                const q = R() * TAU, d = Math.sqrt(R()) * out, k = (0.09 + R() * 0.05) * s;
                oval(L.get(rank, color, 0.9), lean + side + Math.cos(q) * d * s, cy + side * 1.1 + Math.sin(q) * d * 0.86 * s, k * 1.35, k * 0.8);
            }
        };
        leaf(6, a.leaves[2], 11, 0.2, 0.72);
        leaf(7, a.leaves[1], 17, -0.2, 0.74);
        for (let i = 0; i < 13; i++) {
            const q = (i / 13) * TAU + R() * 0.4, k = (0.1 + R() * 0.05) * s;
            oval(L.get(2, a.leaves[i % 3 ? 2 : 0]), lean + Math.cos(q) * 1.13 * s, cy + Math.sin(q) * 1.02 * s, k * 1.2, k);
        }
    },
    olive(L, a, seed, s) {
        const R = seededRandom(seed), lean = (R() - 0.5) * 0.3, top = -1.05 * s, t = L.get(1, a.trunk, 1, 0.17);
        t.moveTo(-0.05, 0);
        t.quadTo(-0.02 + lean, -0.5 * s, -0.42 * s + lean, top);
        t.moveTo(0.05, 0);
        t.quadTo(0.1 + lean, -0.5 * s, 0.4 * s + lean, top - 0.1);
        for (let i = 0; i < 9; i++) {
            const q = (i / 9) * TAU + seed, d = i === 8 ? 0 : 1;
            oval(L.get(3, a.leaves[i % 3 ? 0 : 2]), lean + Math.cos(q) * 0.72 * s * d, -1.72 * s + Math.sin(q) * 0.42 * s * d, (0.4 + R() * 0.14) * s, (0.3 + R() * 0.1) * s);
        }
        for (let i = 0; i < 7; i++) {
            const q = R() * TAU, d = Math.sqrt(R());
            oval(L.get(4, a.leaves[1], 0.85), lean + Math.cos(q) * 0.75 * s * d - 0.08, -1.82 * s + Math.sin(q) * 0.42 * s * d, 0.24 * s, 0.13 * s);
        }
    },
    cypress(L, a, seed, s) {
        const h = 3.25 * s, w = 0.56 * s, bend = (((seed * 7) % 5) - 2) * 0.03, foot = -0.28 * s;
        L.get(1, a.trunk).addRect({ x: -0.09, y: -0.4 * s, width: 0.18, height: 0.4 * s });
        const flame = (b, o, k, top) => {
            b.moveTo(bend + o, -h * top);
            b.quadTo(w * k * 1.18 + o, -h * 0.52, w * k * 0.82 + o, foot - 0.12);
            b.quadTo(o, foot + 0.16, -w * k * 0.82 + o, foot - 0.12);
            b.quadTo(-w * k * 1.18 + o, -h * 0.52, bend + o, -h * top);
            b.close();
        };
        flame(L.get(3, a.leaves[2]), 0, 1, 1);
        flame(L.get(4, a.leaves[0]), -w * 0.16, 0.74, 0.95);
        flame(L.get(5, a.leaves[1]), -w * 0.36, 0.36, 0.84);
    },
    rose(L, a, seed, s) {
        const R = seededRandom(seed);
        for (let i = 0; i < 8; i++) {
            const q = (Math.PI * i) / 7;
            oval(L.get(3, a.leaves[i % 3]), Math.cos(q) * 0.8 * s, -0.42 * s - Math.sin(q) * 0.72 * s, (0.42 + R() * 0.1) * s, (0.38 + R() * 0.08) * s);
        }
        oval(L.get(4, a.leaves[0]), 0, -0.62 * s, 0.72 * s, 0.55 * s);
        oval(L.get(5, a.leaves[1], 0.75), -0.25 * s, -0.85 * s, 0.38 * s, 0.24 * s);
        for (let i = 0, n = 5; i < n; i++) {
            const q = i * 2.4 + seed, d = i ? 0.62 : 0.1, x = Math.cos(q) * 0.98 * d * s, y = -0.86 * s + Math.sin(q) * 0.72 * d * s, k = (0.25 + R() * 0.06) * s, c = (seed + i) % 2;
            L.get(8, a.leaves[c ? 0 : 2]).addCircle(x, y, k);
            L.get(8.5, a.leaves[1], 0.9).addCircle(x - k * 0.12, y - k * 0.14, k * 0.62);
            L.get(9, a.leaves[2], 0.6).addCircle(x - k * 0.06, y - k * 0.05, k * 0.27);
        }
    },
    palm(L, a, seed, s) {
        const R = seededRandom(seed), tx = (R() - 0.5) * 0.7, ty = -2.25 * s, t = L.get(1, a.trunk);
        t.moveTo(-0.15, 0);
        t.quadTo(-0.06, -1.1 * s, tx - 0.07, ty);
        t.lineTo(tx + 0.08, ty);
        t.quadTo(0.1, -1.1 * s, 0.16, 0);
        t.close();
        for (let i = 0; i < 9; i++) {
            const u = i / 8, q = Math.PI * (1.12 - u * 1.24), len = (1.18 + R() * 0.16) * s, side = Math.abs(Math.cos(q));
            frond(L.get(i % 2 ? 4 : 3, a.leaves[i % 2 ? 0 : 2]), tx, ty, tx + Math.cos(q) * len, ty - Math.sin(q) * len * 0.72 + 0.34 * s * side, 0.3 * s * side, 0.26 * s);
        }
        for (const k of [-0.62, 0.1, 0.7])
            frond(L.get(5, a.leaves[1]), tx, ty, tx + k * 0.95 * s, ty - (0.62 - Math.abs(k) * 0.45) * s, 0.14 * s, 0.17 * s);
    },
};
const SKIN_GARDENS = Object.freeze({
    qiyam: {
        day: { path: '#E0E5F0', soil: '#F3F6FC', soilEdge: '#B4BEDA', trunk: '#6E5F62', leaves: ['#B9C6E4', '#D6DFF2', '#97A7CF'], fresh: ['#1F3FA8', '#4468D6', '#142B78'],
            shadow: { color: '#1E2A4A', opacity: 0.22, offset: 0.5, length: 1.15 }, light: '#FFE08A', due: '#A07A2C', lamp: '#D9A94A', falling: '#FFFFFF' },
        night: { path: '#1A2036', soil: '#1B2440', soilEdge: '#39466F', trunk: '#A99CB4', leaves: ['#46537F', '#5F6E9C', '#2E3A62'], fresh: ['#7393E6', '#D3E0FF', '#2C479E'],
            shadow: { color: '#000000', opacity: 0.28, offset: 0.25, length: 1 }, light: '#FF9A30', due: '#D3AA5D', lamp: '#EBCB86', falling: null, leafy: true },
        plant: 'orange', corner: 12,
    },
    riwaya: {
        day: { path: '#EADFCB', soil: '#FAF2E2', soilEdge: '#CDB690', trunk: '#6B4A38', leaves: ['#E3C3A8', '#F0DAC5', '#CBA688'], fresh: ['#A8401F', '#D0653C', '#7A2A12'],
            shadow: { color: '#5A3220', opacity: 0.22, offset: 0.6, length: 1.2 }, light: '#FFDF9A', due: '#8E4329', lamp: '#C2603F', falling: '#FFF9EC' },
        night: { path: '#1B1511', soil: '#2E221A', soilEdge: '#5A4433', trunk: '#A5836A', leaves: ['#76594A', '#8F6F5D', '#5B4335'], fresh: ['#D9683C', '#F39A70', '#A84822'],
            shadow: { color: '#000000', opacity: 0.28, offset: 0.25, length: 1 }, light: '#F0943C', due: '#EBB194', lamp: '#EBB194', falling: null },
        plant: 'olive', corner: 10,
    },
    hajar: {
        day: { path: '#DBDBD6', soil: '#F4F4F0', soilEdge: '#B2B3AC', trunk: '#5A554C', leaves: ['#C3C9CC', '#DCE0E2', '#A5ADB1'], fresh: ['#2B3640', '#53626E', '#161E25'],
            shadow: { color: '#23272B', opacity: 0.24, offset: 1, length: 1.1 }, light: '#FFE9AE', due: '#8A6A2A', lamp: '#B98A2E', falling: null },
        night: { path: '#131518', soil: '#22262A', soilEdge: '#484E54', trunk: '#918A7C', leaves: ['#5A636B', '#707B84', '#454D54'], fresh: ['#C9D3DA', '#EDF2F5', '#98A5AE'],
            shadow: { color: '#000000', opacity: 0.28, offset: 0.25, length: 1 }, light: '#E89A2E', due: '#D9BE85', lamp: '#D9BE85', falling: null },
        plant: 'cypress', corner: 7,
    },
    ward: {
        day: { path: '#EFDDE3', soil: '#FCF2F5', soilEdge: '#D5B6C1', trunk: '#6B4553', leaves: ['#E9C4D3', '#F5DFE8', '#D3A3B7'], fresh: ['#A32A5E', '#D45A8C', '#731A40'],
            shadow: { color: '#4A2338', opacity: 0.17, offset: 0.4, length: 1.1 }, light: '#FFE8B8', due: '#803354', lamp: '#D88A4E', falling: '#E391AC' },
        night: { path: '#1A1116', soil: '#2C1D26', soilEdge: '#5A3E4D', trunk: '#9A7482', leaves: ['#755163', '#8E667A', '#5A3D4B'], fresh: ['#E0588F', '#F892B9', '#AB3868'],
            shadow: { color: '#000000', opacity: 0.28, offset: 0.25, length: 1 }, light: '#F58A4C', due: '#F0B3CB', lamp: '#F0B27A', falling: null },
        plant: 'rose', corner: 15,
    },
    bahr: {
        day: { path: '#D6E6E7', soil: '#F0F8F8', soilEdge: '#A6C7CA', trunk: '#8A7256', leaves: ['#ABD0D3', '#CFE6E7', '#89B6BA'], fresh: ['#0B6272', '#2F95A3', '#064450'],
            shadow: { color: '#123F4A', opacity: 0.2, offset: 0.5, length: 1.1 }, light: '#FFECAA', due: '#8A6C2E', lamp: '#D9A94A', falling: null },
        night: { path: '#0B1417', soil: '#13282E', soilEdge: '#2F5059', trunk: '#A08D6E', leaves: ['#3B646E', '#4D7C87', '#2B4D56'], fresh: ['#2FB0BF', '#78DCE4', '#1C8290'],
            shadow: { color: '#000000', opacity: 0.28, offset: 0.25, length: 1 }, light: '#F2A23C', due: '#D3AA5D', lamp: '#F0CB84', falling: null },
        plant: 'palm', corner: 13,
    },
});
"use strict";
function lattice(p, kind) {
    const c = REPEAT / 2, r = c;
    const ring = (x, y, n, at, turn = -Math.PI / 2) => {
        for (let i = 0; i < n; i++) {
            const q = turn + (i / n) * Math.PI * 2, d = at(i) * r;
            if (i === 0)
                p.moveTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
            else
                p.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
        }
        p.close();
    };
    for (const [x, y] of [[c, c], [-c, c], [c * 3, c], [c, -c], [c, c * 3], [0, 0], [REPEAT, 0], [0, REPEAT], [REPEAT, REPEAT]]) {
        const main = Math.abs(x % REPEAT) === c;
        if (kind === 'orange') {
            if (main) {
                ring(x, y, 16, (i) => (i % 2 ? 0.765 : 1));
                ring(x, y, 16, (i) => (i % 2 ? 0.3 : 0.5));
            }
        }
        else if (kind === 'olive') {
            if (main) {
                ring(x, y, 16, (i) => (i % 2 ? 0.765 : 1));
                ring(x, y, 4, () => 0.54);
                ring(x, y, 4, () => 0.54, -Math.PI / 4);
            }
        }
        else if (kind === 'cypress') {
            ring(x, y, 6, () => 0.6);
            if (main)
                ring(x, y, 6, () => 0.3);
        }
        else if (kind === 'rose') {
            p.addCircle(x, y, r * 0.24);
            for (let i = 0; i < 6; i++) {
                const q = (i / 6) * Math.PI * 2;
                p.addCircle(x + Math.cos(q) * r * 0.4, y + Math.sin(q) * r * 0.4, r * 0.24);
            }
        }
    }
    if (kind === 'palm')
        for (let row = -1; row < 5; row++)
            for (let i = -1; i < 3; i++) {
                const x = (i + (row % 2 ? 0.5 : 0)) * REPEAT, y = (row * REPEAT) / 4, w = REPEAT / 2;
                p.moveTo(x, y);
                p.quadTo(x + w / 2, y - 9, x + w, y);
                p.quadTo(x + w * 1.5, y + 9, x + w * 2, y);
            }
}
"use strict";
function bird(p, up) {
    p.moveTo(0.75, -0.02);
    p.quadTo(0.4, -0.2, 0.12, -0.12);
    p.quadTo(-0.05, up * 0.75 - 0.32, -0.55, up * 1.35 - 0.1);
    p.quadTo(-0.3, up * 0.4, -0.35, 0.03);
    p.lineTo(-1, 0.12);
    p.lineTo(-0.95, 0.24);
    p.quadTo(-0.2, 0.3, 0.1, 0.14);
    p.quadTo(0.2, up * 0.5 + 0.2, 0.05, up * 1.15 + 0.1);
    p.quadTo(0.42, up * 0.6 + 0.02, 0.42, 0.08);
    p.quadTo(0.6, 0.08, 0.75, -0.02);
    p.close();
}
function quarterCuts(ayahCounts) {
    const n = ayahCounts.length, weights = ayahCounts.map((c) => Math.pow(Math.max(1, c), 0.6) + 4), all = weights.reduce((a, b) => a + b, 0), cuts = [0];
    let sum = 0;
    for (let i = 0; i < n && cuts.length < 4; i++) {
        sum += weights[i];
        const left = n - i - 1, parts = 4 - cuts.length;
        if (left === parts || (sum >= (all * cuts.length) / 4 && left > parts))
            cuts.push(i + 1);
    }
    return [...cuts, n];
}
const setOff = (to, width, height) => Math.min(1, Math.hypot(to.x + to.width / 2 - width / 2, to.y + to.height / 2 - height / 2) / Math.hypot(width, height));
function travel(near, far, late, m) {
    const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2);
    const l = late * 0.12, size = ease((m - l * 0.5) / 0.62), way = ease((m - 0.1 - l) / (0.9 - l)), dip = 1 - 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, m)));
    const width = (near.width + (far.width - near.width) * size) * dip, height = (near.height + (far.height - near.height) * size) * dip;
    const nx = near.x + near.width / 2, ny = near.y + near.height / 2;
    return { x: nx + (far.x + far.width / 2 - nx) * way - width / 2, y: ny + (far.y + far.height / 2 - ny) * way - height / 2, width, height, size, dip };
}
return { fitGarden, grove, seededRandom, DRAW, SKINS: SKIN_GARDENS, lattice, bird, quarterCuts, setOff, travel, REPEAT };
})();
