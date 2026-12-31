// 01-base.js: pena, bentuk kepala, badan, muka, topi. Asal: toon.ts dari github.com/mromidev/claude-animated-shorts (MIT), tipe TypeScript-nya dibuang
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>k === "none" ? k : lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "atas":
            p.ell(lx, ey - 2.4 * u, 4.6 * u, 5.4 * u, INK, 0);
            p.ell(lx - 1.4 * u, ey - 4.6 * u, 1.5 * u, 1.7 * u, "#ffffff", 0);
            p.arc(x, ey + 1.5 * u, 8.5 * u, 4 * u, 25, 155, 2.4 * u);
            break;
        case "none":
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        if (!F.brow) continue;
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow || [0, 0];
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
// 02-office.js: pemeran "Freekitiew": hero kantoran, OB, satpam, benang, efek gerak
// ===== Cast "Freekitiew" (nyambung ke toonbase.js). Ruang desain 1000x1000, telapak di y=975, tengah x=500 =====
const CIP = "#f0e2bd", CIPS = [0.8, 0.72, 0.72], CUFF = "#e6d2a0", HP = "#343846", HPD = "#1f212b", MAR = "#8c2231", MARH = "#a93143", MAG = "#e0247f", MAGH = "#f4569f",
  LIP = "#33102a", FSK = "#f3c9a0", HSK = "#ffd9b3", SHIRT = "#6fa3dc", TIE = "#df3a3a", HAIR = "#3b2a33", PANT = "#2c3047", HPANT = "#38415f";
const R2 = rad;
/** gambar dengan pivot, rotasi (derajat), skala, geser */
export const withT = (p, cx, cy, deg, sx, sy, fn, dx = 0, dy = 0) => { const g = p.g; g.save(); g.translate(cx + dx, cy + dy); g.rotate(R2(deg)); g.scale(sx, sy); g.translate(-cx, -cy); fn(); g.restore(); };
const limb = (p, a, k, b, w, col, ol = 9) => { p.ol = ol; p.line(k ? curve(a, k, b, 14) : [a, b], col, w); };
const hand = (p, x, y, col, r = 17) => { p.ell(x, y, r, r * 0.95, col, 8); };
const shoe = (p, x, y, dir = 1, rot = 0, col = "#23222e") => withT(p, x, y, rot, 1, 1, () => { p.poly([...ellPts(x + dir * 12, y - 10, 34, 17, 180, 360), [x + dir * 12 + 34, y + 4], [x + dir * 12 - 34, y + 4]], col, 8); p.stroke([[x + dir * 12 - 30, y + 2], [x + dir * 12 + 30, y + 2]], 5, "#d9d5cc"); });
/** pita/kain dari garis tengah, melebar w0 -> w1 */
const ribbon = (p, pts, w0, w1, col, ol = 8) => {
  const L = [], R = [], n = pts.length - 1;
  pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / n) / 2; L.push([q[0] - dy / l * w, q[1] + dx / l * w]); R.push([q[0] + dy / l * w, q[1] - dx / l * w]); });
  p.poly([...L, ...R.reverse()], col, ol);
};
const flow = (x, y, dx, dy, n, amp, ph) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(ph - i * 0.8) * amp * k; o.push([x + dx * k + (dy ? s * Math.abs(dy) / (Math.abs(dx) + Math.abs(dy)) : 0), y + dy * k + s * Math.abs(dx) / (Math.abs(dx) + Math.abs(dy) + 1) + 0.0 * i]); } return o; };

export const yarn2D = (p, x, y, r, col, tail = null) => {
  if (tail) { p.stroke(tail, 15); p.stroke(tail, 7, col); }
  const c = ellPts(x, y, r, r); p.shadedFill(c, col, mul(col, [0.62, 0.5, 0.66]), R2(-120), r);
  p.clip(c, () => { const d = mul(col, [0.66, 0.5, 0.62]);
    for (let i = -3; i <= 3; i++) { p.arc(x - r * 1.1, y + i * r * 0.13 + r * 0.5, r * 1.7, r * 1.2, -80, 10, 2.8, d); }
    for (let i = 0; i < 5; i++) p.arc(x + r * 1.0, y + r * 0.9, r * (0.75 + i * 0.14), r * (0.8 + i * 0.14), 170, 280, 2.8, d); });
  p.poly(c, null, 9);
};

/** bibir gelap kecil, sedikit miring; terbuka = satu gigi nongol */
const lips = (p, x, y, s, open = 0) => withT(p, x, y, -5, 1, 1, () => {
  const d = open * 26;
  if (open) { p.ell(x, y + d * 0.55, 19 * s, 6 + d * 0.62, "#2a0a18", 0); p.poly(rrect(x - 3 * s, y - 1, x + 10 * s, y + 15 * s, 3), "#fffdf2", 4); }
  p.poly([...curve([x - 27 * s, y + 1], [x - 12 * s, y - 8 * s], [x, y - 4 * s], 7), ...curve([x, y - 4 * s], [x + 12 * s, y - 8 * s], [x + 27 * s, y + 1], 7), ...curve([x + 27 * s, y + 1], [x, y + 4 * s], [x - 27 * s, y + 1], 9)], LIP, 2);
  p.poly([...curve([x - 23 * s, y + 3 + d * 0.8], [x, y + 5 * s + d], [x + 23 * s, y + 3 + d * 0.8], 9), ...curve([x + 23 * s, y + 3 + d * 0.8], [x, y + 17 * s + d], [x - 23 * s, y + 3 + d * 0.8], 9)], LIP, 2);
  p.stroke([[x - 9 * s, y + 9.5 * s + d], [x + 3 * s, y + 10.5 * s + d]], 3, "#a06a92");
});
/** alis tipis, naik sebelah */
const thinBrow = (p, x, y, s, up) => p.stroke(curve([x - s * 17, y + 3], [x + s * 3, y - 6 - up], [x + s * 23, y + 3 - up * 0.4], 8), 6);
/** mata Freekitiew: datar (kelopak setengah), melotot, kedip */
const fEye = (p, x, y, expr, blink, look, k = 1) => {
  if (blink >= 1) { p.stroke(curve([x - 19 * k, y + 2], [x, y + 7], [x + 19 * k, y + 2], 7), 7); return; }
  const wide = expr === "melotot", rx = (wide ? 23 : 19) * k, ry = (wide ? 24 : 18) * k, e = ellPts(x, y, rx, ry);
  p.poly(e, "#ffffff", 0); p.clip(e, () => p.dot(x + look * 7, y + (wide ? 0 : 6), wide ? 5 : 7.5));
  const lid = wide ? 0 : blink > 0 ? 0.8 : 0.54;
  if (lid) p.clip(e, () => p.poly([[x - 30, y - 30], [x + 30, y - 30], [x + 30, y - ry + 2 * ry * lid], [x - 30, y - ry + 2 * ry * lid]], "#d9a88a", 0));
  p.poly(e, null, 6); if (lid) p.stroke([[x - rx - 2, y - ry + 2 * ry * lid], [x + rx + 2, y - ry + 2 * ry * lid]], 7);
  p.stroke(curve([x - 13 * k, y + ry + 7], [x, y + ry + 12], [x + 13 * k, y + ry + 7], 6), 3.5, "#c08a6c");
};
const glass = (p, x, y, r, fog, glint) => { const c = ellPts(x, y, r, r); if (fog) p.poly(c, `rgba(236,246,255,${fog})`, 0); else p.poly(c, "rgba(255,255,255,.10)", 0);
  if (glint > 0) p.clip(c, () => p.poly([[x - r + glint * 2.6 * r - 14, y - r], [x - r + glint * 2.6 * r + 8, y - r], [x - r + glint * 2.6 * r - 16, y + r], [x - r + glint * 2.6 * r - 38, y + r]], "rgba(255,255,255,.9)", 0));
  p.poly(c, null, 5.5); };

const HB = (facing) => ({ a: 112, b: 139, nTop: 1.9, nBot: 1.95, egg: -0.07, asym: 0.03 * facing, rot: 0, noise: 0.004, seed: 9 });
const stubble = (p, x, y, w, h) => { for (const k of [1.1, 0.95, 0.8]) p.ell(x, y + 6, w * k, h * k, "rgba(96,104,140,.09)", 0); for (let i = 0; i < 26; i++) p.dot(x + (rnd(5, i) - 0.5) * w * 1.5, y + (rnd(8, i) - 0.4) * h * 1.3, 1.9, "rgba(70,70,100,.55)"); };
const twinkle = (p, x, y, k) => { const s = 44 * Math.sin(Math.PI * k); if (s > 3) p.poly([[x, y - s], [x + s * 0.18, y - s * 0.18], [x + s, y], [x + s * 0.18, y + s * 0.18], [x, y + s], [x - s * 0.18, y + s * 0.18], [x - s, y], [x - s * 0.18, y - s * 0.18]], "#ffffff", 4); };
/** kepala depan / 3-4: lonjong, dagu panjang, topi karet krem bertepi gulung */
export const fkHead = (p, cx, hc, o) => {
  const { facing = 0, expr = "datar", blink = 0, look = 0, light = DEF_LIGHT, sweat = 0, glint = 0, open = 0 } = o, th = thickAngle(light), wide = expr === "melotot", fc = cx + facing * 26, yc = hc - 12;
  const H = HB(facing), hp = blobPts(cx, yc, H); p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.clip(hp, () => stubble(p, fc, hc + 88, 58, 44)); p.inkRing(hp, 13, th);
  const eY = (x) => hc - 84 + 26 * ((x - fc) / 112) ** 2, cap = blobPts(cx, yc, { ...H, a: 118, b: 145 }).filter(([x, y]) => y < eY(x)).sort((a, b) => Math.atan2(a[1] - yc, a[0] - cx) - Math.atan2(b[1] - yc, b[0] - cx)), L = cap[0], Q = cap[cap.length - 1], ed = [];
  for (let i = 0; i <= 16; i++) { const x = Q[0] + (L[0] - Q[0]) * i / 16; ed.push([x, eY(x)]); }
  const cp = [...cap, ...ed]; p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128, 0.35); p.clip(cp, () => { p.stroke(curve([cx - 64, hc - 96], [cx - 40, hc - 122], [cx - 8, hc - 130], 8), 12, "#fffdf0"); p.dot(cx + 14, hc - 129, 6, "#fffdf0"); }); p.poly(cp, null, 9);
  p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf"); // tepi karet gulung
  const ey = hc - 16, ex = 43;
  fEye(p, fc - ex, ey, expr, blink, look, 1.08); fEye(p, fc + ex, ey + 3, expr, blink, look, 0.88);
  thinBrow(p, fc - ex, ey - (wide ? 36 : 28), -1, wide ? 6 : 0); thinBrow(p, fc + ex, ey - (wide ? 38 : 33), 1, wide ? 8 : 9);
  p.stroke([...curve([fc + 3, ey - 6], [fc + 6, hc + 14], [fc + 15, hc + 27], 7), ...curve([fc + 15, hc + 27], [fc + 6, hc + 40], [fc - 9, hc + 32], 7)], 5.5); // hidung panjang
  lips(p, fc + 3, hc + 57, 1, open);
  if (!open) p.stroke(curve([fc - 11, hc + 100], [fc + 1, hc + 95], [fc + 13, hc + 100], 6), 4.5, "#c08a6c");
  if (sweat) for (const [a, b, k] of [[78, -34, 0], [-80, -4, 0.45]]) { const t = (sweat + k) % 1; p.poly([[fc + a, hc + b - 24 + t * 40], ...ellPts(fc + a, hc + b + t * 40, 9, 12, -20, 200)], "#9fdcff", 5); }
  if (o.hp !== false) withT(p, cx, hc, 0, 1, 1, () => {
    p.arc(cx, hc - 6, 128, 154, 190, 350, 46); p.arc(cx, hc - 6, 128, 154, 190, 350, 30, HP); p.arc(cx, hc - 8, 133, 160, 222, 318, 5, "#7d859c");
    for (const s of [-1, 1]) { const kx = cx + s * (128 - s * facing * 12), ky = hc + 6;
      const cu = blobPts(kx - s * 13, ky, { a: 27, b: 63, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.poly(cu, "#4a4f61", 10);
      const sh = blobPts(kx + s * 15, ky, { a: 34, b: 73, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 11);
      p.ell(kx + s * 19, ky, 15, 44, "#4d5468", 5); p.ell(kx + s * 20, ky, 6, 25, "#8f98b3", 0); }
  }, 0, o.hpY || 0);
  if (glint > 0) twinkle(p, cx - 40, hc - 108, glint);
  if (o.stick !== undefined) withT(p, fc + 26 - o.stick * 50, hc + 70, 24, 1, 1, () => { const x = fc + 26 - o.stick * 50, y = hc + 70; p.poly(rrect(x - 7, y - 2, x + 7, y + 26, 3), "#5a1c48", 3); p.poly(rrect(x - 10, y + 22, x + 10, y + 74, 3), "#d8b25a", 4); });
};
/** kepala profil menghadap kanan */
export const fkHeadSide = (p, cx, hc, o) => {
  const { expr = "datar", blink = 0, light = DEF_LIGHT, sweat = 0, open = 0, look = 0.5 } = o, th = thickAngle(light), wide = expr === "melotot", yc = hc - 12, H = { ...HB(1), a: 110, asym: 0.06, rot: R2(-7) }, hp = blobPts(cx, yc, H);
  p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.clip(hp, () => stubble(p, cx + 58, hc + 92, 50, 42)); p.inkRing(hp, 13, th);
  const big = blobPts(cx, yc, { ...H, a: 116, b: 145 }), at = (a) => big.reduce((m, v) => { const d = Math.abs(((Math.atan2(v[1] - yc, v[0] - cx) * 180 / Math.PI + 360) % 360) - a); return d < m[0] ? [d, v] : m; }, [999, null])[1], arc = []; for (let a = 150; a <= 328; a += 6) arc.push(at(a));
  const F_ = arc[arc.length - 1], Bk = arc[0], ed = [...curve(F_, [cx + 34, hc - 62], [cx - 20, hc - 14], 10), ...curve([cx - 20, hc - 14], [cx - 60, hc + 34], Bk, 8)], cp = [...arc, ...ed];
  p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128, 0.35); p.clip(cp, () => p.stroke(curve([cx - 78, hc - 74], [cx - 62, hc - 108], [cx - 34, hc - 128], 8), 12, "#fffdf0")); p.poly(cp, null, 9); p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf");
  const nx = Math.max(...hp.filter(([, y]) => Math.abs(y - hc - 4) < 10).map((v) => v[0]));
  p.poly([[nx - 14, hc - 12], [nx - 2, hc - 10], [nx + 30, hc + 26], [nx + 22, hc + 36], [nx - 14, hc + 34]], FSK, 0); p.stroke([...curve([nx - 1, hc - 10], [nx + 14, hc + 8], [nx + 29, hc + 26], 6), ...curve([nx + 29, hc + 26], [nx + 22, hc + 40], [nx - 4, hc + 33], 6)], 7);
  const ex = cx + 74, ey = hc - 15; fEye(p, ex, ey, expr, blink, look, 1); thinBrow(p, ex, ey - (wide ? 38 : 32), 1, wide ? 8 : 7);
  p.clip(hp, () => lips(p, cx + 92, hc + 58, 0.85, open));
  if (sweat) p.poly([[cx + 30, hc - 30 + sweat * 26], ...ellPts(cx + 30, hc - 6 + sweat * 26, 9, 11, -20, 200)], "#9fdcff", 5);
  const bd = curve([cx - 18, hc - 40], [cx - 24, hc - 126], [cx + 2, hc - 158], 10); p.stroke(bd, 52); p.stroke(bd, 34, HP); p.stroke(curve([cx - 28, hc - 66], [cx - 32, hc - 122], [cx - 8, hc - 157], 8), 5, "#7d859c");
  const kx = cx - 18, ky = hc + 10, sh = blobPts(kx, ky, { a: 58, b: 76, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: R2(4), noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 12);
  p.ell(kx, ky, 37, 51, "#4d5468", 6, 0, 360, 4); p.ell(kx, ky, 21, 31, HP, 5, 0, 360, 4); p.arc(kx, ky, 29, 41, 200, 280, 5, "#9aa3bd");
};
const bow = (p, x, y, s, sq = 1) => { // pita syal: dua simpul + ikatan
  for (const d of [-1, 1]) { const w = 70 * s * sq; p.poly([[x, y], ...curve([x + d * w * 0.35, y - 34 * s], [x + d * w * 1.05, y - 44 * s], [x + d * w * 1.12, y - 4 * s], 8), ...curve([x + d * w * 1.1, y + 6 * s], [x + d * w * 0.95, y + 36 * s], [x + d * w * 0.3, y + 22 * s], 8)], MAGH, 9);
    p.stroke(curve([x + d * 16 * s, y - 3], [x + d * w * 0.5, y - 14 * s], [x + d * w * 0.78, y - 12 * s], 6), 4, "#a81560"); p.stroke(curve([x + d * 16 * s, y + 6], [x + d * w * 0.45, y + 10 * s], [x + d * w * 0.66, y + 12 * s], 6), 4, "#a81560"); }
  p.ell(x, y, 19 * s, 22 * s, MAG, 9); };
const jacket = (p, tp, x, top, bot, light) => { p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.clip(tp, () => { p.band([[x - 140, bot - 12], [x + 140, bot - 12]], "#6d1826", 26, 3); for (let i = -9; i <= 9; i++) p.stroke([[x + i * 11, bot - 24], [x + i * 11, bot + 6]], 2.5, "#4d0f1b"); p.stroke([[x, top], [x, bot - 24]], 7); p.stroke([[x, top], [x, bot - 24]], 2.5, "#d8b25a"); }); };

/** Freekitiew jongkok menghadap depan (6D, 7A) */
export const fkCrouch = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, bob = 0, headTilt = 0 } = o, x = 500, dy = bob * 100;
  for (const s of [-1, 1]) { limb(p, [x + s * 34, 900], [x + s * 170, 792], [x + s * 118, 955], 42, PANT, 10); shoe(p, x + s * 118, 971, s); }
  if (o.hp !== false) { const cord = flow(x + 146, 600 + dy, 34, 380, 9, 14, ph); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076"); }
  withT(p, x, 940, 0, 1, 1, () => {
    const tp = blobPts(x, 812, { a: 92, b: 118, nTop: 2.2, nBot: 2.7, egg: 0.1, asym: 0, rot: 0, noise: 0.005, seed: 3 }); jacket(p, tp, x, 700, 925, light); p.inkRing(tp, 12, thickAngle(light));
    ribbon(p, flow(x - 12, 716, -34, 150, 7, 8, ph), 30, 50, MAG); ribbon(p, flow(x + 14, 716, 30, 172, 7, 8, ph + 1), 30, 50, MAG);
    const late = []; for (const s of [-1, 1]) { let H = [x + s * 58, 912], K = [x + s * 128, 820]; if (o.hands === 'bow') { H = [x + s * (40 + 62 * (o.pull || 0)), 736 - 16 * (o.pull || 0)]; K = [x + s * 150, 830]; } if (o.hands === 'zip' && s > 0) { H = [x + 12, 905 - 150 * o.zip]; K = [x + 136, 850]; }
      const arm = () => { limb(p, [x + s * 74, 752], K, [H[0] + s * 4, H[1] - (o.hands ? -10 : 14)], 32, MARH, 9); hand(p, H[0], H[1], FSK, 19); if (o.hands) for (let i = 0; i < 3; i++) p.stroke([[H[0] - s * 15, H[1] - 8 + i * 8], [H[0] - s * 3, H[1] - 9 + i * 8]], 3.5); }; if (o.hands) late.push(arm); else arm(); }
    if (o.hands === 'zip') { const zy = 905 - 150 * o.zip; p.poly([[x - 4, zy], [x - 40, 716], [x + 40, 716], [x + 4, zy]], "#f7efe2", 7); for (let i = 0; i < 6; i++) { const yy = 728 + i * 26; if (yy < zy - 20) p.stroke([[x - 26 + i * 3, yy], [x + 26 - i * 3, yy]], 3, "#d9cbb4"); } p.poly(rrect(x - 8, zy - 10, x + 8, zy + 22, 4), "#f0cf6a", 5); }
    p.poly(blobPts(x, 704, { a: 96, b: 32, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
    withT(p, x, 700, headTilt, 1, 1, () => fkHead(p, x, 592, o)); bow(p, x, 722, 1.05 * (o.bowS || 1), o.bowSq || 1); late.forEach((f) => f());
  }, 0, dy);
};
/** badan atas Freekitiew tampak depan. arm: hang | lift | wave | throw */
const fkTop = (p, x, o) => {
  const { light = DEF_LIGHT, ph = 0, headTilt = 0, arm = 'hang', k = 0 } = o, front = [];
  if (o.hp !== false) { const cord = flow(x + 146, 440, 30, 330, 9, 12, ph); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076"); }
  const tp = blobPts(x, 628, { a: 96, b: 134, nTop: 2.2, nBot: 2.7, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 3 });
  for (const s of [-1, 1]) { const A = [x + s * 84, 572]; let K = [x + s * 120, 650], H = [x + s * 112, 738];
    if (arm === 'lift') { K = lerp2(K, [x + s * 222, 520], k); H = lerp2(H, [x + s * 196, 318], k); if (k > 0 && k < 1) K = [K[0] + s * 34 * Math.sin(Math.PI * k), K[1]]; }
    if (arm === 'wave' && s > 0) { K = [x + 212, 560]; H = [x + 214 + 30 * k, 352]; }
    if (arm === 'throw') { const t = (k + (s > 0 ? 0.5 : 0)) % 1, w = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65; K = lerp2([x + s * 190, 640], [x + s * 212, 520], w); H = lerp2([x + s * 116, 600], [x + s * 232, 400], w); }
    const arm_ = () => { limb(p, A, K, H, 32, MARH, 9);
    if (o.yarn && (arm === 'lift' || arm === 'throw')) yarn2D(p, H[0], H[1] - 46, o.yr || 50, s < 0 ? "#df3140" : MAG, flow(H[0] + s * 40, H[1] - 30, s * 34, 130, 7, 12, ph + s));
    if (o.claw) for (let i = -2; i <= 2; i++) p.stroke(curve([H[0], H[1]], [H[0] + i * 20, H[1] - 40], [H[0] + i * 24 - s * 24, H[1] - 84], 6), 13);
    hand(p, H[0], H[1] + (arm === 'hang' ? 18 : 0), FSK, 19);
    if (arm === 'wave' && s > 0) for (let i = 0; i < 4; i++) { p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 34]], 16); p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 34]], 8, FSK); } }; if ((arm === 'lift' && k < 0.72 && k > 0.02) || arm === 'throw') front.push(arm_); else arm_(); }
  jacket(p, tp, x, 500, 758, light); p.inkRing(tp, 12, thickAngle(light));
  ribbon(p, flow(x - 12, 540, -34, 160, 7, 8, ph), 30, 50, MAG); ribbon(p, flow(x + 14, 540, 30, 186, 7, 8, ph + 1), 30, 50, MAG);
  p.poly(blobPts(x, 528, { a: 98, b: 32, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
  withT(p, x, 520, headTilt, 1, 1, () => fkHead(p, x, 414, o)); bow(p, x, 546, 1.05); front.forEach((g) => g());
};
/** berdiri menghadap depan. step: fase langkah ke arah kamera */
export const fkStand = (p, o = {}) => {
  const { lean = 0, step } = o, x = 500;
  for (const s of [-1, 1]) { const up = step === undefined ? 0 : Math.max(0, Math.sin(step + (s > 0 ? Math.PI : 0))) * 62; limb(p, [x + s * 32, 730], up ? [x + s * 46, 850 - up * 0.7] : null, [x + s * 38, 950 - up], 42, PANT, 10); shoe(p, x + s * 38, 971 - up, s); }
  withT(p, x, 760, lean, 1, 1, () => fkTop(p, x, o), 0, step === undefined ? 0 : -9 * Math.abs(Math.sin(step)));
};
/** tampak belakang (6G, 6I, 12F): wajah tidak pernah terlihat */
export const fkBack = (p, o = {}) => {
  const { light = DEF_LIGHT, hpY = 0, sq = 1, wave } = o, x = 500, hc = 414;
  const tp = blobPts(x, 648, { a: 104, b: 150, nTop: 2.2, nBot: 2.7, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 3 });
  for (const s of [-1, 1]) { let K = [x + s * 126, 680], H = [x + s * 100, 800]; if (o.hands === 'cap') { K = [x + s * 210, 540]; H = [x + s * (128 - 8 * (o.tug || 0)), 430 + 26 * (o.tug || 0)]; } if (o.hands === 'cups') { K = [x + s * 232, 560]; H = [x + s * 196, 440 + hpY]; } if (wave !== undefined && s > 0) { K = [x + 214, 590]; H = [x + 236 + 30 * wave, 440]; }
    const arm = () => { limb(p, [x + s * 88, 588], K, H, 34, MARH, 9); hand(p, H[0], H[1], FSK, 21); if (wave !== undefined && s > 0) for (let i = 0; i < 4; i++) { p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 36]], 17); p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 36]], 9, FSK); } };
    if (o.hands || wave !== undefined && s > 0) (p._late = p._late || []).push(arm); else arm(); }
  p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.clip(tp, () => { p.stroke(curve([x - 90, 600], [x, 628], [x + 90, 600], 10), 5, "#5d1420"); p.band([[x - 140, 786], [x + 140, 786]], "#6d1826", 26, 3); }); p.inkRing(tp, 12, thickAngle(light));
  p.poly(blobPts(x, 530, { a: 104, b: 36, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10); p.stroke(curve([x - 80, 528], [x, 548], [x + 82, 524], 8), 5, "#a81560");
  withT(p, x, 520, o.headTilt || 0, 1 / Math.sqrt(sq), sq, () => {
    const yc = hc - 12, hp = blobPts(x, yc, HB(0)); p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.inkRing(hp, 13, thickAngle(light));
    const eY = (X) => hc + 62 + 12 * (1 - ((X - x) / 112) ** 2), cap = blobPts(x, yc, { ...HB(0), a: 118, b: 145 }).filter(([, y]) => y < hc + 62).sort((a, b) => ((Math.atan2(a[1] - yc, a[0] - x) + 5 * Math.PI) - 0) % (2 * Math.PI) - 0 - ((Math.atan2(b[1] - yc, b[0] - x) + 5 * Math.PI) % (2 * Math.PI)));
    const cs = cap.map(([a, b]) => [((Math.atan2(b - yc, a - x) - Math.PI / 2 + 4 * Math.PI) % (2 * Math.PI)), a, b]).sort((a, b) => a[0] - b[0]).map((v) => [v[1], v[2]]), L = cs[0], Q = cs[cs.length - 1], ed = []; for (let i = 0; i <= 14; i++) { const X = Q[0] + (L[0] - Q[0]) * i / 14; ed.push([X, eY(X)]); }
    const cp = [...cs, ...ed]; p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128); p.clip(cp, () => { p.stroke(curve([x - 66, hc - 74], [x - 44, hc - 108], [x - 8, hc - 122], 8), 13, "#fffdf0"); p.dot(x + 15, hc - 122, 6.5, "#fffdf0"); p.stroke(curve([x - 70, hc + 34], [x - 30, hc + 44], [x + 6, hc + 36], 6), 3, "#c9b27c"); p.stroke(curve([x + 20, hc + 44], [x + 52, hc + 46], [x + 78, hc + 32], 6), 3, "#c9b27c"); }); p.poly(cp, null, 9); p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf");
    if (o.hp !== false) withT(p, x, hc, 0, 1, 1, () => { p.arc(x, hc - 6, 128, 154, 190, 350, 48); p.arc(x, hc - 6, 128, 154, 190, 350, 32, HP); p.arc(x, hc - 8, 133, 160, 222, 318, 5, "#7d859c"); for (const s of [-1, 1]) { const kx = x + s * 137, sh = blobPts(kx, hc + 6, { a: 42, b: 74, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 11); p.ell(kx + s * 14, hc + 6, 14, 41, "#4d5468", 5); } }, 0, hpY);
  });
  (p._late || []).forEach((f) => f()); p._late = null;
};
/** ngos-ngosan: membungkuk, tangan di lutut */
export const fkPant = (p, o = {}) => {
  const { light = DEF_LIGHT, br = 0 } = o, x = 500, d = 12 * br;
  for (const s of [-1, 1]) { limb(p, [x + s * 40, 700], [x + s * 74, 800], [x + s * 50, 950], 42, PANT, 10); shoe(p, x + s * 50, 971, s); }
  const cord = flow(x + 150, 690 + d, 24, 240, 9, 10, br); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076");
  const tp = blobPts(x, 570 + d * 0.6, { a: 128 + 6 * br, b: 112, nTop: 2.2, nBot: 2.4, egg: 0.02, asym: 0, rot: 0, noise: 0.005, seed: 3 }); p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.inkRing(tp, 12, thickAngle(light)); p.stroke(curve([x, 466 + d], [x + 5, 510 + d], [x, 540 + d], 6), 5, "#5d1420");
  for (const s of [-1, 1]) { limb(p, [x + s * 108, 590 + d], [x + s * 186, 690 + d * 0.6], [x + s * 82, 796], 34, MARH, 9); hand(p, x + s * 78, 806, FSK, 22); }
  ribbon(p, flow(x - 26, 742 + d, -8, 150, 7, 8, br * 2), 30, 48, MAG); ribbon(p, flow(x + 18, 742 + d, 12, 128, 7, 8, br * 2 + 1), 30, 48, MAG);
  p.poly(blobPts(x, 730 + d, { a: 92, b: 28, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
  fkHead(p, x, 624 + d, { ...o, fog: 0.72, open: 0.5 + 0.5 * br, blink: 0 }); bow(p, x, 744 + d, 0.9);
};
const chairFront = (p, x) => { p.poly(rrect(x - 92, 520, x + 92, 742, 34), "#3d4358", 10); for (const [dx, dy] of [[-112, 0], [-56, 8], [0, 12], [56, 8], [112, 0]]) { limb(p, [x, 890], null, [x + dx, 925 + dy], 17, "#68728c", 9); p.ell(x + dx, 950 + dy, 15, 19, "#2a2c38", 8); } limb(p, [x, 890], null, [x, 780], 24, "#7f8aa6", 9); p.poly(rrect(x - 104, 742, x + 104, 784, 20), "#4a5169", 10); };
/** duduk di kursi, dari depan, melempar benang bergantian */
export const fkChairFront = (p, o = {}) => { const x = 500; chairFront(p, x); withT(p, x, 760, o.lean || 0, 1, o.sqy || 1, () => fkTop(p, x, { ...o, arm: o.arm || 'throw', yarn: !o.arm })); for (const s of [-1, 1]) { limb(p, [x + s * 66, 790], null, [x + s * 74, 890], 40, PANT, 10); p.ell(x + s * 62, 770, 38, 34, PANT, 10); shoe(p, x + s * 74, 912, s); } };
export const chairOnly = (p) => { const x = 500; chairFront(p, x); };
/** Kursi kantor beroda + Freekitiew, melaju ke kanan. spin = rotasi roda (rad), tilt = jungkit, turn: 0 profil, 1 menoleh ke kamera */
export const fkChair = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, spin = 0, tilt = 0, lean = 0, turn = 0, wind = 1, kick = 0, headDy = 0, sq = 1 } = o, x = 470, ax = x - 86;
  withT(p, ax, 957, tilt, 1, 1, () => {
    const hub = [x, 900], cs = [[-92, 957], [-30, 961], [36, 961], [96, 957]];
    limb(p, [x, 890], null, [x, 780], 24, "#7f8aa6", 9); p.stroke([[x - 5, 880], [x - 5, 790]], 5, "#c3cce0");
    for (const [dx, y] of cs) limb(p, hub, null, [x + dx, y - 26], 17, "#68728c", 9);
    for (const [dx, y] of cs) { p.ell(x + dx, y, 19, 19, "#2a2c38", 8); for (let k = 0; k < 3; k++) { const a = spin + k * Math.PI / 1.5; p.stroke([[x + dx, y], [x + dx + 13 * Math.cos(a), y + 13 * Math.sin(a)]], 4, "#aab4cc"); } p.dot(x + dx, y, 5, "#dfe5f2"); }
    limb(p, [x - 84, 762], [x - 128, 748], [x - 118, 650], 18, "#68728c", 8);
    withT(p, x, 975, 0, sq, 1 / sq, () => {
      const hip = [x - 14, 742];
      // kaki jauh
      limb(p, [hip[0] + 8, 742], [x + 116, 716], [x + 128, 868], 36, "#22263a", 9); shoe(p, x + 130, 886, 1, -6);
      // syal + kabel tertiup ke belakang (di balik badan)
      withT(p, hip[0], hip[1], lean, 1, 1, () => {
        const c = flow(x - 24, 500, -250 * wind, 250 - 210 * wind, 12, o.cab || 34, ph); p.stroke(c, 17); p.stroke(c, 7, "#6a718a");
        ribbon(p, flow(x - 26, 548, -190 * wind, 170 - 150 * wind, 9, 26, ph + 1.2), 30, 56, "#b71a66"); });
      p.poly(rrect(x - 146, 566, x - 92, 742, 24), "#3d4358", 10); p.stroke([[x - 128, 590], [x - 128, 716]], 5, "#6b7490");
      p.poly(rrect(x - 104, 742, x + 92, 784, 20), "#4a5169", 10); p.stroke([[x - 84, 755], [x + 72, 755]], 5, "#7a84a3");
      withT(p, hip[0], hip[1], lean, 1, 1, () => {
        const tp = blobPts(x - 16, 648, { a: 80, b: 118, nTop: 2.2, nBot: 2.6, egg: 0.1, asym: 0.05, rot: 0, noise: 0.005, seed: 3 }); 
        limb(p, [x + 20, 590], [x + 74, 660], [x + 104, 640], 28, "#6b1826", 9);
        jacket(p, tp, x + 44, 540, 762, light); p.inkRing(tp, 12, thickAngle(light));
        ribbon(p, flow(x - 10, 556, -175 * wind, 200 - 130 * wind, 9, 24, ph), 32, 58, MAG);
        p.poly(blobPts(x - 8, 540, { a: 82, b: 31, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
        withT(p, x - 8, 536, (o.headTilt || 0), 1, 1, () => (turn > 0.5 ? fkHead(p, x - 4, 426 + headDy, { ...o, facing: turn > 0.8 ? 0.25 : 0.7 }) : fkHeadSide(p, x - 4, 426 + headDy, o)));
        bow(p, x + 22, 556, 0.86, 0.8);
        limb(p, [x - 34, 598], [x - 26, 690], [x + 70, 682], 32, MARH, 9);
        yarn2D(p, x + 100, 664, 38, MAG, flow(x + 74, 684, -120 * wind, 30, 8, 16, ph + 2)); hand(p, x + 78, 686, FSK, 17);
      });
      // kaki dekat: kick 0 = di pijakan, 1 = menolak lantai
      const fx = x + 104 - 128 * kick, fy = 902 + 62 * kick; limb(p, [hip[0] - 4, 752], [x + 98 - 40 * kick, 726 + 40 * kick], [fx, fy - 18], 40, PANT, 10); shoe(p, fx + 4, fy, 1, 8 * kick);
    });
  });
};

// ---------------- HERO ----------------
const heroHair = (p, hp, cx, hc, light, facing, jolt = 0) => {
  const top = hp.filter(([x, y]) => y < hc - 8).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.06]).sort((a, b) => Math.atan2(a[1] - hc, a[0] - cx) - Math.atan2(b[1] - hc, b[0] - cx));
  const L = top[0], Rr = top[top.length - 1], f = facing * 16, up = 34 + jolt * 34;
  const crown = top.slice(2, -2), tuft = []; crown.forEach((q, i) => { tuft.push(q); if (i === Math.floor(crown.length * 0.42)) tuft.push([cx - 34, hc - 118 - up * 0.7], [cx - 14, hc - 118]); if (i === Math.floor(crown.length * 0.5)) tuft.push([cx + 14, hc - 116 - up], [cx + 24, hc - 114]); if (i === Math.floor(crown.length * 0.6)) tuft.push([cx + 66, hc - 100 - up * 0.6], [cx + 58, hc - 98]); });
  const bang = [[Rr[0] - 4, hc + 6], [cx + 88 + f, hc - 46], [cx + 66 + f, hc - 30], [cx + 40 + f, hc - 62], [cx + 14 + f, hc - 34], [cx - 14 + f, hc - 64], [cx - 46 + f, hc - 32], [cx - 72 + f, hc - 54], [L[0] + 4, hc + 6]];
  const pts = [L, ...tuft, Rr, ...bang]; p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 10);
  p.stroke(curve([cx - 62, hc - 84], [cx - 34, hc - 104], [cx - 2, hc - 104], 8), 6, "#7b6070");
};
export const heroHead = (p, cx, hc, o) => {
  const { facing = 0, expr = "neutral", blink = 0, look = 0, light = DEF_LIGHT, bags = false, jolt = 0, sweat = 0, squint = 0 } = o;
  const H = headBlob(5, 118, facing), hp = blobPts(cx, hc, H);
  for (const s of [-1, 1]) if (s !== Math.sign(facing)) p.ell(cx + s * 116, hc + 14, 17, 25, HSK, 9);
  p.shadedFill(hp, HSK, mul(HSK, [0.86, 0.7, 0.76]), light, 118); p.inkRing(hp, 13, thickAngle(light));
  faceFront(p, cx, hc + 10, 236, expr, facing, look, blink, false, HSK);
  if (bags) for (const s of [-1, 1]) p.arc(cx + 16.5 * facing + s * 31, hc + 20, 19, 10, 25, 155, 4.5, "#b98a86");
  heroHair(p, hp, cx, hc, light, facing, jolt);
  if (sweat) for (const [a, b, k] of [[104, -30, 0], [-100, -6, 0.5]]) { const t = (sweat + k) % 1; p.poly([[cx + a, hc + b + t * 60 - 22], ...ellPts(cx + a, hc + b + t * 60, 9, 12, -20, 200)], "#9fdcff", 5); }
};
const shirtBody = (p, x, tp, light, neck, tieLag = 0, tieLen = 150) => {
  p.gradFill(tp, SHIRT, mul(SHIRT, [0.62, 0.64, 0.78]), light); p.inkRing(tp, 12, thickAngle(light));
  p.poly([[x - 10, neck + 14], [x + 10, neck + 14], [x + 15, neck + 34], [x - 15, neck + 34]], TIE, 7);
  p.poly([[x - 11, neck + 34], [x + 11, neck + 34], [x + 23 + tieLag, neck + tieLen - 26], [x + tieLag, neck + tieLen], [x - 23 + tieLag, neck + tieLen - 26]], TIE, 7);
  p.stroke([[x - 14 + tieLag * 0.4, neck + 84], [x + 16 + tieLag * 0.5, neck + 64]], 5, "#a92530");
  for (const s of [-1, 1]) p.poly([[x, neck + 18], [x + s * 54, neck - 8], [x + s * 50, neck + 34]], "#e9f1ff", 7);
};
/** duduk di meja menghadap kamera, pipi ditopang tangan. y meja = 900 */
export const heroDesk = (p, o = {}) => {
  const { light = DEF_LIGHT, nod = 0, breathe = 0 } = o, x = 500;
  const tp = blobPts(x, 830 - breathe, { a: 116, b: 150, nTop: 2.1, nBot: 2.6, egg: 0.14, asym: 0, rot: 0, noise: 0.005, seed: 4 });
  limb(p, [x - 92, 772], [x - 176, 850], [x - 96, 940], 40, SHIRT, 10); hand(p, x - 78, 944, HSK, 22);
  shirtBody(p, x, tp, light, 700, 0, 160);
  if (o.flat) { limb(p, [x + 92, 772], [x + 176, 850], [x + 96, 940], 40, SHIRT, 10); hand(p, x + 78, 944 - (o.type || 0), HSK, 22); withT(p, x, 712, nod, o.hx || 1, o.hy || 1, () => heroHead(p, x, 588, o)); return; }
  limb(p, [x + 96, 776], [x + 210, 850], [x + 196, 946], 40, mix(SHIRT, INK, 0.12), 10);
  withT(p, x, 712, 9 + nod, 1, 1, () => heroHead(p, x + 8, 588 + nod * 1.2, o));
  limb(p, [x + 196, 946], [x + 186, 800], [x + 138, 700 + nod * 1.6], 38, SHIRT, 10); p.poly(blobPts(x + 128, 668 + nod * 1.8, { a: 32, b: 40, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0.5, noise: 0, seed: 2 }), HSK, 9);
  for (let i = 0; i < 3; i++) p.stroke(curve([x + 104 + i * 15, 640 + i * 5 + nod * 1.8], [x + 108 + i * 15, 648 + nod * 1.8], [x + 110 + i * 14, 664 + i * 3 + nod * 1.8], 5), 4.5);
};
/** membeku (12C): bahu naik, tangan mengepal di dada */
export const heroFreeze = (p, o = {}) => {
  const { light = DEF_LIGHT, shake = 0 } = o, x = 500 + shake;
  for (const s of [-1, 1]) { limb(p, [x + s * 30, 740], [x + s * 20, 840], [x + s * 30, 950], 42, HPANT, 10); shoe(p, x + s * 30, 971, s); }
  const tp = blobPts(x, 640, { a: 100, b: 132, nTop: 2.0, nBot: 2.6, egg: 0.06, asym: 0, rot: 0, noise: 0.005, seed: 4 }); shirtBody(p, x, tp, light, 526, shake * 0.8, 170);
  if (o.arms === 'down' || o.wrap) for (const s of [-1, 1]) { limb(p, [x + s * 88, 560], [x + s * 124, 650], [x + s * (o.wrap ? 88 : 116), 742], 38, SHIRT, 10); hand(p, x + s * (o.wrap ? 86 : 116), 756, HSK, 20); }
  if (o.wrap) for (let i = 0; i < 9; i++) { const y = 566 + i * 23, w = 118 - Math.abs(i - 3) * 4; const c = curve([x - w, y + (i % 2 ? 14 : -6)], [x, y + 26], [x + w, y + (i % 2 ? -8 : 12)], 12); p.stroke(c, 19); p.stroke(c, 10, "#ffb0cf"); }
  heroHead(p, x, 418, o);
  if (o.arms === 'down' || o.wrap) return;
  for (const s of [-1, 1]) { limb(p, [x + s * 92, 556], [x + s * 158, 660], [x + s * 66, 612], 38, SHIRT, 10); p.poly(blobPts(x + s * 54, 596, { a: 30, b: 28, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 }), HSK, 9); for (let i = 0; i < 3; i++) p.stroke([[x + s * (42 + i * 11), 578], [x + s * (43 + i * 11), 592]], 4); }
};
export const fxSpark = (p, seed, n = 30) => { for (let i = 0; i < n; i++) { const a = R2(196 + rnd(seed, i) * 64), d = 6 + rnd(seed, i + 40) ** 1.6 * 520, l = 24 + rnd(seed, i + 80) * 80, X = 900 + Math.cos(a) * d, Y = 930 + Math.sin(a) * d * 0.62; p.stroke([[X, Y], [X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.5]], 12, i % 3 ? "#ffb13d" : "#ff7a2e"); p.stroke([[X, Y], [X + Math.cos(a) * l * 0.8, Y + Math.sin(a) * l * 0.4]], 5, "#fff6cf"); } };
export const fxSmoke = (p, t, col = "238,232,245") => { for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1, x = 500 + Math.sin(k * 5 + i) * 60 * (0.4 + k), y = 900 - k * 640; p.stroke(curve([x, y], [x + 40 * Math.sin(k * 7), y - 60], [x + 10, y - 120], 8), 40 * (1 - k) + 14, `rgba(${col},${(0.42 * Math.sin(Math.PI * k)).toFixed(2)})`); } };
export const fxLines = (p, seed) => { for (let i = 0; i < 9; i++) { const y = 60 + rnd(seed, i) * 880, x = rnd(seed, i + 20) * 500, l = 240 + rnd(seed, i + 50) * 420; p.stroke([[x, y], [x + l, y]], 3 + rnd(seed, i + 70) * 6, "rgba(214,228,255,.55)"); } };

/** kepala hero profil menghadap kanan */
export const heroHeadSide = (p, cx, hc, o) => {
  const { expr = "shock", blink = 0, light = DEF_LIGHT, sweat = 0, jolt = 0 } = o, H = { ...headBlob(5, 118, 1), asym: 0.1, rot: R2(3) }, hp = blobPts(cx, hc, H);
  p.shadedFill(hp, HSK, mul(HSK, [0.86, 0.7, 0.76]), light, 118); p.inkRing(hp, 13, thickAngle(light)); faceSide(p, cx, hc + 10, 236, expr, blink, false, HSK);
  const pts = []; for (let a = 150; a <= 338; a += 8) { const k = 1.06; pts.push([cx + 122 * k * Math.cos(R2(a)), hc + 114 * k * Math.sin(R2(a))]); if (a === 214 || a === 238 || a === 262) pts.push([cx + (170 + jolt * 30) * Math.cos(R2(a - 6)), hc + (160 + jolt * 30) * Math.sin(R2(a - 6))]); }
  pts.push([cx + 84, hc - 36], [cx + 66, hc - 62], [cx + 38, hc - 34], [cx + 16, hc - 60], [cx - 4, hc - 26], [cx - 16, hc + 6], [cx - 36, hc - 6], [cx - 56, hc + 44]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 10); p.stroke(curve([cx - 70, hc - 70], [cx - 40, hc - 98], [cx - 6, hc - 100], 8), 6, "#7b6070");
  p.ell(cx - 34, hc + 20, 18, 25, HSK, 9); p.arc(cx - 34, hc + 20, 8, 13, 150, 330, 4);
  if (sweat) for (const [a, b, k] of [[-60, -110, 0], [-110, -70, 0.4], [-130, -10, 0.7]]) { const t = (sweat + k) % 1; p.ell(cx + a - t * 90, hc + b - t * 14, 13 * (1 - t * 0.5), 8, "#9fdcff", 5); }
};
const leg2 = (p, h, th, sh, col, l = 112) => { const k = [h[0] + Math.sin(R2(th)) * l, h[1] + Math.cos(R2(th)) * l], a = [k[0] + Math.sin(R2(sh)) * l, k[1] + Math.cos(R2(sh)) * l]; p.ol = 10; p.line([h, k, a], col, 40); shoe(p, a[0] + 2, a[1] + 16, 1, -sh * 0.8); };
const arm2 = (p, s, a, b, col) => { const e = [s[0] + Math.sin(R2(a)) * 84, s[1] + Math.cos(R2(a)) * 84], h = [e[0] + Math.sin(R2(b)) * 84, e[1] + Math.cos(R2(b)) * 84]; p.ol = 10; p.line([s, e, h], col, 36); hand(p, h[0], h[1], HSK, 20); };
/** hero dari samping, menghadap kanan. mode: run | spin | jump | skid */
export const heroSide = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, mode = 'run', headTilt = 0 } = o, x = 500, w = ph * Math.PI * 2, bob = mode === 'run' ? -20 * Math.abs(Math.sin(w)) : 0, hy = 742 + bob, lean = o.lean ?? { run: 17, spin: 24, jump: 26, skid: -24 }[mode];
  const L = (q) => { const s = Math.sin(q), c = Math.cos(q); return [12 + 56 * s, 12 + 56 * s - 26 - 62 * Math.max(0, c)]; }, far = "#2a3150", farS = mix(SHIRT, INK, 0.22);
  const S = (d) => { const a = R2(lean), dx = 0, dy = -164; return [x + dx * Math.cos(a) - dy * Math.sin(a) + d, hy + dx * Math.sin(a) + dy * Math.cos(a)]; };
  let f = L(w + Math.PI), n = L(w), aF, aN;
  if (mode === 'run') { aF = [60 * Math.sin(w), 60 * Math.sin(w) + 84]; aN = [-60 * Math.sin(w), -60 * Math.sin(w) + 84]; }
  if (mode === 'jump') { f = [-66, -96]; n = [80, 34]; aF = [150, 176]; aN = [-128, -160]; }
  if (mode === 'skid') { f = [34, 58]; n = [58, 74]; const q = 40 * Math.sin(w); aF = [120 + q, 150 + q]; aN = [-96 - q, -130 - q]; }
  if (mode === 'spin') { aF = [-50, 30]; aN = [70, 150]; }
  arm2(p, S(10), aF[0], aF[1], farS);
  if (mode === 'spin') { for (let i = 0; i < 6; i++) { const a = w + i * Math.PI / 3, X = x + 14 + Math.cos(a) * 104, Y = 868 + Math.sin(a) * 74; p.stroke(curve([x, 742], [x + Math.cos(a) * 80, 800], [X, Y - 10], 8), 30, i % 2 ? "#2a3150" : HPANT); shoe(p, X, Y, 1, Math.sin(a) * 20); } for (let i = 0; i < 3; i++) p.arc(x + 14, 868, 130 + i * 12, 96 + i * 9, ph * 360 + i * 120, ph * 360 + i * 120 + 70, 7, "rgba(255,255,255,.75)"); }
  else { leg2(p, [x + 6, hy], f[0], f[1], far); leg2(p, [x - 6, hy], n[0], n[1], HPANT); }
  withT(p, x, hy, lean, 1, 1, () => {
    const tp = blobPts(x + 4, hy - 92, { a: 82, b: 126, nTop: 2.1, nBot: 2.6, egg: 0.1, asym: 0.06, rot: 0, noise: 0.005, seed: 4 }); p.gradFill(tp, SHIRT, mul(SHIRT, [0.62, 0.64, 0.78]), light); p.inkRing(tp, 12, thickAngle(light));
    ribbon(p, flow(x + 44, hy - 204, -190, mode === 'skid' ? -30 : 30, 8, 30, w * 2 + 1), 18, 40, TIE, 7); p.poly([[x + 6, hy - 214], [x + 74, hy - 224], [x + 60, hy - 184]], "#e9f1ff", 7);
    withT(p, x + 8, hy - 212, headTilt - lean * 0.7, o.hx || 1, 1, () => (o.back ? heroHead(p, x + 6, hy - 322, { ...o, facing: -1, look: -1.2 }) : heroHeadSide(p, x + 6, hy - 322, o)));
  });
  arm2(p, S(-8), aN[0], aN[1], SHIRT);
};
/** hero lari ke arah kamera */
export const heroRunFront = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0 } = o, x = 500, w = ph * Math.PI * 2, bob = -24 * Math.abs(Math.sin(w)), lean = 7 * Math.sin(w);
  const legs = [-1, 1].map((s) => ({ s, u: Math.sin(w + (s > 0 ? Math.PI : 0)) })).sort((a, b) => a.u - b.u);
  for (const { s, u } of legs) { const up = Math.max(0, u), H = [x + s * 34, 742 + bob]; if (up > 0.1) { const K = [x + s * (54 + 22 * up), 742 + 60 - 30 * up]; limb(p, H, null, K, 50, HPANT, 10); limb(p, K, null, [x + s * 50, K[1] + 110 - 30 * up], 44, HPANT, 10); withT(p, x + s * 50, K[1] + 120 - 30 * up, 0, 1.25, 1.25, () => p.ell(x + s * 50, K[1] + 122 - 30 * up, 30, 22, "#23222e", 8)); } else { limb(p, H, [x + s * 40, 850], [x + s * 24, 948], 40, "#2f3753", 10); shoe(p, x + s * 24, 970, s); } }
  withT(p, x, 742, lean, 1, 1, () => {
    const tp = blobPts(x, 640, { a: 100, b: 132, nTop: 2.0, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 4 });
    for (const s of [-1, 1]) { const q = Math.sin(w + (s > 0 ? 0 : Math.PI)); limb(p, [x + s * 88, 566], [x + s * 190, 560 - 40 * q], [x + s * (212 + 20 * q), 440 - 90 * q], 38, SHIRT, 10); const Hx = x + s * (212 + 20 * q), Hy = 430 - 90 * q; for (let i = -1; i <= 2; i++) { p.stroke([[Hx, Hy], [Hx + s * i * 13, Hy - 32]], 18); p.stroke([[Hx, Hy], [Hx + s * i * 13, Hy - 32]], 10, HSK); } hand(p, Hx, Hy, HSK, 20); }
    shirtBody(p, x, tp, light, 526, 60 * Math.sin(w * 1 + 1), 140); withT(p, x, 530, -lean * 1.4, 1, 1, () => (o.bh ? backHead(p, x, 418, light) : heroHead(p, x, 418, o)));
  }, 0, bob);
};
const backHead = (p, x, hc, light) => { for (const s of [-1, 1]) p.ell(x + s * 114, hc + 16, 17, 25, HSK, 9); p.poly(rrect(x - 44, hc + 70, x + 44, hc + 124, 10), HSK, 9); const hp = blobPts(x, hc, headBlob(5, 122, 0)), pts = hp.map(([a, b]) => [a, b > hc + 64 ? hc + 64 + (b - hc - 64) * 0.55 + (Math.round(a / 22) % 2 ? 10 : 0) : b]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 12); for (const [a, b] of [[-40, 1], [6, 1.5], [44, 1.1]]) p.poly([[x + a - 16, hc - 106], [x + a, hc - 106 - 40 * b], [x + a + 16, hc - 106]], HAIR, 9); p.poly([[x - 58, hc - 114], [x + 64, hc - 114], [x + 60, hc - 84], [x - 54, hc - 84]], HAIR, 0); p.arc(x + 6, hc - 30, 26, 22, 200, 420, 5, "#7b6070"); };
/** hero tampak belakang, meringkuk (8A) */
export const heroBack = (p, o = {}) => { const { light = DEF_LIGHT, sh = 0 } = o, x = 500 + sh, tp = blobPts(x, 690, { a: 126, b: 170, nTop: 2.1, nBot: 2.6, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 4 }); p.gradFill(tp, SHIRT, mul(SHIRT, [0.6, 0.62, 0.78]), light); p.inkRing(tp, 12, thickAngle(light)); p.stroke(curve([x - 100, 600], [x, 636], [x + 100, 600], 10), 5, "#3f6da8");
  for (const s of [-1, 1]) p.ell(x + s * 114, 452, 17, 25, HSK, 9); const hp = blobPts(x, 436, headBlob(5, 122, 0)), pts = hp.map(([a, b]) => [a, b > 500 ? 500 + (b - 500) * 0.55 + (Math.round(a / 22) % 2 ? 10 : 0) : b]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 12); for (const [a, b] of [[-40, 1], [6, 1.5], [44, 1.1]]) p.poly([[x + a - 16, 330], [x + a, 330 - 40 * b], [x + a + 16, 330]], HAIR, 9); p.poly([[x - 58, 322], [x + 64, 322], [x + 60, 352], [x - 54, 352]], HAIR, 0);
  for (const s of [-1, 1]) { limb(p, [x + s * 108, 600], [x + s * 226, 560], [x + s * 92, 384], 38, SHIRT, 10); hand(p, x + s * 84, 372, HSK, 23); } };
/** gepeng di kaca pintu lift (11C) */
export const heroSquish = (p, o = {}) => { const { light = DEF_LIGHT, k = 1 } = o, x = 500, tp = blobPts(x, 700, { a: 128 + 14 * k, b: 160, nTop: 2.1, nBot: 2.6, egg: 0.1, asym: 0, rot: 0, noise: 0.005, seed: 4 }); shirtBody(p, x, tp, light, 566, 18, 150);
  withT(p, x, 440, 8, 1 + 0.2 * k, 1 - 0.1 * k, () => { heroHead(p, x, 440, { ...o, expr: 'pained', facing: 0 }); p.ell(x - 40, 486, 46 * k, 38 * k, "#ffe9d2", 4); p.ell(x + 58, 492, 34 * k, 30 * k, "#ffe9d2", 4); p.poly([...ellPts(x + 8, 500, 34, 17)], "#7c2236", 7); p.ell(x + 8, 500, 22, 7, "#fff", 0); });
  for (const s of [-1, 1]) { const hx = x + s * 206, hy = 520; limb(p, [x + s * 110, 640], [x + s * 200, 690], [hx, hy + 30], 38, SHIRT, 10); for (let i = -2; i <= 2; i++) { const a = R2(-90 + i * 24); p.stroke([[hx, hy], [hx + Math.cos(a) * 62, hy + Math.sin(a) * 62]], 32); } for (let i = -2; i <= 2; i++) { const a = R2(-90 + i * 24); p.stroke([[hx, hy], [hx + Math.cos(a) * 62, hy + Math.sin(a) * 62]], 21, HSK); p.dot(hx + Math.cos(a) * 60, hy + Math.sin(a) * 60, 9, "#ffeedd"); } p.ell(hx, hy, 34, 32, HSK, 8); p.ell(hx, hy, 24, 22, "#ffeedd", 0); } };

// ---------------- PEMERAN PENDUKUNG & INSERT ----------------
/** OB tidur memeluk pel, dilihat dari atas */
export const obSleep = (p, o = {}) => { const { br = 0, light = DEF_LIGHT } = o, x = 480, SK = "#d99c6c", GR = "#6fbf8f", hc = 300;
  const tp = blobPts(x, 600, { a: 112 + 6 * br, b: 190, nTop: 2.1, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 6 }); p.gradFill(tp, GR, mul(GR, [0.62, 0.68, 0.74]), light); p.inkRing(tp, 12, thickAngle(light)); p.poly(rrect(x - 74, 500, x - 22, 548, 6), "#5aa87a", 6);
  withT(p, x, 420, -10, 1, 1, () => { const hp = blobPts(x, hc, headBlob(3, 118, 0.6)); p.ell(x - 116, hc + 14, 17, 25, SK, 9); p.shadedFill(hp, SK, mul(SK, [0.86, 0.72, 0.74]), light, 118); p.inkRing(hp, 13, thickAngle(light));
    for (const s of [-1, 1]) { p.arc(x + 14 + s * 34, hc - 2, 19, 12, 20, 160, 8); taper(p, [x + 14 + s * 18, hc - 38], [x + 14 + s * 52, hc - 34], 10, 5); } p.poly(ellPts(x + 20, hc + 58, 20 + 8 * br, 14 + 20 * br), MOUTH, 8); p.ell(x + 20, hc + 66 + 12 * br, 11, 6 + 4 * br, TONGUE, 0); p.stroke(curve([x + 36, hc + 72], [x + 52, hc + 92], [x + 48, hc + 116], 6), 7, "#bfe6ff");
    const hr = []; for (let a = 184; a <= 356; a += 9) hr.push([x + 124 * Math.cos(R2(a)), hc + 122 * Math.sin(R2(a))]); hr.push([x + 92, hc - 48], [x + 50, hc - 76], [x + 10, hc - 58], [x - 30, hc - 80], [x - 78, hc - 44]); p.shadedFill(hr, "#2f2530", "#1c1520", light, 120); p.poly(hr, null, 10); p.ell(x + 14, hc + 30, 26 + 22 * br, 26 + 22 * br, "rgba(200,235,255,.6)", 5); p.arc(x + 14, hc + 30, 16 + 16 * br, 16 + 16 * br, 200, 260, 5, "#fff"); });
  limb(p, [x + 128, 330], null, [x + 78, 960], 20, "#e0a35a", 9); for (let i = -4; i <= 4; i++) { const c = curve([x + 130, 316], [x + 130 + i * 22, 260], [x + 126 + i * 27, 170 + Math.abs(i) * 12], 8); p.stroke(c, 30); } for (let i = -4; i <= 4; i++) { const c = curve([x + 130, 316], [x + 130 + i * 22, 260], [x + 126 + i * 27, 170 + Math.abs(i) * 12], 8); p.stroke(c, 19, i % 2 ? "#f4f1ea" : "#d5dbe8"); } p.poly(rrect(x + 96, 306, x + 164, 340, 8), "#d84a57", 8);
  limb(p, [x - 92, 520], [x - 60, 640], [x + 108, 610], 40, GR, 10); hand(p, x + 116, 604, SK, 24); limb(p, [x + 92, 500], [x + 160, 560], [x + 104, 690], 40, mix(GR, INK, 0.1), 10); hand(p, x + 98, 700, SK, 24); };
/** satpam menyeruput kopi */
export const guard = (p, o = {}) => { const { sip = 0, light = DEF_LIGHT, blink = 0, look = 0 } = o, x = 500, SK = "#c98f64", UN = "#5a6fb0", hc = 560;
  const tp = blobPts(x, 820, { a: 136, b: 158, nTop: 2.1, nBot: 2.6, egg: 0.14, asym: 0, rot: 0, noise: 0.005, seed: 6 }); limb(p, [x - 104, 750], [x - 196, 850], [x - 90, 930], 42, UN, 10); hand(p, x - 76, 934, SK, 23); p.gradFill(tp, UN, mul(UN, [0.62, 0.62, 0.76]), light); p.inkRing(tp, 12, thickAngle(light)); for (const s of [-1, 1]) p.poly([[x, 700], [x + s * 60, 672], [x + s * 54, 726]], "#7b8fd0", 7); p.poly([[x - 9, 706], [x + 9, 706], [x + 15, 800], [x, 822], [x - 15, 800]], "#26283a", 6); p.poly([[x + 56, 762], [x + 86, 762], [x + 86, 792], [x + 71, 804], [x + 56, 792]], "#f2bd4e", 6);
  const hp = blobPts(x, hc, headBlob(8, 122, 0)); for (const s of [-1, 1]) p.ell(x + s * 118, hc + 14, 17, 25, SK, 9); p.shadedFill(hp, SK, mul(SK, [0.86, 0.72, 0.74]), light, 118); p.inkRing(hp, 13, thickAngle(light));
  for (const s of [-1, 1]) { if (blink) p.arc(x + s * 34, hc + 10, 19, 13, 200, 340, 8); else { p.ell(x + s * 34 + look * 6, hc + 4, 8, 11, INK, 0); p.stroke([[x + s * 34 - 20, hc - 6], [x + s * 34 + 20, hc - 6]], 7); } taper(p, [x + s * 16, hc - 34], [x + s * 56, hc - 30], 11, 5); taper(p, [x + s * 5, hc + 44], [x + s * 56, hc + 56], 20, 6, "#2f2530"); }
  p.poly([[x - 124, hc - 56], ...ellPts(x, hc - 86, 142, 78, 196, 344), [x + 124, hc - 56]], "#33406f", 11); p.poly(rrect(x - 124, hc - 84, x + 124, hc - 50, 10), "#26305a", 9); p.poly([...ellPts(x, hc - 50, 108, 30, 0, 180)], "#1b2040", 9); p.poly([[x, hc - 142], [x + 22, hc - 126], [x + 16, hc - 100], [x, hc - 92], [x - 16, hc - 100], [x - 22, hc - 126]], "#f2bd4e", 6);
  const hx = x + 86 - 56 * sip, hy = 760 - 116 * sip; withT(p, hx - 34, hy, -26 * sip, 1, 1, () => { p.arc(hx - 78, hy, 20, 22, 60, 300, 24); p.arc(hx - 78, hy, 20, 22, 60, 300, 9, "#fdf6ea"); p.poly([[hx - 74, hy - 38], [hx + 6, hy - 38], [hx, hy + 42], [hx - 68, hy + 42]], "#fdf6ea", 9); p.ell(hx - 34, hy - 38, 40, 9, "#7a452a", 7); p.poly([[hx - 71, hy - 4], [hx + 3, hy - 4], [hx + 2, hy + 14], [hx - 70, hy + 14]], "#d84a57", 0); }); limb(p, [x + 112, 760], [x + 210, 850], [hx + 16, hy + 8], 42, UN, 10); hand(p, hx + 4, hy + 4, SK, 25); };
/** dua tangan membandingkan benang (3D) */
export const handsYarn = (p, o = {}) => { const { a = 0, b = 0, ph = 0, ca = "#ffb0cf", cb = MAG } = o; for (const [s, k, col] of [[-1, a, ca], [1, b, cb]]) { if (k < -6) continue; const hx = 500 + s * 150, hy = 520 - 90 * k; limb(p, [500 + s * 220, 1010], [500 + s * 226, 780], [hx + s * 12, hy + 70], 74, MAR, 10); limb(p, [hx + s * 24, hy + 112], null, [hx + s * 14, hy + 78], 80, "#6d1826", 9); yarn2D(p, hx, hy - 60, 104, col, flow(hx + s * 80, hy - 10, s * 30, 330, 9, 22, ph + s)); p.ell(hx + s * 6, hy + 40, 60, 34, FSK, 9); for (let i = -2; i <= 1; i++) { const q = [[hx + i * 30 + 14, hy + 34], [hx + i * 34 + 16, hy - 12]]; p.stroke(q, 33); p.stroke(q, 19, FSK); } } };
/** tangan gemetar memegang pensil (4A) */
export const handPencil = (p, o = {}) => { const { t = 0 } = o, r = -24 + 7 * t; limb(p, [1000, 900], [860, 850], [690, 800], 120, SHIRT, 12); p.poly(rrect(676, 726, 730, 878, 14), "#e9f1ff", 10); withT(p, 520, 790, r, 1, 1, () => { p.poly([[506, 470], [540, 470], [540, 850], [523, 896], [506, 850]], "#f2bd4e", 9); p.poly([[506, 850], [540, 850], [523, 896]], "#ffe2bd", 7); p.poly([[506, 440], [540, 440], [540, 474], [506, 474]], "#e8829b", 8); p.stroke([[523, 480], [523, 842]], 4, "#c98d2e"); }); p.ell(610, 800, 88, 74, HSK, 11); for (let i = 0; i < 4; i++) { const q = curve([610 - i * 6, 744 + i * 36], [540 - i * 3, 730 + i * 34], [500 + i * 4, 762 + i * 32], 8); p.stroke(q, 50); p.stroke(q, 33, HSK); } const q = curve([600, 760], [560, 716], [528, 700], 6); p.stroke(q, 50); p.stroke(q, 33, HSK); };
/** telunjuk menekan tombol (11D). ujung jari di (330,500) */
export const finger = (p) => { limb(p, [1010, 640], [900, 610], [760, 560], 130, SHIRT, 12); p.poly(rrect(720, 478, 776, 650, 14), "#e9f1ff", 10); p.ell(650, 552, 96, 80, HSK, 11); const f = [[620, 520], [350, 502]]; p.stroke(f, 66); p.stroke(f, 46, HSK); p.stroke(curve([340, 488], [352, 482], [372, 484], 5), 9, "#ffeedd"); for (let i = 0; i < 3; i++) { const q = curve([600, 556 + i * 28], [548, 556 + i * 28], [566, 578 + i * 26], 6); p.stroke(q, 46); p.stroke(q, 30, HSK); } p.stroke([[480, 480], [480, 498]], 5); };
export const fxDrop = (p, k = 1) => { p.poly([[500, 380], ...ellPts(500, 520, 70 * k, 90, -28, 208)], "#7a452a", 14); p.ell(478, 540, 13, 22, "#c98d6a", 0); };
export const fxWhisper = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; p.arc(500, 600, 90 + k * 330, 90 + k * 330, 214, 326, 16 * (1 - k) + 5, `rgba(214,244,255,${(0.75 * Math.sin(Math.PI * k)).toFixed(2)})`); } };
export const fxRays = (p, seed) => { for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + rnd(seed, i) * 0.16, r0 = 330 + rnd(seed, i + 9) * 80; p.poly([[500 + Math.cos(a - 0.03) * 760, 500 + Math.sin(a - 0.03) * 760], [500 + Math.cos(a) * r0, 500 + Math.sin(a) * r0], [500 + Math.cos(a + 0.03) * 760, 500 + Math.sin(a + 0.03) * 760]], "rgba(240,246,255,.75)", 0); } };
export const fxTwinkle = (p, t) => { for (let i = 0; i < 9; i++) { const k = (t + rnd(3, i)) % 1, s = 34 * Math.sin(Math.PI * k), x = 80 + rnd(5, i) * 840, y = 80 + rnd(7, i) * 800; if (s > 3) p.poly([[x, y - s], [x + s * 0.2, y - s * 0.2], [x + s, y], [x + s * 0.2, y + s * 0.2], [x, y + s], [x - s * 0.2, y + s * 0.2], [x - s, y], [x - s * 0.2, y - s * 0.2]], "rgba(255,246,214,.95)", 0); } };
export const fxDust = (p, t) => { for (let i = 0; i < 9; i++) { const x = 500 + (rnd(2, i) - 0.5) * 620 * (0.5 + t), y = 160 + t * (500 + rnd(4, i) * 300), r = 12 + rnd(6, i) * 26; p.ell(x, y, r, r * 0.8, `rgba(225,228,245,${(0.9 * (1 - t)).toFixed(2)})`, 0); } };
export const ball = (p, o) => { withT(p, 500, 500, o.r || 0, 1, 1, () => yarn2D(p, 500, 500, 330, o.c, flow(780, 640, 150, 260, 9, 40, o.ph || 0))); };
// 03-people.js: man(): orang serbaguna yang dipakai semua film, plus Tuan Kembung, kambing, kucing, bulan
// ===== Pemeran "Makin Ngaco, Makin Besar" (di atas toonbase.js + cast.js). Kanvas 1000x1000, telapak y=975 =====
Object.assign(FACE, { shout: { eye: ["shock", "shock"], brow: [4, -7], mouth: "laugh" }, proud: { eye: ["dash", "dash"], brow: [-3, -4], mouth: "smirk" }, oh: { eye: ["shock", "shock"], brow: [-6, -5], mouth: "o" }, talk: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "laugh" }, sad: { eye: ["lid", "lid"], brow: [-4, 3], mouth: "frown" } });
for (const n of Object.keys(FACE)) FACE[n + "_"] = { ...FACE[n], mouth: "-" };
const mouthO = (p, x, y, w, h, op) => { if (op <= 0.05) { p.stroke(curve([x - w * 0.6, y], [x, y + 8], [x + w * 0.6, y - 2], 8), 8); return; } const mp = [...curve([x - w, y], [x, y - 5], [x + w, y], 10), ...curve([x + w, y], [x + w * 0.86, y + h * 0.8], [x, y + h], 10), ...curve([x, y + h], [x - w * 0.86, y + h * 0.8], [x - w, y], 10)]; p.poly(mp, "#5a1e28", 0); p.clip(mp, () => { p.poly([[x - w, y - 20], [x + w, y - 20], [x + w * 0.86, y + Math.min(17, h * 0.34)], [x - w * 0.86, y + Math.min(17, h * 0.34)]], "#ffffff", 0); if (h > 26) p.ell(x + 4, y + h * 0.96, w * 0.56, h * 0.36, "#e86e78", 0); }); p.poly(mp, null, 8); };
const KY = "#34549f", KR = "#e23b45", KH = "#5b3a86", KSK = "#f5c9a0", KP = "#2a427f", TEAL = "#1fa79c", KSH = [0.5, 0.48, 0.62], KLP = "#263f7e";
export const btn2D = (p, x, y, r, rot = 0) => withT(p, x, y, rot, 1, 1, () => { p.ell(x, y, r, r, KR, Math.max(4, r * 0.24)); p.arc(x, y, r * 0.66, r * 0.66, 0, 360, Math.max(2, r * 0.1), "#a01f2c"); p.arc(x, y, r * 0.82, r * 0.82, 200, 280, Math.max(2, r * 0.12), "#ff9aa0"); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.dot(x + a * r * 0.24, y + b * r * 0.24, r * 0.12); });
/** kepala Tuan Kembung: lonjong, jambul ungu, hidung runcing, kumis melintir */
export const kbHead = (p, cx, hc, o = {}) => {
  const { facing = 0, expr = "smile", blink = 0, look = 0, light = DEF_LIGHT } = o, sh_ = expr === "shout" ? 1 : 0, H = { a: 88, b: 118 + 14 * sh_, nTop: 2, nBot: 1.9, egg: -0.05, asym: 0.03 * facing, rot: 0, noise: 0.004, seed: 4 }, hp = blobPts(cx, hc + 2 + 14 * sh_, H), f = facing * 12;
  for (const s of [-1, 1]) { p.ell(cx + s * 90, hc + 14, 19, 27, KSK, 9); p.arc(cx + s * 92, hc + 14, 8, 13, 0, 360, 4, "#c98a66"); }
  p.shadedFill(hp, KSK, mul(KSK, [0.88, 0.7, 0.72]), light, 112); p.inkRing(hp, 11, thickAngle(light), 0.22);
  faceFront(p, cx, hc + 6, 178, o.open !== undefined ? expr + "_" : expr, facing, look, blink, false, KSK);
  if (o.open !== undefined) mouthO(p, cx + f, hc + 44, 40 * (1 + (o.mw || 0)), 12 + 46 * o.open * (1 - 0.5 * (o.mw || 0)), o.open);
  for (const q of [-1, 1]) { const sb = [[cx + q * 93, hc + 10], [cx + q * 97, hc - 62], [cx + q * 60 + f, hc - 74], [cx + q * 66 + f, hc - 50], [cx + q * 76, hc - 30]]; p.poly(sb, KH, 8); }
  p.g.save(); p.g.translate(cx, hc - 60 + (o.pd || 0)); p.g.rotate(R2(o.pt || 0)); p.g.translate(-cx, -(hc - 60));
  const pc = [[cx - 101, hc - 58], [cx - 88, hc - 150], ...curve([cx - 84, hc - 156], [cx + 2, hc - 172], [cx + 86, hc - 156], 12), [cx + 91, hc - 150], [cx + 101, hc - 58], ...curve([cx + 98, hc - 54], [cx, hc - 74], [cx - 98, hc - 54], 12)];
  p.gradFill(pc, "#3a3346", "#15111d", light); p.clip(pc, () => { p.stroke(curve([cx - 92, hc - 132], [cx, hc - 150], [cx + 92, hc - 132], 12), 5, "#5d5470"); p.stroke([[cx - 70, hc - 74], [cx - 64, hc - 136]], 8, "rgba(255,255,255,.2)"); p.stroke(curve([cx - 100, hc - 66], [cx, hc - 86], [cx + 100, hc - 66], 12), 4, "#5d5470"); }); p.poly(pc, null, 11); p.g.restore();
  p.poly([...curve([cx - 5 + f, hc - 6], [cx - 14 + f, hc + 8], [cx - 13 + f, hc + 18], 6), ...curve([cx - 9 + f, hc + 23], [cx + 8 + f, hc + 26], [cx + 15 + f, hc + 19], 5), ...curve([cx + 14 + f, hc + 14], [cx + 6 + f, hc + 6], [cx + 5 + f, hc - 6], 6)], mix(KSK, "#e8875f", 0.35), 7);
};
const kbArm = (p, A, K, H) => { limb(p, A, K, H, 32, KY, 9); { const dx = H[0] - K[0], dy = H[1] - K[1], l = Math.hypot(dx, dy) || 1, c = [H[0] - dx / l * 16, H[1] - dy / l * 16], n = [-dy / l * 17, dx / l * 17]; p.stroke([[c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]]], 20); p.stroke([[c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]]], 11, "#ffffff"); } hand(p, H[0], H[1], KSK, 20); };
const POSE = { down: [[-1, -26, 70, -14, 150], [1, 26, 70, 14, 150]], wide: [[-1, -90, 26, -205, 6], [1, 90, 26, 205, 6]], up: [[-1, -100, 24, -120, -118], [1, 100, 24, 120, -118]], point: [[-1, -84, 74, -20, 116], [1, 92, 10, 190, -44]], hip: [[-1, -96, 66, -10, 116], [1, 96, 66, 10, 116]], one: [[-1, -84, 74, -20, 116], [1, 86, -10, 92, -134]], flail: [[-1, -110, -20, -170, -96], [1, 110, 30, 196, -20]] };
const suitV = (p, x, y0, y1, w, clip) => p.clip(clip, () => { for (const q of [-1, 1]) p.poly([[x, y1 + 8], [x + q * w * 1.15, y0 - 30], [x + q * w * 2.0, y0 - 30], [x + q * w * 1.75, y0 + (y1 - y0) * 0.42], [x + q * w * 1.25, y0 + (y1 - y0) * 0.46], [x + q * w * 1.4, y0 + (y1 - y0) * 0.6]], KLP, 7); p.poly([[x - w * 1.15, y0 - 30], [x + w * 1.15, y0 - 30], [x, y1 + 6]], "#ffffff", 7); p.poly([[x - 10, y0], [x + 10, y0], [x + Math.min(16, w * 0.32), y1 - 34], [x, y1 - 4], [x - Math.min(16, w * 0.32), y1 - 34]], TEAL, 7); });
/** b = jari-jari perut (0 = ceking). sc = skala gambar di kanvas, dikompensasi s */
export const kb = (p, o = {}) => withT(p, 500, 975, 0, o.sc || 1, o.sc || 1, () => {
  const { b = 0, a = "down", light = DEF_LIGHT, miss = [], headTilt = 0, lean = 0, kick = 0 } = o, x = 500, cr = o.cr || 0, jl = o.jl || 0, mo = o.mo ?? 1, mx = (u, v) => u + (v - u) * mo, leg = (b ? mx(270, o.leg ?? 130) : 270) - cr, hip = 975 - leg, cy = b ? mx(hip - 115, hip + b * 0.12 - b) : 0, top = b ? mx(hip - 235, hip + b * 0.12 - b * 1.97) : hip - 235, L = b ? mx(24, Math.min(b * 0.4, 74)) : 24, rx = mx(62, b), ry = mx(140, b * 0.97), bs = mx(52, b * 0.52), ty = hip - 705;
  for (const s of [-1, 1]) { const kx = s * kick * (s > 0 ? 1 : 0.4); limb(p, [x + s * L, hip - 14], kick || cr ? [x + s * L + kx * 0.3 + s * Math.sqrt(Math.max(0, cr)) * (b ? 2.6 : 3.4), (hip + 950) / 2 + (kick ? 8 : 0)] : null, [x + s * (L + 4) + kx, 948 - Math.abs(kx) * 0.3], 38, KP, 10); shoe(p, x + s * (L + 6) + kx, 971 - Math.abs(kx) * 0.3, s, kx * 0.3, "#2a2230"); }
  withT(p, x, hip, lean, 1, 1, () => {
    limb(p, [x, top + 14], null, [x, top - 56], 34, KSK, 10);
    let sy, sx;
    if (b) { const tp = ellPts(x, cy, rx * (1 + jl), ry * (1 - jl), 0, 360, 0, 96); p.shadedFill(tp, KY, mul(KY, KSH), light, b, 0.4, 0.98, 1.38); p.clip(tp, () => { p.ell(x - b * 0.42, cy - b * 0.5, b * 0.2, b * 0.12, "rgba(255,255,255,.22)", 0, 0, 360, -28); p.stroke(curve([x, cy - b], [x + b * 0.1, cy], [x, cy + b], 14), 5, "#203675"); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke(curve([x + s * b * 0.12, cy + (i - 1) * b * 0.52], [x + s * b * 0.24, cy + (i - 1) * b * 0.52 + s * 5], [x + s * b * (0.36 + 0.05 * i), cy + (i - 1) * b * 0.52 - 10], 6), 4, "#203675"); }); suitV(p, x, top + 14, cy - bs - Math.max(11, b * 0.11) - 2, Math.max(34, b * 0.29), tp); p.inkRing(tp, 14, thickAngle(light)); sy = top + mx(30, b * 0.2); sx = mx(48, Math.max(44, b * 0.52)); }
    else { const tp = blobPts(x, 590 + ty, { a: 62, b: 140, nTop: 2.4, nBot: 3, egg: 0.08, asym: 0, rot: 0, noise: 0.004, seed: 3 }); p.gradFill(tp, KY, mul(KY, KSH), light); p.clip(tp, () => p.stroke([[x, 450 + ty], [x + 2, 740 + ty]], 5, "#203675")); suitV(p, x, 474 + ty, 566 + ty, 33, tp); p.inkRing(tp, 12, thickAngle(light)); sy = 500 + ty; sx = 48; }
    for (let i = 0; i < 3; i++) { const bx = b ? x + b * 0.05 * (1 - Math.abs(i - 1)) : x, by = b ? cy + (i - 1) * bs : 584 + i * 52 + ty, r = b ? Math.max(11, b * 0.11) : 12; if (miss.includes(i)) { for (const s of [-1, 1]) p.stroke([[bx - s * r * 0.6, by - r * 0.6], [bx + s * r * 0.6, by + r * 0.6]], 6, "#fff3d6"); p.stroke(curve([bx, by], [bx + r, by + r * 1.1], [bx + r * 0.6, by + r * 2], 6), 4, "#fff3d6"); } else btn2D(p, bx, by, r, i * 25); }
    p.poly([[x - 46, top - 6], [x, top + 26], [x + 46, top - 6], [x + 26, top - 32], [x - 26, top - 32]], "#ffffff", 8);
    p.poly([[x - 14, top + 4], [x + 14, top + 4], [x + 9, top + 30], [x - 9, top + 30]], "#2fc0b2", 7);
    POSE[a].forEach((v, i) => { const w = POSE[o.a2 || a][i], t = o.ak || 0, g = v.map((c, n) => c + (w[n] - c) * t), sw = (o.sw || 0) * g[0], w2 = i ? (o.wa || 0) : (o.wb || 0); kbArm(p, [x + g[0] * sx, sy], [x + g[0] * sx + g[1] + w2 * 0.25, sy + g[2] + sw * 0.4 + w2 * 0.35], [x + g[0] * sx + g[3] + w2 * 0.5, sy + g[4] + sw + w2]); });
    withT(p, x, top - 40, headTilt, 1, 1, () => kbHead(p, x, top - 148, o));
  });
});
/** hanya kepala + leher + kerah, dipasang di atas perut 3D */
export const kbTop = (p, o = {}) => { const x = 500, top = 930; limb(p, [x, 990], null, [x, top - 60], 34, KSK, 10); p.poly([[x - 60, top + 8], [x, top + 38], [x + 60, top + 8], [x + 30, top - 32], [x - 30, top - 32]], "#ffffff", 8); p.poly([[x - 18, top + 14], [x + 18, top + 14], [x + 13, top + 48], [x - 13, top + 48]], "#2fc0b2", 7); withT(p, x, top - 40, o.headTilt || 0, 1, 1, () => kbHead(p, x, top - 148, o)); };
export const kbFace = (p, o = {}) => withT(p, 500, 500, 0, 1.75, 1.75, () => kbHead(p, 500, 566, o));

// ---------- pemeran pendukung ----------
const MP = { suap: [104, 0, 229, -155], cross: [40, 70, -96, 74], carry: [44, 96, -36, 118], serve: [62, 76, 40, 40], high: [70, -40, 50, -190], down: [40, 84, 28, 166], hold: [46, 78, -44, 128], clap: [58, 74, -76, 60], up: [104, 10, 92, -128], open: [84, 60, 150, -10], reach: [70, 70, 150, 30], fwd: [40, 90, 96, 96], push: [56, 30, 20, -60], point: [84, 40, 190, -30], hip: [84, 70, 4, 120], eye: [96, 40, 20, -96] };
/** o: cloth, pant, skin, hat(hair|cap|bun|hijab|bald), hair, cap, apron, coat, tie, specs, beard, btn, belly, back, sit, L, R */
export const man = (p, o0 = {}) => { const o = gayaTokoh({ ...o0, skin: o0.skin ?? "#ecbd92" }); // rambut, telinga, dan topi membaca o.skin langsung
  const { cloth = "#5aa9d6", pant = "#3d4468", skin, hat = "hair", hair = "#33253a", expr = "smile", facing = 0, look = 0, blink = 0, light = DEF_LIGHT, L = "down", R = "down", lean = 0, headTilt = 0, belly = 0, seed = 3, back = false } = o, x = 500, th = thickAngle(light), sl = o.coat || cloth, late = [];
  const kakiD = o.sit && o.mid && HOOK[o.mid].duduk; if (!o.tk && !kakiD) for (const s of [-1, 1]) if (o.sit) { limb(p, [x + s * 50, 770], null, [x + s * 62, 890], 40, pant, 10); shoe(p, x + s * 62, 914, s); } else if (o.melayang !== undefined) { const w = o.melayang, kn = [x + s * 44 + w * 30 + (s > 0 ? 16 : -4), 838], ft = [x + s * 36 + w * 86 + (s > 0 ? -4 : 26), s > 0 ? 926 - Math.abs(w) * 30 : 944 - Math.abs(w) * 8]; limb(p, [x + s * 34, 736], kn, ft, 42, pant, 10); shoe(p, ft[0] + 4, ft[1] + 20, 1, 34 + w * 26, o.shoe); }
    else { const cr = o.cr || 0, up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54; limb(p, [x + s * 34, 740 + cr], up || cr > 0.5 ? [x + s * (38 + Math.sqrt(cr) * 3 + up * 0.15), 850 + cr * 0.5 - up * 0.6] : null, [x + s * 40, 950 - up], 42, pant, 10); if (o.mid !== 'panjangKets') shoe(p, x + s * 40, 971 - up, s, 0, o.shoe); }
  if (kakiD) kakiD(p, x, o); else if (o.mid) HOOK[o.mid](p, x, o);
  withT(p, x, 760, lean, 1 + (o.cr || 0) * 0.0009, 1 - (o.cr || 0) * 0.0007, () => {
    const by = belly ? 700 : 628, tp = belly ? ellPts(x, by, belly, belly * 0.94, 0, 360, 0, 80) : blobPts(x, 628, { a: 98, b: 140, nTop: 2.2, nBot: 2.9, egg: 0.13, asym: 0, rot: 0, noise: 0.005, seed: 3 });
    const sx = belly ? belly * 0.66 : 82, sy = belly ? by - belly * 0.62 : 566;
    for (const [s, k] of o.kepala ? [] : [[-1, L], [1, R]]) { let dpn = false; const mp_ = (z) => (Array.isArray(z) ? z : MP[z]), m = mp_(k).slice(0, 4).map((c, n) => c + (mp_((s < 0 ? o.L2 : o.R2) || k)[n] - c) * ((s < 0 ? o.lk : o.rk) || 0)); if (k === "clap") { m[2] += 44 * (o.ck || 0); m[0] += 10 * (o.ck || 0); } m[3] += (o.sw || 0) * s + (s > 0 ? (o.wa || 0) : (o.wb || 0)); m[2] += (s > 0 ? (o.wa || 0) : (o.wb || 0)) * 0.4; m[1] += (o.sw || 0) * s * 0.4; const arm = () => { const H = [x + s * (sx + m[2]), sy + m[3]]; const pdk_ = o.lengan === 'pendek', SKH = [[x + s * sx, sy], [x + s * (sx + m[0]), sy + m[1]], H]; if (dpn) lenganDepan(p, ...SKH, sl, skin, s, pdk_, pdk_ ? null : LENGAN[o.bx]); else if (pdk_) lenganPendek(p, curve(...SKH, 24), sl, skin); else limb(p, ...SKH, 34, sl, 9); if (!dpn && !pdk_ && LENGAN[o.bx]) LENGAN[o.bx](p, curve([x + s * sx, sy], [x + s * (sx + m[0]), sy + m[1]], H, 24)); if (o.phone && s > 0) { p.poly(rrect(H[0] - 25, H[1] - 74, H[0] + 25, H[1] + 6, 8), "#2b2440", 8); if (back) p.poly(rrect(H[0] - 17, H[1] - 66, H[0] + 17, H[1] - 6, 4), "#bfeaff", 0); else p.ell(H[0] - 9, H[1] - 58, 6, 6, "#8fa3c4", 0); } const it = s > 0 ? o.hr : o.hl; if (it) HOOK[it](p, H[0], H[1], s, o); hand(p, H[0], H[1], o.glove || skin, 20); if (k === "point") p.stroke([[H[0], H[1]], [H[0] + s * 34, H[1] - 8]], 11, INK); }; if (k[4] || k === "corong" || k === "suapS" || (o.late && s > 0) || k === "gantung" || k === "clap" || k === "hold" || k === "fwd" || k === "push" || belly) late.push(() => { dpn = true; arm(); }); else arm(); }
    if (hat === "hijab") p.poly(blobPts(x, 560, { a: 118, b: 74, nTop: 2.2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.006, seed: 5 }), null, 0);
    if (!o.kepala) if (belly) { p.shadedFill(tp, sl, mul(sl, [0.6, 0.62, 0.74]), light, belly, 0.4, 0.98, 1.38); p.clip(tp, () => p.ell(x - belly * 0.42, by - belly * 0.5, belly * 0.2, belly * 0.12, "rgba(255,255,255,.35)", 0, 0, 360, -28)); } else p.gradFill(tp, sl, mul(sl, [0.62, 0.62, 0.74]), light);
    if (!o.kepala) p.clip(tp, () => { if (o.bx) HOOK[o.bx](p, x, o); if (back) return; if (o.coat) { const w = belly ? belly * 0.34 : 34; p.poly([[x - w, 440], [x + w, 440], [x + (belly ? w : 12), 900], [x - (belly ? w : 12), 900]], cloth, 7); } if (o.apron) { p.poly([[x - 54, 520], [x + 54, 520], [x + 78, 800], [x - 78, 800]], o.apron, 7); p.poly(rrect(x - 40, 650, x + 40, 706, 8), mul(o.apron, [0.9, 0.88, 0.84]), 5); } });
    if (!o.kepala) p.inkRing(tp, 12, th);
    if (!back && (o.tie || o.coat)) { const ny = belly ? by - belly * 0.9 : 510; if (o.tie) p.poly([[x - 11, ny + 10], [x + 11, ny + 10], [x + 20, ny + 108], [x, ny + 134], [x - 20, ny + 108]], o.tie, 7); for (const s of [-1, 1]) p.poly([[x, ny + 12], [x + s * 56, ny - 12], [x + s * 48, ny + 34]], "#ffffff", 7); }
    if (belly) { btn2D(p, x, by + belly * 0.3, 20, 20); }
    if (o.steth) { p.stroke(curve([x - 40, 512], [x - 60, 640], [x + 10, 650], 10), 12); p.stroke(curve([x + 40, 512], [x + 66, 620], [x + 150, 610], 10), 12); }
    const ny = belly ? by - belly * 0.94 : 520;
    withT(p, x, ny, headTilt, 1, 1, () => {
      const hc = ny - 106, H = headBlob(seed, 118, facing), hp = blobPts(x, hc, H);
      if (hat === "hijab") { const hb = blobPts(x, hc + 6, { ...H, a: 138, b: 136 }), dr = blobPts(x, hc + 120, { a: 124, b: 66, nTop: 2, nBot: 2.4, egg: 0.08, asym: 0, rot: 0, noise: 0.01, seed: 6 }); p.gradFill(dr, o.scarf, mul(o.scarf, [0.7, 0.64, 0.78]), light); p.inkRing(dr, 11, th); p.shadedFill(hb, o.scarf, mul(o.scarf, [0.7, 0.64, 0.78]), light, 138); p.inkRing(hb, 13, th); if (!back) { const fp = blobPts(x + facing * 12, hc + 10, { ...H, a: 98, b: 96 }); p.shadedFill(fp, skin, mul(skin, [0.88, 0.72, 0.74]), light, 98); p.poly(fp, null, 8); const lp = mul(o.scarf, [0.7, 0.62, 0.74]), kl = mix(o.scarf, "#ffffff", 0.32), X = x + facing * 6, y = hc + 8; p.clip(hb, () => { p.arc(X, y, 119, 117, 188, 262, 5, kl); p.arc(X + 3, y, 122, 120, 288, 372, 5, lp); p.arc(X, y, 113, 113, 288, 340, 4, lp); p.arc(X - 2, y, 121, 119, 104, 168, 5, lp); }); p.clip(dr, () => { p.stroke(curve([X - 112, hc + 104], [X - 40, hc + 186], [X + 118, hc + 128], 14), 5, lp); p.stroke(curve([X - 60, hc + 128], [X + 10, hc + 168], [X + 112, hc + 104], 14), 5, lp); p.stroke(curve([X - 98, hc + 116], [X - 44, hc + 166], [X + 20, hc + 170], 12), 4, kl); }); } else p.stroke(curve([x - 60, hc + 60], [x, hc + 96], [x + 60, hc + 58], 8), 5, mul(o.scarf, [0.6, 0.55, 0.7])); }
      else { if (hat === "bun") { p.ell(x + 8, hc - 138, 46, 42, hair, 11); }
        if (o.h0) HOOK[o.h0](p, x, hc, o); if (o.kuping !== 0) for (const s of [-1, 1]) p.ell(x + s * 116, hc + 14, 17, 24, skin, 9);
        const c = back && hat !== "bald" && hat !== "none" ? (hat === "cap" ? o.cap : hair) : skin; p.shadedFill(hp, c, mul(c, [0.84, 0.7, 0.76]), light, 118); p.inkRing(hp, 13, th);
        if (back) { if (hat === "cap") { const q = hp.filter(([, y]) => y > hc + 34); p.clip(hp, () => { p.poly([[x - 140, hc + 40], [x + 140, hc + 40], [x + 140, hc + 160], [x - 140, hc + 160]], hair, 8); }); p.poly(hp, null, 11); } else if (hat !== "none") p.stroke(curve([x - 56, hc - 60], [x - 20, hc - 92], [x + 20, hc - 88], 7), 7, hat === "bald" ? "rgba(255,255,255,.5)" : "#7b6a86"); }
        else if (hat === "hair" || hat === "bun") hatOn(p, { hat: "hair", hair, jacket: cloth }, hp, H, x, hc, light, seed, facing, false);
        else if (hat === "cap") hatOn(p, { hat: "cap", cap: o.cap, jacket: cloth }, hp, H, x, hc, light, seed, facing, false);
        if (hat === "bald") botakG(p, x, hc, o); }
      if (back) { if (o.hb) HOOK[o.hb](p, x, hc, o); return; }
      if (o.f0 && !HOOK[o.f0].atas) HOOK[o.f0](p, x + facing * 14, hc, o);
      if (o.beard) { const bd = blobPts(x + facing * 10, hc + 104, { a: 74, b: 62, nTop: 2.4, nBot: 1.7, egg: -0.3, asym: 0, rot: 0, noise: 0.02, seed: 7 }); p.shadedFill(bd, o.beard, mul(o.beard, [0.84, 0.86, 0.94]), light, 80); p.poly(bd, null, 9); }
      const nd = o.nd || 0; if (o.open !== undefined) mouthO(p, x + facing * 14, nd + hc + (hat === "hijab" ? 54 : 62), 30 * (1 + (o.mw || 0)), 10 + 32 * o.open * (1 - 0.5 * (o.mw || 0)), o.open); faceFront(p, x, nd + hc + (hat === "hijab" ? 20 : 27), hat === "hijab" ? 190 : 206, o.open !== undefined ? expr + "_" : expr, facing, look, blink, false, skin, o.beard || o.stache);
      if ((o.expr || "").startsWith("nangis")) airMata(p, x, hc + (hat === "hijab" ? -4 : /^topi/.test(o.h1 || "") ? 8 : 0), o);
      if (o.h1) HOOK[o.h1](p, x, hc, o); else if (hat === "none" && o.kuping !== 0) for (const e of [-1, 1]) telinga(p, x, hc, e, o); if (o.f0 && HOOK[o.f0].atas) HOOK[o.f0](p, x + (HOOK[o.f0].atas > 1 ? facing * 14 : 0), hc, o);
      if (o.specs) { for (const s of [-1, 1]) { p.arc(x + facing * 14.4 + s * 27, hc + 24, 25, 25, 0, 360, 7); p.arc(x + facing * 14.4 + s * 27, hc + 24, 18, 18, 205, 260, 5, "#ffffff"); } p.stroke([[x + facing * 14.4 - 4, hc + 22], [x + facing * 14.4 + 4, hc + 22]], 7); }
      if (o.btn) { btn2D(p, x + 6, hc - 66, 40, 18); for (const [a, r0, r1] of [[-150, 62, 92], [-90, 62, 100], [-30, 62, 92]]) p.stroke([[x + 6 + r0 * Math.cos(R2(a)), hc - 66 + r0 * Math.sin(R2(a))], [x + 6 + r1 * Math.cos(R2(a)), hc - 66 + r1 * Math.sin(R2(a))]], 9, "#ffe27a"); }
      if (o.sweat) p.poly([[x + 104, hc - 50], ...ellPts(x + 104, hc - 24, 10, 13, -20, 200)], "#9fdcff", 5);
    });
    if (o.pdk) pundakB(p, x, o); late.forEach((f) => f());
  }, 0, o.sit ? 0 : (o.cr || 0));
};
export const bill2D = (p, x, y, s, rot) => withT(p, x, y, rot, s, s, () => { p.poly(rrect(x - 90, y - 44, x + 90, y + 44, 8), "#7fcf86", 9); p.stroke(rrect(x - 74, y - 30, x + 74, y + 30, 4).concat([[x + 74, y - 30]]), 4, "#3f8f57"); p.ell(x, y, 25, 25, "#d9f5cf", 6); p.g.font = "40px Lilita"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillStyle = "#2f7a48"; p.g.fillText("$", x, y + 2); });
export const goat = (p, o = {}) => { const W_ = "#fff6e6", light = DEF_LIGHT, sh = [0.84, 0.76, 0.84], hx = 690, hy = 430;
  for (const lx of [300, 380, 540, 610]) { limb(p, [lx, 740], null, [lx, 940], 36, lx % 3 ? W_ : "#efe2cf", 10); p.poly(rrect(lx - 24, 936, lx + 24, 975, 8), "#5c4a52", 8); }
  withT(p, 290, 620, 16 * (o.tl || 0), 1, 1, () => p.poly([...curve([270, 640], [190, 600], [186, 520], 7), ...curve([186, 520], [250, 540], [300, 600], 7)], W_, 10));
  const bd = blobPts(450, 670, { a: 205, b: 118, nTop: 2.3, nBot: 2.2, egg: 0, asym: 0, rot: -0.05, noise: 0.012, seed: 4 }); p.gradFill(bd, W_, mul(W_, sh), light); p.inkRing(bd, 13, thickAngle(light)); p.clip(bd, () => { for (const [a, b] of [[360, 640], [430, 700], [500, 630], [330, 710]]) p.arc(a, b, 26, 14, 20, 160, 5, "#d9c8b4"); });
  p.poly([[570, 630], [630, 680], [652, 660], [732, 530], [650, 480]], W_, 0); p.stroke([[596, 588], [648, 500]], 12); p.stroke([[650, 664], [728, 545]], 12);
  withT(p, 640, 560, o.hd || 0, 1, 1, () => {
  for (const [s, c] of [[-1, 0], [1, 0]]) { const h = curve([hx + s * 34, hy - 84], [hx + s * 40, hy - 190], [hx - 40 + s * 46, hy - 250], 12); p.stroke(h, 42); p.stroke(h, 24, "#c79a63"); p.stroke(h.slice(2, 9), 5, "#e9c795"); }
  for (const s of [-1, 1]) { const e = ellPts(hx + s * 124, hy - 14, 62, 27, 0, 360, s * 22 + 14 * (o.er || 0)); p.poly(e, W_, 10); p.ell(hx + s * 124, hy - 12, 38, 13, "#f3b9a6", 0, 0, 360, s * 22); }
  const h = blobPts(hx, hy, { a: 82, b: 118, nTop: 2.2, nBot: 2, egg: -0.2, asym: 0, rot: 0, noise: 0.004, seed: 2 }); p.shadedFill(h, W_, mul(W_, sh), light, 118); p.inkRing(h, 13, thickAngle(light));
  p.poly([[hx - 22, hy + 112], [hx + 2, hy + 190], [hx + 26, hy + 110]], "#e6d6c0", 9); p.poly(blobPts(hx, hy - 104, { a: 40, b: 26, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.08, seed: 9 }), "#efe2cf", 9);
  for (const s of [-1, 1]) { p.ell(hx + s * 38, hy - 20, 23, 25, "#ffe07a", 8); p.stroke([[hx + s * 38 - 10, hy - 18], [hx + s * 38 + 10, hy - 18]], 9); p.poly([...ellPts(hx + s * 38, hy - 22, 26, 27, 180, 360), [hx + s * 38 + 26, hy - 26], [hx + s * 38 - 26, hy - 26]], "#efe2cf", 7); }
  p.ell(hx - 14, hy + 56, 6, 4, INK, 0); p.ell(hx + 14, hy + 56, 6, 4, INK, 0); p.stroke(curve([hx - 24, hy + 80], [hx, hy + 92], [hx + 30, hy + 78], 8), 9); if (o.bill !== false) bill2D(p, hx + 96, hy + 92 + 5 * (o.ch || 0), 0.95, 16 + 9 * (o.ch || 0));
  });
};
export const cat = (p, o = {}) => { const tw = 60 * (o.tl || 0); const c = "#4a4058"; p.stroke(curve([600, 930], [760 + tw * 0.3, 900], [720 + tw, 740], 12), 62); p.stroke(curve([600, 930], [760 + tw * 0.3, 900], [720 + tw, 740], 12), 42, c); const b = blobPts(500, 830, { a: 120, b: 145, nTop: 2, nBot: 3, egg: 0.2, asym: 0, rot: 0, noise: 0.004, seed: 3 }); p.shadedFill(b, c, mul(c, [0.6, 0.6, 0.7]), DEF_LIGHT, 140); p.poly(b, null, 13);
  for (const s of [-1, 1]) p.poly([[500 + s * 100, 600], [500 + s * 112, 440], [500 + s * 20, 520]], c, 13); const h = headBlob(3, 118, 0), hp = blobPts(500, 600, h); p.shadedFill(hp, c, mul(c, [0.6, 0.6, 0.7]), DEF_LIGHT, 118); p.poly(hp, null, 13); for (const s of [-1, 1]) { p.ell(500 + s * 46, 596, 30, 34, "#ffe45c", 8); p.ell(500 + s * 46, 584, 9, 24, INK, 0); for (const d of [-8, 14]) p.stroke([[500 + s * 60, 650 + d * 0.4], [500 + s * 140, 640 + d]], 5, "#d9cfe6"); } p.poly([[488, 636], [512, 636], [500, 650]], "#f08aa0", 5); };
/** bulan lama: wajah pejabat mengantuk dari kawah dan debu */
export const moon = (p, o = {}) => { const { face = 0, lx = 0, open = 0, btns = 1, lid = 0.45 } = o, C = "#f6e6b2", D = "#caa968", R_ = 440, c = 500, ls = R2(-140); const tp = ellPts(c, c, R_, R_, 0, 360, 0, 120); p.shadedFill(tp, C, "#c79f63", ls, R_, 0.36, 0.95, 1.42);
  p.clip(tp, () => { for (const [a, b, r] of [[-0.62, 0.36, 70], [0.6, -0.5, 78], [-0.5, -0.66, 48], [0.72, 0.3, 54], [0.12, -0.84, 40], [-0.84, -0.1, 34], [0.44, 0.74, 44]]) { p.ell(c + a * R_, c + b * R_, r, r * 0.8, "#e0c485", 0); p.arc(c + a * R_, c + b * R_, r, r * 0.8, 150, 330, 9, "#b38d50"); p.arc(c + a * R_, c + b * R_, r, r * 0.8, 340, 500, 7, "#fff6d4"); } for (let i = 0; i < 46; i++) p.dot(c + (rnd(3, i) - 0.5) * 860, c + (rnd(6, i) - 0.5) * 860, 3 + rnd(9, i) * 5, "rgba(170,132,74,.45)"); });
  p.inkRing(tp, 20, thickAngle(ls));
  if (face) { const y = c - 70; for (const s of [-1, 1]) { const ex = c + s * 132, e = ellPts(ex, y, 78, 64); p.arc(ex, y + 40, 82, 60, 25, 155, 9, "#a9834a"); p.arc(ex, y + 62, 70, 50, 35, 145, 7, "#a9834a"); p.poly(e, "#fffdf2", 0); p.clip(e, () => { p.dot(ex + lx * 34, y + 10, 26); p.dot(ex + lx * 34 - 9, y + 2, 8, "#fff"); p.poly([[ex - 90, y - 90], [ex + 90, y - 90], [ex + 90, y - 66 + 132 * lid], [ex - 90, y - 66 + 132 * lid]], "#e3c98c", 0); }); p.poly(e, null, 13); const ly = y - 66 + 132 * lid; p.stroke([[ex - 78, ly], [ex + 78, ly]], 13); const br = curve([ex - s * 74, y - 84 + (open ? 14 : 0)], [ex, y - 128], [ex + s * 92, y - 86], 10); p.stroke(br, 50); p.stroke(br, 30, "#fffaf0"); }
    p.poly([...curve([c - 26, y + 4], [c - 56, y + 96], [c - 40, y + 132], 8), ...curve([c - 26, y + 150], [c + 16, y + 158], [c + 44, y + 130], 8), ...curve([c + 50, y + 96], [c + 34, y + 60], [c + 20, y + 4], 8)], "#ecd08f", 12);
    if (open) { const m = blobPts(c + 4, y + 240 + 26 * open, { a: 80, b: 16 + 44 * open, nTop: 2.4, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.poly(m, "#5a1e28", 12); p.clip(m, () => { p.poly(rrect(c - 40, y + 200, c - 4, y + 246, 6), "#fffdf0", 7); p.ell(c + 8, y + 316, 50, 26, "#e86e78", 0); }); } else p.stroke(curve([c - 60, y + 262], [c, y + 238], [c + 62, y + 262], 10), 13);
    for (const s of [-1, 1]) p.poly([[c, y + 176], ...curve([c + s * 6, y + 168], [c + s * 90, y + 150], [c + s * 172, y + 214], 10), ...curve([c + s * 166, y + 222], [c + s * 80, y + 236], [c, y + 206], 10)], "#fffaf0", 11); }
  if (btns) { btn2D(p, c, c + (face ? 292 : 190), 44, 12); btn2D(p, c, c + 388, 36, -20); } };
export const xray = (p) => { const g = p.g, B = "#0d4d68"; g.fillStyle = B; g.fillRect(0, 0, 1000, 1000); const gr = g.createRadialGradient(500, 600, 60, 500, 600, 520); gr.addColorStop(0, "#3aa9c9"); gr.addColorStop(1, B); g.fillStyle = gr; g.fillRect(0, 0, 1000, 1000); p.ell(500, 620, 330, 330, "rgba(150,230,250,.28)", 0); const W_ = "#dcfaff"; p.arc(500, 620, 330, 330, 0, 360, 10, W_);
  p.stroke([[500, 300], [500, 160]], 26, W_); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.stroke(curve([500, 340 + i * 44], [500 + s * 130, 318 + i * 44], [500 + s * (190 + i * 18), 390 + i * 44], 10), 15, W_); p.poly(blobPts(500, 92, { a: 62, b: 78, nTop: 2, nBot: 2.2, egg: -0.1, asym: 0, rot: 0, noise: 0, seed: 1 }), W_, 0); for (const s of [-1, 1]) p.ell(500 + s * 24, 88, 15, 19, B, 0); p.stroke([[478, 138], [522, 138]], 6, B); for (const s of [-1, 1]) p.stroke([[500 + s * 80, 930], [500 + s * 84, 1000]], 24, W_);
  p.stroke([[330, 890], [330, 500]], 30, W_); for (const [y, w] of [[540, 110], [600, 84]]) p.stroke([[330 - w, y], [330 + w, y]], 20, W_); for (const [a, b, r] of [[330, 480, -90], [330, 480, -40], [330, 480, -140], [445, 536, -20], [215, 536, 200], [420, 604, 14], [240, 604, 166], [336, 690, -24], [324, 740, 200], [336, 800, -20]]) withT(p, a, b, r, 1, 1, () => p.poly([[a, b], ...curve([a + 10, b], [a + 40, b - 26], [a + 78, b - 4], 8), ...curve([a + 78, b - 4], [a + 44, b + 24], [a, b], 8)], "#a9f0c4", 0));
  withT(p, 590, 760, 0, 0.42, 0.42, () => { p.g.globalAlpha = 0.95; withT(p, 500, 500, 0, 1, 1, () => goat(p, {}), 80, 60); p.g.globalAlpha = 1; }); };
export const num = (p) => { p.g.font = "250px Lilita"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.lineJoin = "round"; withT(p, 500, 500, -5, 1, 1, () => { p.g.lineWidth = 62; p.g.strokeStyle = INK; p.g.strokeText("99,9%", 500, 500); p.g.lineWidth = 34; p.g.strokeStyle = "#ffb52e"; p.g.strokeText("99,9%", 500, 500); p.g.fillStyle = "#ffe45c"; p.g.fillText("99,9%", 500, 500); p.g.globalAlpha = 0.6; p.g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) p.ell(218 + i * 158, 428, 24, 9, "rgba(255,255,255,.8)", 0, 0, 360, -30); p.g.globalAlpha = 1; }); };
export const fxSmoke2 = (p) => { for (let i = 0; i < 6; i++) p.ell(500 + 40 * Math.sin(i * 1.3), 930 - i * 120, 44 + i * 13, 40 + i * 10, `rgba(110,104,128,${0.95 - i * 0.12})`, 10 - i); };
export const fxMove = (p) => { for (const [x, y, l] of [[300, 700, 160], [240, 800, 220], [330, 900, 180]]) p.stroke([[x, y], [x + l, y]], 13, "#ffffff"); };
export const moonArm = (p) => { limb(p, [330, 560], [560, 700], [720, 520], 74, "#f6e6b2", 13); p.ell(730, 512, 62, 56, "#f6e6b2", 13); for (const [a, b] of [[700, 470], [736, 462], [768, 484]]) p.arc(a, b + 30, 14, 18, 200, 340, 7); };
// 04-cat.js: pemeran "Iuran Kucing": sarung, helm ojol, wig badut, peralatan makan, kameo
// ===== Pemeran "Iuran Kucing" (di atas toonbase + cast + kembung). Kanvas 1000x1000, telapak y=975 =====
Object.assign(FACE, { flat: { eye: ["dash", "dash"], brow: [0, 0], mouth: "dash" }, wide: { eye: ["shock", "shock"], brow: [-7, -7], mouth: "wave" }, sulk: { eye: ["lid", "lid"], brow: [5, -5], mouth: "frown" } });
const RED = "#e2473f", GOLD_ = "#f7c13a", BLU = "#2f5fc4", BAND = "#f3e7c8", BANDD = "#cdb88e";
const txt = (p, t, x, y, s, fill, rot = 0, lw = 0, st = INK, font = "Lilita") => { const g = p.g; g.save(); g.translate(x, y); g.rotate(R2(rot)); g.font = s + "px " + font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.strokeText(t, 0, 0); } g.fillStyle = fill; g.fillText(t, 0, 0); g.restore(); };
const plaid = (p, poly, a, b, c) => p.clip(poly, () => { const g = p.g; g.fillStyle = a; g.fillRect(300, 600, 400, 400); g.fillStyle = b; for (let i = 0; i < 9; i++) { g.globalAlpha = 0.75; g.fillRect(340 + i * 44, 600, 16, 400); g.fillRect(300, 610 + i * 44, 400, 16); } g.globalAlpha = 1; g.fillStyle = c; for (let i = 0; i < 9; i++) { g.fillRect(364 + i * 44, 600, 4, 400); g.fillRect(300, 636 + i * 44, 400, 4); } });
const HOOK = {
  sarung: (p, x, o) => { const y = 700, poly = [[x - 92, y], [x + 92, y], ...curve([x + 100, y + 60], [x + 116, y + 130], [x + 108, y + 206], 8), ...curve([x + 108, y + 206], [x, y + 226], [x - 108, y + 206], 10), ...curve([x - 108, y + 206], [x - 116, y + 130], [x - 100, y + 60], 8)]; plaid(p, poly, "#2f8a6a", "#1f5f52", "#f4d98a"); p.poly(poly, null, 11); p.stroke(curve([x + 10, y + 60], [x + 34, y + 130], [x + 22, y + 212], 8), 7); },
  tee: (p, x) => { p.poly([[x - 44, 470], [x + 44, 470], [x, 548]], "#fff6e6", 7); txt(p, "7", x, 640, 96, "#ffffff", 0, 14, "#d9822b"); },
  // --- badut
  polka: (p, x, o) => { const g = p.g, [a, b, c] = o.pk; g.fillStyle = a; g.fillRect(x - 130, 460, 130, 340); g.fillStyle = b; g.fillRect(x, 460, 130, 340); for (const [u, v, r] of [[-60, 560, 17], [-36, 640, 15], [-74, 690, 16], [52, 580, 16], [74, 655, 15], [36, 720, 17]]) p.ell(x + u, v, r, r, c, 0); p.stroke([[x, 460], [x, 800]], 8); for (const y of [600, 680]) p.ell(x, y, 21, 21, c, 8); },
  baggy: (p, x, o) => { const [a, b] = o.pk; for (const [s, c] of [[-1, b], [1, a]]) p.poly([[x, 720], [x + s * 96, 712], ...curve([x + s * 104, 780], [x + s * 122, 860], [x + s * 84, 916], 8), [x + s * 14, 916]], c, 11); for (const s of [-1, 1]) p.poly([[x + s * 10, 902], [x + s * 92, 902], [x + s * 96, 934], [x + s * 6, 934]], "#fff6e6", 8); },
  makeup: (p, x, hc) => { p.ell(x, hc + 66, 64, 38, "#ffffff", 6); for (const s of [-1, 1]) { p.ell(x + s * 47, hc + 6, 34, 42, "#ffffff", 0); p.ell(x + s * 80, hc + 44, 17, 15, "#ff8f86", 0); p.poly([[x + s * 47 - 8, hc + 50], [x + s * 47, hc + 76], [x + s * 47 + 8, hc + 50]], "#4aa3e0", 0); } },
  ruff: (p, x) => { for (let i = -3; i <= 3; i++) p.ell(x + i * 27, 512 + (3 - Math.abs(i)) * 5, 24, 23, i % 2 ? "#ffe07a" : "#fff6e6", 8); },
  // --- ojol
  ojolBx: (p, x) => { const g = p.g; g.fillStyle = "#1d1f2a"; g.fillRect(x - 130, 470, 260, 92); g.fillStyle = "#ffffff"; g.fillRect(x - 130, 562, 260, 16); p.stroke([[x, 460], [x, 800]], 8); txt(p, "OJOL", x, 678, 58, "#fff6e6", 0, 12); },
  // --- benda di tangan
  spatula: (p, x, y, s) => withT(p, x, y, s * 26, 1, 1, () => { p.stroke([[x, y + 40], [x, y - 130]], 22); p.stroke([[x, y + 38], [x, y - 130]], 10, "#c9d3e6"); p.poly(rrect(x - 36, y - 214, x + 36, y - 124, 10), "#c9d3e6", 10); for (const i of [-14, 0, 14]) p.stroke([[x + i, y - 194], [x + i, y - 146]], 7); }),
  piring: (p, x, y, s) => plate2D(p, x + s * 40, y - 34, 1.15, 1),
  piringK: (p, x, y, s) => plate2D(p, x + s * 40, y - 34, 1.15, 0),
  sendokNasi: (p, x, y, s) => { withT(p, x, y, s * 34, 1, 1, () => { p.stroke([[x, y + 30], [x, y - 96]], 20); p.stroke([[x, y + 30], [x, y - 96]], 9, "#e9b36a"); p.ell(x, y - 122, 34, 40, "#e9b36a", 10); p.ell(x, y - 130, 26, 24, "#ffffff", 0); }); },
  centong: (p, x, y, s) => withT(p, x, y, s * 22, 1, 1, () => { p.stroke([[x, y + 30], [x, y - 120]], 20); p.stroke([[x, y + 30], [x, y - 120]], 9, "#c9d3e6"); p.poly([...ellPts(x, y - 126, 44, 40, 0, 180)], "#aeb9cc", 10); }),
  rendok: (p, x, y, s) => withT(p, x, y, s * 62, 1, 1, () => { p.stroke([[x, y + 30], [x, y - 84]], 18); p.stroke([[x, y + 30], [x, y - 84]], 8, "#c9d3e6"); p.ell(x, y - 104, 28, 36, "#c9d3e6", 9); p.poly(blobPts(x, y - 112, { a: 34, b: 28, nTop: 2.5, nBot: 2.5, egg: 0, asym: 0, rot: 0, noise: 0.05, seed: 4 }), "#8a4a26", 9); }),
  uang: (p, x, y, s) => { withT(p, x + s * 18, y - 40, s * 14, 1, 1, () => { for (const d of [-14, 0]) { p.poly(rrect(x - 66, y - 92 + d, x + 66, y - 26 + d, 8), d ? "#5fb8a8" : "#7fd6c0", 8); } p.ell(x, y - 59, 21, 21, "#d8f7ea", 6); }); },
  kalk: (p, x, y, s, o = {}) => withT(p, x + s * 8, y - 50, s * 8, 1, 1, () => { const u = x + s * 8, v = y - 50; p.poly(rrect(u - 50, v - 70, u + 50, v + 62, 10), "#3b3f5e", 10); p.poly(rrect(u - 38, v - 56, u + 38, v - 20, 4), "#cfe8c0", 6); txt(p, o.kn || "3000", u, v - 37, 30, "#241726", 0, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.ell(u - 25 + i * 25, v + 2 + j * 21, 8, 7, i === 2 && j === 2 ? "#e2473f" : "#fff6e6", 0); }),
  permen: (p, x, y, s) => withT(p, x + s * 10, y - 58, -16, 1, 1, () => candy2D(p, x + s * 10, y - 58, 1)),
};
const candy2D = (p, x, y, k) => { for (const s of [-1, 1]) p.poly([[x + s * 34 * k, y], [x + s * 78 * k, y - 32 * k], [x + s * 70 * k, y], [x + s * 78 * k, y + 32 * k]], "#ff8fb0", 9 * k); p.ell(x, y, 44 * k, 36 * k, "#ff5a86", 10 * k); p.clip(ellPts(x, y, 44 * k, 36 * k), () => { for (let i = -2; i < 3; i++) p.stroke([[x + i * 26 * k - 18 * k, y + 44 * k], [x + i * 26 * k + 18 * k, y - 44 * k]], 9 * k, "#fff6e6"); }); p.ell(x, y, 44 * k, 36 * k, null, 10 * k); };
const plate2D = (p, x, y, k, full) => { p.ell(x, y, 118 * k, 30 * k, "#ffffff", 11); p.ell(x, y - 3, 92 * k, 19 * k, "#eef2fb", 5); for (let i = 0; i < 7; i++) p.ell(x - 96 * k + i * 32 * k, y + 14 * k - Math.abs(i - 3) * 4, 7, 5, i % 2 ? "#e2473f" : "#ff8fb0", 0); if (full) { for (const [a, b, r] of [[-44, -20, 30], [40, -22, 31], [-4, -26, 32], [-22, -50, 28], [22, -52, 29], [0, -76, 26]]) p.poly(blobPts(x + a * k, y + b * k, { a: r * k, b: r * 0.8 * k, nTop: 2.6, nBot: 2.6, egg: 0, asym: 0, rot: a * 0.02, noise: 0.05, seed: 3 + r }), "#8a4a26", 9); for (const [a, b] of [[-30, -30], [14, -44], [34, -26], [-6, -72]]) p.stroke([[x + a * k, y + b * k], [x + a * k + 14, y + b * k - 6]], 5, "#c9793a"); } };
// ---------- kucing tetangga: belang sapi, tas pinggang iuran ----------
/** pose: sit | paw | book | stamp | hold ; lid 0..1 ; open mulut */
export const kuc = (p, o = {}) => {
  const { a = "sit", lid = 0.35, look = 0, open = 0, tl = 0, light = DEF_LIGHT, headTilt = 0 } = o, x = 500, [W_, K_] = [["#fffaf0", "#3a3348"], ["#f2a24a", "#c96f28"], ["#aab0c4", "#6d7490"], ["#4a4258", "#322b40"], ["#fff0d4", "#d98a4a"]][o.v || 0], sh = [0.8, 0.78, 0.9];
  if (o.tail !== 0) for (const [w, c] of [[60, INK], [38, K_]]) p.stroke(curve([600, 925], [800 + tl * 20, 940], [760 + tl * 50, 720], 14), w, c);
  const b = blobPts(x, 800, { a: 138, b: 172, nTop: 2, nBot: 3.2, egg: 0.24, asym: 0, rot: 0, noise: 0.004, seed: 3 }); p.shadedFill(b, W_, mul(W_, sh), light, 165); p.clip(b, () => { p.ell(610, 720, 90, 100, K_, 0); p.ell(385, 900, 76, 66, K_, 0); }); p.inkRing(b, 14, thickAngle(light));
  for (const s of [-1, 1]) { p.ell(x + s * 74, 950, 56, 28, W_, 11); for (const d of [-14, 14]) p.stroke([[x + s * 74 + d, 944], [x + s * 74 + d, 964]], 6); }
  p.stroke(curve([372, 790], [500, 838], [628, 790], 12), 34); p.stroke(curve([374, 790], [500, 838], [626, 790], 12), 18, "#b5333c"); p.poly(rrect(428, 792, 572, 884, 18), RED, 11); p.stroke([[440, 824], [560, 824]], 7); txt(p, "RT", 500, 856, 46, "#fff6e6", 0, 9);
  const arm = (A, B, H, c = W_) => { p.stroke(curve(A, B, H, 12), 62); p.stroke(curve(A, B, H, 12), 40, c); p.ell(H[0], H[1], 34, 32, W_, 10); for (const d of [-10, 10]) p.stroke([[H[0] + d, H[1] + 10], [H[0] + d, H[1] + 28]], 5); };
  if (a === "sit") { arm([404, 720], [380, 840], [430, 930]); arm([596, 720], [620, 840], [570, 930], K_); }
  if (a === "paw") { const w = o.pw ?? 1, L_ = (u, v) => [u[0] + (v[0] - u[0]) * w, u[1] + (v[1] - u[1]) * w], B2 = L_([620, 840], [730, 800]), H2 = L_([570, 930], [812, 664 + (o.pv || 0)]), g2 = Math.max(0, Math.min(1, (w - 0.35) / 0.4)); arm([404, 720], [380, 840], [430, 930]); p.stroke(curve([596, 720], B2, [H2[0] - 12 * w, H2[1] + 26 * w], 12), 62); p.stroke(curve([596, 720], B2, [H2[0] - 12 * w, H2[1] + 26 * w], 12), 40, K_); const rr_ = 34 + 18 * g2; p.ell(H2[0], H2[1], rr_, rr_ * 0.86, W_, 11); if (g2 > 0.02) { p.g.globalAlpha = g2; p.ell(H2[0], H2[1] + 10, 20, 15, "#f59ab0", 0); for (const [u, v] of [[-26, -12], [-9, -24], [11, -24], [28, -12]]) p.ell(H2[0] + u, H2[1] + v, 9, 9, "#f59ab0", 0); p.g.globalAlpha = 1; } }
  const head = () => withT(p, x, 660, headTilt, 1, 1, () => {
    for (const s of [-1, 1]) { const e_ = (o.er || 0) * (s > 0 ? 1 : 0.25); p.poly([[x + s * 138, 520], [x + s * 142 + 26 * e_, 352 + 12 * e_], [x + s * 26, 436]], s > 0 ? K_ : W_, 14); p.poly([[x + s * 116, 480], [x + s * 122, 392], [x + s * 62, 440]], "#f59ab0", 0); }
    const h = blobPts(x, 552, { a: 160, b: 128, nTop: 2.2, nBot: 2.3, egg: 0.1, asym: 0, rot: 0, noise: 0.003, seed: 2 }); p.shadedFill(h, W_, mul(W_, sh), light, 150); p.clip(h, () => { p.ell(612, 490, 112, 104, K_, 0); p.ell(360, 640, 40, 34, K_, 0); }); p.inkRing(h, 14, thickAngle(light));
    for (const s of [-1, 1]) { const ex = x + s * 64, e = ellPts(ex, 540, 46, 48); p.poly(e, "#ffe03a", 0); p.clip(e, () => { if (o.sp) { p.ell(ex, 540, 60, 60, ["#ffe03a", "#ff8fd0", "#7fe8ff"][o.sp % 3], 0); const sp = []; for (let q = 0; q < 70; q++) { const an = q * 0.27 * s + (o.sph || 0), rr = 2 + q * 0.66; sp.push([ex + rr * Math.cos(an), 540 + rr * Math.sin(an)]); } p.stroke(sp, 9); } else if (o.coin) { p.ell(ex, 540, 60, 60, "#ffcf4a", 0); p.arc(ex, 540, 30, 32, 0, 360, 6, "#e09a2a"); txt(p, "Rp", ex, 543, 36, "#a8641f", 0, 0); } else { p.ell(ex + look * 16, 544, 12, 36, INK, 0); p.ell(ex - 14, 522, 9, 9, "#fff", 0); } if (lid > 0) { p.g.fillStyle = s > 0 ? "#5a5070" : "#e9dcc8"; p.g.fillRect(ex - 60, 480, 120, 12 + 96 * lid); } }); p.poly(e, null, 11); if (lid > 0) { const y = 492 + 96 * lid, w = 46 * Math.sqrt(Math.max(0, 1 - ((y - 540) / 48) ** 2)); p.stroke([[ex - w, y], [ex + w, y]], 11); } }
    p.poly([[486, 592], [514, 592], [500, 610]], "#f0809a", 7); if (open) { p.poly([...ellPts(500, 640, 26, 10 + 26 * open)], "#5a1e28", 9); p.ell(500, 648 + 16 * open, 14, 9, "#f0809a", 0); } else { p.stroke(curve([500, 612], [492, 632], [468, 628], 6), 8); p.stroke(curve([500, 612], [508, 632], [532, 628], 6), 8); }
    for (const s of [-1, 1]) for (const d of [-10, 12]) p.stroke([[x + s * 112, 606 + d * 0.5], [x + s * 206, 596 + d * 1.6]], 6, s > 0 ? "#efe6d8" : INK);
  });
  head();
  if (a === "book" || a === "stamp") { const bk = o.bk ?? 1, bs = Math.max(0.001, bk); if (bk > 0.02) withT(p, 500, 760 + 70 * (1 - Math.min(1, bk)), -5 + (o.br || 0), bs, bs, () => { p.poly(rrect(352, 664, 648, 862, 12), "#fff6e6", 11); p.poly(rrect(342, 654, 638, 852, 12), "#3f7fd0", 12); p.poly(rrect(366, 676, 614, 830, 8), "#fff6e6", 7); txt(p, "IURAN", 490, 720, 66, RED, 0, 0); txt(p, "RT " + (o.n || "07"), 490, 786, 60, INK, 0, 0); }); for (const s of [-1, 1]) { const u = Math.min(1.1, bk), A0 = [500 + s * 96, 722], H0 = [500 + s * (70 + 84 * u), 930 - 150 * u]; if (bk < 0.98) arm(A0, [500 + s * 124, 840 - 30 * u], H0, s > 0 ? K_ : W_); else p.ell(H0[0], H0[1], 36, 34, W_, 10); } }
};
// ---------- Raja Firaun mini ----------
const bandsOn = (p, poly, y0, y1, st, x0, x1, tilt = 14, seed = 1) => p.clip(poly, () => { for (let y = y0, i = 0; y < y1; y += st, i++) { const t = (i % 2 ? 1 : -1) * tilt * (0.6 + rnd(seed, i) * 0.8); p.stroke(curve([x0, y - t], [(x0 + x1) / 2, y + 12], [x1, y + t], 8), 6, BANDD); } });
const FP = { cross: [[52, 92, -70, 60], [52, 92, -70, 60]], stop: [[52, 92, -70, 60], [96, -10, 118, -130]], sulk: [[50, 92, -88, 84], [50, 100, -80, 104]], up: [[90, -20, 110, -140], [90, -20, 110, -140]], down: [[34, 80, 26, 150], [34, 80, 26, 150]], hug: [[70, 40, 150, 10], [70, 40, 150, 10]] };
export const fir = (p, o = {}) => {
  const { a = "cross", expr = "stern", facing = 0, look = 0, wet = 0, light = DEF_LIGHT, headTilt = 0, lean = 0, blink = 0 } = o, x = 500, th = thickAngle(light), C = wet ? "#d9cf9f" : BAND, CS = mul(C, [0.8, 0.72, 0.7]);
  if (o.legs !== 0) for (const s of [-1, 1]) { limb(p, [x + s * 40, 760], null, [x + s * 44, 936], 58, C, 11); for (const y of [810, 850, 890]) p.stroke([[x + s * 44 - 26, y - 5], [x + s * 44 + 26, y + 5]], 6, BANDD); p.poly([...ellPts(x + s * 52, 958, 42, 24, 180, 360), [x + s * 52 + 42, 975], [x + s * 52 - 42, 975]], C, 10); }
  withT(p, x, 780, lean, 1, 1, () => {
    if (wet) for (const [u, v, l] of [[-104, 700, 170], [100, 660, 220], [66, 780, 150], [-60, 800, 140]]) { const r = flow(x + u, v, (u > 0 ? 40 : -34), l, 9, 16, u + (o.ph || 0)), dq = ((o.dr || 0) + Math.abs(u) * 0.013) % 1, dy_ = 190 * Math.max(0, dq - 0.3) ** 2 * 2, ds = Math.min(1, dq / 0.3); ribbon(p, r, 26, 22, C, 8); const e = r[r.length - 1]; if (e[1] + 40 + dy_ < 968) p.poly([[e[0], e[1] + 14 + dy_], ...ellPts(e[0], e[1] + 14 + 26 * ds + dy_, 9 * ds, 12 * ds, -20, 200)], "#d98a3a", 5); }
    else ribbon(p, flow(x + 92, 740, 120, 70, 9, 18, 1.2 + (o.ph || 0)), 26, 20, C, 8);
    const hc = 392, back = [[x - 96, hc - 130], [x + 96, hc - 130], ...curve([x + 150, hc - 60], [x + 168, hc + 60], [x + 190, hc + 150], 10), [x + 120, hc + 176], [x - 120, hc + 176], ...curve([x - 190, hc + 150], [x - 168, hc + 60], [x - 150, hc - 60], 10)];
    withT(p, x, 520, headTilt, 1, 1, () => { p.clip(back, () => { p.g.fillStyle = GOLD_; p.g.fillRect(250, 200, 500, 420); for (let i = 0; i < 11; i++) p.stroke([[250, 262 + i * 34], [750, 262 + i * 34]], 15, BLU); }); p.poly(back, null, 13); });
    const tp = blobPts(x, 645, { a: 106, b: 158, nTop: 2.3, nBot: 2.8, egg: 0.1, asym: 0, rot: 0, noise: 0.004, seed: 3 }); p.gradFill(tp, C, CS, light); bandsOn(p, tp, 560, 830, 36, 380, 620); if (wet) p.clip(tp, () => { for (const [u, v, r] of [[-40, 700, 44], [50, 640, 34], [10, 770, 50]]) p.ell(x + u, v, r, r * 0.8, "rgba(190,110,40,.45)", 0); }); p.inkRing(tp, 13, th);
    for (let i = -4; i <= 4; i++) p.poly(rrect(x + i * 24 - 12, 530 + (4 - Math.abs(i)) * 7, x + i * 24 + 12, 566 + (4 - Math.abs(i)) * 7, 6), i % 2 ? BLU : GOLD_, 6);
    const arms = () => FP[a].forEach((v0, i) => { const v = v0.map((c, n) => c + (FP[o.a2 || a][i][n] - c) * (o.ak || 0)), sk = (a === "stop" ? 1 - (o.ak || 0) : 0) + (o.a2 === "stop" ? (o.ak || 0) : 0); const s = i ? 1 : -1, S0 = [x + s * 88, 590], Kk = [x + s * (88 + v[0]), 590 + v[1]], H = [x + s * (88 + v[2]), 590 + v[3]]; limb(p, S0, Kk, H, 40, C, 10); p.ell(H[0], H[1], 25, 24, C, 9); if (sk > 0.4 && i) { const f_ = Math.min(1, (sk - 0.4) / 0.5); p.ell(H[0], H[1] - 6, 25 + 11 * f_, 24 + 10 * f_, C, 10); for (const d of [-24, -8, 8, 24]) { p.stroke([[H[0] + d, H[1] - 26], [H[0] + d * 1.25, H[1] - 26 - 36 * f_]], 22); } for (const d of [-24, -8, 8, 24]) p.stroke([[H[0] + d, H[1] - 24], [H[0] + d * 1.25, H[1] - 24 - 38 * f_]], 11, C); } });
    withT(p, x, 520, headTilt, 1, 1, () => { const H = headBlob(3, 108, facing), hp = blobPts(x, hc, H); p.shadedFill(hp, C, CS, light, 110); bandsOn(p, hp, hc - 80, hc + 120, 40, x - 120, x + 120, 12, 4); const sl = blobPts(x + facing * 10, hc + 8, { a: 88, b: 40, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.03, seed: 5 }); p.poly(sl, "#a9764f", 7); p.inkRing(hp, 12, th);
      faceFront(p, x, hc + 22, 190, expr, facing, look, blink, false, "#a9764f");
      const nf = [[x - 122, hc - 20], ...curve([x - 126, hc - 90], [x - 70, hc - 146], [x, hc - 146], 10), ...curve([x, hc - 146], [x + 70, hc - 146], [x + 126, hc - 90], 10), [x + 122, hc - 20], ...curve([x + 100, hc - 46], [x, hc - 66], [x - 100, hc - 46], 12)]; p.clip(nf, () => { p.g.fillStyle = GOLD_; p.g.fillRect(360, 220, 280, 200); for (let i = -4; i <= 4; i++) p.stroke([[x + i * 34, hc - 160], [x + i * 44, hc]], 15, BLU); }); p.poly(nf, null, 12); p.stroke(curve([x - 108, hc - 38], [x, hc - 62], [x + 108, hc - 38], 12), 24); p.stroke(curve([x - 106, hc - 38], [x, hc - 62], [x + 106, hc - 38], 12), 12, GOLD_);
      for (const s of [-1, 1]) { const lp = [[x + s * 112, hc + 20], [x + s * 160, hc + 40], [x + s * 168, hc + 210], [x + s * 104, hc + 214]]; p.clip(lp, () => { p.g.fillStyle = GOLD_; p.g.fillRect(300, hc, 400, 230); for (let i = 0; i < 7; i++) p.stroke([[300, hc + 34 + i * 34], [700, hc + 34 + i * 34]], 15, BLU); }); p.poly(lp, null, 11); }
      p.poly([...curve([x - 13, hc - 70], [x - 34, hc - 130], [x, hc - 158], 8), ...curve([x, hc - 158], [x + 34, hc - 130], [x + 13, hc - 70], 8)], "#ffd95e", 9); p.dot(x - 8, hc - 130, 5); p.dot(x + 8, hc - 130, 5); p.stroke([[x, hc - 112], [x, hc - 84]], 6, RED);
      const bd = [[x - 17, hc + 112], [x + 17, hc + 112], [x + 23, hc + 188], ...curve([x + 23, hc + 188], [x, hc + 206], [x - 23, hc + 188], 6)]; p.poly(bd, BLU, 10); for (const y of [134, 158, 182]) p.stroke([[x - 19, hc + y], [x + 19, hc + y]], 7, GOLD_); });
    arms();
  });
  if (o.sling) { const q = [[x - 230, 640], ...curve([x - 150, 720], [x, 760], [x + 150, 710], 10), [x + 240, 600], [x + 236, 780], ...curve([x + 170, 940], [x, 990], [x - 170, 940], 14), [x - 240, 800]]; p.clip(q, () => { const g = p.g; g.fillStyle = "#7a3f2a"; g.fillRect(240, 560, 520, 440); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { const u = 256 + i * 62 + (j % 2) * 31, v = 600 + j * 54; p.poly([[u, v - 24], [u + 24, v], [u, v + 24], [u - 24, v]], "#e9b36a", 0); p.ell(u, v, 9, 9, "#4a2418", 0); } }); p.poly(q, null, 13); }
};
// ---------- grafis ----------
export const fxSalah = (p) => { withT(p, 500, 500, -10, 1, 1, () => { p.poly(rrect(70, 340, 930, 660, 40), "#fff6e6", 22); p.poly(rrect(98, 368, 902, 632, 26), null, 14); p.stroke([[98, 368], [902, 368], [902, 632], [98, 632], [98, 368]], 14, RED); txt(p, "SALAH!", 500, 512, 236, RED, 0, 0); }); };
export const fxX = (p) => { for (const [w, c] of [[190, INK], [140, RED]]) { p.stroke([[210, 210], [790, 790]], w, c); p.stroke([[790, 210], [210, 790]], w, c); } p.stroke([[190, 170], [380, 360]], 18, "#ff9a92"); };
export const fxWifi = (p) => { const y = 720; for (const [r, w] of [[430, 0], [300, 0], [170, 0]]) { p.arc(500, y, r, r, 222, 318, 96); p.arc(500, y, r, r, 223, 317, 58, "#7f88a8"); } p.ell(500, y, 58, 58, "#7f88a8", 19); };
export const bub = (p, o = {}) => { const f = o.f || 1; const b = blobPts(500, 460, { a: 400, b: 230, nTop: 3, nBot: 3, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }); const t = [[500 + f * 60, 650], [500 + f * 250, 860], [500 + f * 220, 610]]; p.poly(t, "#fffdf6", 22); p.poly(b, "#fffdf6", 22); p.poly([[500 + f * 72, 640], [500 + f * 212, 780], [500 + f * 206, 610]], "#fffdf6", 0); txt(p, o.t, 500, 470, o.z || 200, o.c || INK, 0, 0); };
export const fxLunas = (p) => withT(p, 500, 500, -14, 1, 1, () => { p.stroke([[110, 350], [890, 350], [890, 650], [110, 650], [110, 350]], 34, "#1f9d58"); txt(p, "LUNAS", 500, 512, 250, "#1f9d58", 0, 0); });
export const fxTin = (p) => { txt(p, "TIN!", 420, 380, 250, "#ffe03a", -14, 56); txt(p, "TIN!", 600, 660, 300, "#ffffff", 8, 60); };
export const fxShout = (p) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2; p.poly([[500 + 330 * Math.cos(a - 0.06), 500 + 330 * Math.sin(a - 0.06)], [500 + 490 * Math.cos(a), 500 + 490 * Math.sin(a)], [500 + 330 * Math.cos(a + 0.06), 500 + 330 * Math.sin(a + 0.06)]], "#fff6e6", 10); } };
export const fxSpin = (p) => { for (const [r, a0, a1, w] of [[440, 200, 300, 20], [380, 215, 290, 13], [440, 20, 110, 20], [380, 30, 95, 13]]) p.arc(500, 500, r, r, a0, a1, w, "#ffffff"); };
export const candyBig = (p) => { withT(p, 500, 500, -18, 1, 1, () => candy2D(p, 500, 500, 5)); };
export const kosong = () => {};
export const palm = (p, o = {}) => { const c = o.c || "#ffffff", sl = o.sl || "#ffcf3f"; limb(p, [500, 1060], null, [500, 800], 250, sl, 20); p.poly(rrect(350, 760, 650, 850, 26), o.cuff || "#fff6e6", 18); for (const [a, b, r] of [[-190, 470, -16], [-68, 400, -5], [60, 396, 5], [180, 452, 15]]) withT(p, 500 + a * 0.8, 640, r, 1, 1, () => p.poly(rrect(500 + a * 0.8 - 54, b, 500 + a * 0.8 + 54, 720, 54), c, 18)); p.poly(blobPts(500, 690, { a: 205, b: 130, nTop: 2.6, nBot: 2.6, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }), c, 18); p.poly([[330, 610], [670, 610], [680, 700], [320, 700]], c, 0); withT(p, 690, 690, 48, 1, 1, () => p.poly(rrect(636, 520, 744, 740, 54), c, 18)); p.ell(640, 700, 70, 80, c, 0); p.stroke(curve([370, 700], [480, 740], [590, 690], 8), 9, "rgba(80,50,60,.45)"); };
export const fxSun = (p, o = {}) => { const g = p.g; g.fillStyle = o.c || "#fff"; for (let i = 0; i < 18; i += 1) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.moveTo(500, 500); g.lineTo(500 + 900 * Math.cos(a), 500 + 900 * Math.sin(a)); g.lineTo(500 + 900 * Math.cos(a + 0.175), 500 + 900 * Math.sin(a + 0.175)); g.fill(); } };

// ---------- KAMEO (selalu di latar) ----------
/** joget bokong: bapak-bapak senam, tampak belakang */
export const joget = (p, o = {}) => { const { c = "#ff4fa0", c2 = "#ffe03a", sway = 1, cloth = "#4fc3d0" } = o, dx = 34 * sway; man(p, { cloth, pant: c, skin: "#d99a6c", hat: "bald", back: true, L: "up", R: "up", lean: -5 * sway, cr: 22, ...o.m }); const P0 = [[-78, 0], [78, 0]]; for (const [a, b] of P0) { const e = ellPts(500 + a * 0.86 + dx, 778 + (a > 0 ? -12 : 10) * sway, 92, 88, 0, 360, 0, 60); p.gradFill(e, c, mul(c, [0.72, 0.62, 0.8]), DEF_LIGHT); p.clip(e, () => { for (let i = 0; i < 5; i++) p.ell(500 + a + dx + (i % 3 - 1) * 48, 728 + i * 26, 14, 14, c2, 0); }); p.poly(e, null, 13); p.ell(470 + a + dx, 738, 20, 11, "rgba(255,255,255,.55)", 0, 0, 360, -24); } p.stroke([[500 + dx, 712], [500 + dx, 842]], 11); for (const s of [-1, 1]) for (const r of [0, 34]) p.arc(500 + dx, 778, 200 + r, 120 + r, s > 0 ? -28 : 152, s > 0 ? 28 : 208, 13, "#ffffff"); };
/** pocong main lompat tali */
export const pocong = (p) => { const b = [[430, 330], ...curve([400, 420], [350, 620], [400, 890], 10), [600, 890], ...curve([600, 890], [650, 620], [600, 420], 10), [570, 330]]; p.stroke(curve([330, 600], [500, -260], [670, 600], 24), 24); p.stroke(curve([330, 600], [500, -260], [670, 600], 24), 11, "#ff5a86"); p.gradFill(b, "#ffffff", "#c9cbe6", DEF_LIGHT); p.poly(b, null, 14); p.poly([[455, 330], [420, 240], [580, 240], [545, 330]], "#ffffff", 13); for (const [y, w] of [[332, 66], [560, 122], [760, 118]]) { p.stroke([[500 - w, y], [500 + w, y]], 24); p.stroke([[500 - w, y], [500 + w, y]], 10, "#d9cba4"); } p.ell(500, 448, 72, 64, "#7d7490", 10); for (const s of [-1, 1]) { p.ell(500 + s * 28, 440, 19, 22, "#fff", 6); p.ell(500 + s * 28, 446, 8, 10, INK, 0); } p.stroke(curve([474, 482], [500, 500], [526, 482], 8), 8); for (const s of [-1, 1]) p.stroke([[500 + s * 60, 935], [500 + s * 130, 960]], 13, "#ffffff"); };
/** T-rex antre bawa nampan */
export const trex = (p, o = {}) => { const G_ = "#58b85a", D_ = "#3a8a4a"; { const q_ = o.tl || 0; p.poly([[640, 660], ...curve([700, 760], [860, 820 + 20 * q_], [980, 640 + 70 * q_], 12), ...curve([980, 640 + 70 * q_], [900, 930 + 20 * q_], [620, 880], 12)], G_, 14); } for (const x of [440, 580]) { limb(p, [x, 800], [x - 40, 870], [x, 940], 78, G_, 13); p.poly([...ellPts(x - 24, 958, 74, 34, 180, 360), [x + 50, 975], [x - 98, 975]], G_, 13); } const b = blobPts(520, 700, { a: 170, b: 210, nTop: 2, nBot: 2.4, egg: 0.2, asym: 0, rot: 0.1, noise: 0.004, seed: 2 }); p.gradFill(b, G_, D_, DEF_LIGHT); p.clip(b, () => p.ell(440, 740, 100, 170, "#f2e6a8", 0)); p.poly(b, null, 14); withT(p, 570, 520, o.hd || 0, 1, 1, () => { const h = [[640, 470], ...curve([660, 300], [600, 180], [420, 200], 12), ...curve([300, 210], [170, 230], [170, 320], 10), [180, 372], [400, 384], [190, 410], ...curve([210, 470], [340, 520], [480, 500], 10), [520, 560]]; p.gradFill(h, G_, D_, DEF_LIGHT); p.poly(h, null, 14); for (let i = 0; i < 6; i++) p.poly([[200 + i * 32, 372 + i * 2], [230 + i * 32, 374 + i * 2], [214 + i * 32, 400 + i * 2]], "#fff", 6); p.ell(430, 268, 38, 40, "#fff", 10); p.ell(418, 272, 14, 18, INK, 0); p.stroke([[386, 214], [468, 232]], 13); if (o.blink) { p.ell(430, 268, 38, 40, G_, 10); p.stroke([[396, 272], [464, 272]], 9); } }); for (const y of [0, 40]) { limb(p, [420, 640 + y], [340, 690 + y], [300, 640 + y], 34, G_, 10); } p.poly(rrect(130, 612, 340, 640, 10), "#e2473f", 11); p.poly([...ellPts(230, 612, 60, 46, 180, 360)], "#fff", 9); };
/** paus terbang + penumpang */
export const paus = (p) => { const B_ = "#4a8fe0"; p.poly([[800, 520], ...curve([850, 480], [880, 360], [980, 330], 8), ...curve([980, 330], [960, 440], [930, 480], 6), ...curve([930, 480], [990, 520], [990, 600], 6), ...curve([990, 600], [900, 600], [800, 620], 6)], B_, 14); const b = blobPts(460, 560, { a: 390, b: 230, nTop: 2.1, nBot: 2.4, egg: 0, asym: 0.05, rot: 0, noise: 0.004, seed: 4 }); p.gradFill(b, B_, "#2f5fb4", DEF_LIGHT); p.clip(b, () => { p.ell(400, 800, 430, 200, "#eaf4ff", 0); for (let i = 0; i < 9; i++) p.stroke([[80 + i * 90, 640], [110 + i * 80, 820]], 7, "#b9cdea"); }); p.poly(b, null, 14); p.ell(230, 520, 34, 38, "#fff", 10); p.ell(222, 526, 14, 18, INK, 0); p.stroke(curve([96, 620], [200, 670], [310, 610], 10), 12); p.poly([[470, 700], [600, 860], [620, 700]], "#3a78c8", 13); for (const [x, c] of [[380, "#ffcf4a"], [500, "#ef8fae"], [620, "#7cc47f"]]) { p.ell(x, 290, 46, 48, "#ecbd92", 11); p.poly([...ellPts(x, 278, 52, 46, 180, 360)], c, 10); p.dot(x - 14, 296, 6); p.dot(x + 14, 296, 6); } for (const s of [-1, 1]) p.stroke(curve([300, 330], [300 + s * 20, 200], [300 + s * 90, 180], 10), 18, "#9fdcff"); };
/** UFO menculik kambing */
export const ufo = (p, o = {}) => { const g = p.g; g.fillStyle = "rgba(190,255,120,.55)"; g.beginPath(); g.moveTo(380, 330); g.lineTo(620, 330); g.lineTo(820, 990); g.lineTo(180, 990); g.fill(); withT(p, 500, 700, 24, 0.36, 0.36, () => goat(p, { bill: false }), 0, 0); p.poly([...ellPts(500, 230, 150, 150, 180, 360)], "#bfeaff", 14); p.ell(500, 176, 46, 52, "#8fe07a", 9); for (const s of [-1, 1]) p.ell(500 + s * 18, 172, 13, 19, INK, 0, 0, 360, s * 14); p.ell(500, 280, 330, 88, "#c79af0", 15); p.ell(500, 256, 290, 52, "#e2c4ff", 0); for (let i = 0; i < 5; i++) p.ell(290 + i * 105, 310 - Math.abs(i - 2) * 14, 24, 20, ["#ffe03a", "#ff5a86", "#4fe07a"][i % 3], 9); };
/** bebek karet raksasa */
export const bebek = (p) => { const Y_ = "#ffd43a", S_ = "#e8a020"; const b = [[150, 700], ...curve([150, 700], [160, 960], [500, 965], 14), ...curve([500, 965], [860, 960], [880, 640], 14), ...curve([880, 640], [780, 720], [620, 660], 10), ...curve([400, 640], [200, 620], [150, 700], 10)]; p.gradFill(b, Y_, S_, DEF_LIGHT); p.poly(b, null, 15); const h = ellPts(360, 440, 210, 205); p.shadedFill(h, Y_, S_, DEF_LIGHT, 200); p.poly(h, null, 15); p.poly([...curve([190, 470], [60, 440], [40, 500], 8), ...curve([40, 500], [100, 580], [210, 540], 8)], "#ff7a2a", 13); p.ell(300, 400, 34, 42, "#fff", 10); p.ell(290, 408, 15, 20, INK, 0); p.stroke(curve([520, 780], [660, 880], [780, 760], 10), 13); };
/** pilot jet turun pakai parasut sambil ngopi */
export const pilot = (p) => { const c = [[180, 330], ...curve([180, 330], [200, 60], [500, 50], 14), ...curve([500, 50], [800, 60], [820, 330], 14), ...[...Array(9)].map((_, i) => [820 - (i + 1) * 71, i % 2 ? 330 : 290])]; p.clip(c, () => { for (let i = 0; i < 8; i++) { p.g.fillStyle = i % 2 ? "#ffffff" : "#ff5a86"; p.g.fillRect(180 + i * 80, 40, 80, 320); } }); p.poly(c, null, 14); for (const x of [190, 400, 600, 810]) p.stroke([[x, 325], [500 + (x - 500) * 0.12, 600]], 7); withT(p, 500, 975, 0, 0.5, 0.5, () => man(p, { cloth: "#5a7a4a", pant: "#4a5a3a", hat: "cap", cap: "#5a7a4a", L: "up", R: "hold", specs: 1, expr: "smile_closed" })); p.poly(rrect(520, 800, 552, 836, 6), "#fff", 8); };
export const fxDoodle = (p, o = {}) => { const C_ = ["#ff5a86", "#ffe03a", "#4fe07a", "#4fc3ff", "#c79af0"]; for (let i = 0; i < 9; i++) { const x = 90 + rnd(o.s || 1, i) * 820, y = 60 + rnd(o.s || 1, i + 20) * 860, c = C_[i % 5], r = 26 + rnd(o.s || 1, i + 40) * 26; if (i % 3 === 0) { const sp = []; for (let q = 0; q < 46; q++) sp.push([x + q * r / 46 * Math.cos(q * 0.32), y + q * r / 46 * Math.sin(q * 0.32)]); p.stroke(sp, 20); p.stroke(sp, 10, c); } else if (i % 3 === 1) { p.poly([...ellPts(x, y, r * 1.5, r, 200, 340), ...ellPts(x, y, r * 1.5, r, 20, 160)], "#ffffff", 9); p.ell(x, y, r * 0.5, r * 0.5, c, 0); p.ell(x, y, r * 0.24, r * 0.24, INK, 0); } else { const st = []; for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - 1.57, k = q % 2 ? 0.45 : 1; st.push([x + r * k * Math.cos(a), y + r * k * Math.sin(a)]); } p.poly(st, c, 9); } } };
export const palmE = (p, o) => { palm(p, o); for (const [x, y] of [[348, 512], [446, 440], [548, 438], [644, 498]]) { p.ell(x, y, 30, 20, "#fff", 9); p.ell(x, y, 11, 13, INK, 0); } p.poly([...ellPts(480, 700, 86, 50, 190, 350), ...ellPts(480, 700, 86, 50, 10, 170)], "#fff", 12); p.ell(480, 700, 34, 34, "#8a4fd0", 0); p.ell(480, 700, 16, 16, INK, 0); };
export const ring = (p) => { for (const [w, c] of [[74, INK], [48, "#7fe8ff"], [18, "#ffffff"]]) p.arc(500, 500, 440, 130, 0, 360, w, c); };
export const ringF = (p) => { for (const [w, c] of [[74, INK], [48, "#7fe8ff"], [18, "#ffffff"]]) p.arc(500, 500, 440, 130, 8, 172, w, c); };
export const fxSmokeR = (p) => { const C = ["#ff5a86", "#ff9a3a", "#ffe03a", "#4fe07a", "#4fc3ff", "#b07af0"]; for (let i = 0; i < 6; i++) p.ell(500 + 60 * Math.sin(i * 1.3), 930 - i * 130, 54 + i * 15, 50 + i * 12, C[i], 13); };
// 05-bird.js: pemeran "Ukuran Burung": burung, balon, tangan close-up, pakaian
// ===== Pemeran "Ukuran Burung" (di atas toonbase + cast + kembung + kucing). Kanvas 1000x1000, telapak y=975 =====
const lerpP = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** BURUNG. c badan, b perut, cr jambul, wing: fold|hip|spread|hug|up|salut ; lid 0..1 ; brow -1..1 ; pup ukuran pupil
 *  harness (warna), kaca, rantai, katup, plester, getar, open (paruh), kerut (kempes), back, legs, facing -1..1 */
const WG = { fold: [[176, 520], [286, 640], [222, 846]], hip: [[186, 556], [418, 668], [214, 806]], rapat: [[176, 520], [262, 650], [210, 820]], spread: [[176, 520], [330, 380], [470, 470]], hug: [[180, 540], [270, 700], [60, 760]], up: [[176, 520], [330, 430], [330, 236]], salut: [[176, 520], [370, 470], [150, 372]] };
export const burung = (p, o = {}) => {
  const { c = "#2fa3c7", b = "#fff0cf", cr = "#ff6a5a", bk = "#ff9f2e", facing = 0, look = 0, looky = 0, lid = 0.42, brow = 0, pup = 1, wing = "fold", light = DEF_LIGHT, open = 0, back = false, kerut = 0, crk = 1 } = o, lid2 = o.lid2 ?? lid, x = 500, D = mul(c, [0.7, 0.66, 0.8]), th = thickAngle(light), f = facing * 44;
  // ekor
  for (const [a, l, cc] of [[58, 250, D], [40, 285, c], [22, 250, cr]]) withT(p, 620, 790, a, 1, 1, () => p.poly([...curve([600, 752], [600 + l * 0.7, 742], [600 + l, 790], 10), ...curve([600 + l, 790], [600 + l * 0.7, 836], [600, 828], 10)], cc, 14));
  if (o.legs !== 0) for (const s of [-1, 1]) { limb(p, [x + s * 84, 880], null, [x + s * 92, 944], 24, bk, 10); for (const d of [-32, 0, 32]) p.stroke([[x + s * 92, 940], [x + s * 92 + d, 964]], 30); for (const d of [-32, 0, 32]) p.stroke([[x + s * 92, 940], [x + s * 92 + d, 963]], 13, bk); }
  // jambul
  if (crk > 0) for (const [a, l, w] of [[-34, 170, 34], [30, 160, 32], [-4, 214, 38]]) withT(p, x, 330, a + (o.cra || 0) + (kerut ? a * 0.6 + 40 : 0), crk, crk, () => { const q = [...curve([x - w * 0.6, 330], [x - w * 1.5, 330 - l * 0.62], [x + 8, 330 - l], 10), ...curve([x + 8, 330 - l], [x + w * 1.5, 330 - l * 0.55], [x + w * 0.6, 330], 10)]; p.poly(q, cr, 13); });
  const tp = blobPts(x, 605, { a: 224, b: 322, nTop: 2.05, nBot: 2.5, egg: 0.15, asym: 0, rot: 0, noise: kerut ? 0.035 : 0.003, seed: 3 }), sh = mul(c, [0.72, 0.7, 0.84]);
  const fr0 = (k) => k === "hug" || k === "hip" || k === "salut", wk = o.wk || 0, front = (k) => fr0(k) || (wk > 0.001 && fr0(o.wing2)); const wingAt = (s, k) => { const [A, B, H] = (wk ? WG[k].map((v, i) => v.map((c_, j) => c_ + (WG[o.wing2][i][j] - c_) * wk)) : WG[k]).map(([u, v]) => [x + s * u, v]), nx = H[0] - A[0], ny = H[1] - A[1], L = Math.hypot(nx, ny) || 1; const wd = (k) => (k === "spread" || k === "up" ? 92 : k === "hip" || k === "salut" ? 37 : k === "rapat" ? 52 : 66), w = wd(k) + (wk ? (wd(o.wing2) - wd(k)) * wk : 0), mid = curve(A, B, H, 16), L_ = [], R_ = []; mid.forEach((q, i) => { const a = mid[Math.max(0, i - 1)], e = mid[Math.min(16 - 1, i + 1)] || q, dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (mid.length - 1), ww = w * (0.62 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12))) * (t > 0.86 ? Math.sqrt(Math.max(0.02, (1 - t) / 0.14)) : 1) * (t < 0.2 ? Math.sqrt(Math.max(0.03, t / 0.2)) : 1); L_.push([q[0] - dy / l * ww, q[1] + dx / l * ww]); R_.push([q[0] + dy / l * ww, q[1] - dx / l * ww]); }); const poly = [...L_, ...R_.reverse()]; p.shadedFill(poly, D, mul(D, [0.82, 0.8, 0.88]), light, 90); if (!front(k)) p.clip(poly, () => { for (const t of [0.5, 0.68, 0.84]) { const q = mid[Math.round(t * (mid.length - 1))]; p.stroke([[q[0] - 70, q[1] + 20], [q[0], q[1] + 44], [q[0] + 70, q[1] + 20]], 8, mul(D, [0.7, 0.7, 0.8])); } }); p.poly(poly, null, 14); };
  const wl = o.wingL || wing, wr = o.wingR || wing; if (!back) { if (!front(wl)) wingAt(-1, wl); if (!front(wr)) wingAt(1, wr); }
  p.shadedFill(tp, c, sh, light, 300);
  p.clip(tp, () => { if (!back) { p.ell(x + f * 0.5, 800, 172, 214, b, 0); for (const [u, v] of [[-70, 690], [10, 680], [84, 700], [-30, 750], [50, 756], [-84, 800], [96, 816]]) p.arc(x + f * 0.5 + u, v, 24, 15, 20, 160, 7, mul(b, [0.86, 0.78, 0.74])); } else for (const [u, v] of [[-80, 480], [40, 460], [100, 560], [-30, 580], [-110, 660], [30, 690], [110, 760], [-60, 780]]) p.arc(x + u, v, 32, 18, 20, 160, 8, D);
    if (kerut) for (const [a, m, e] of [[[330, 560], [420, 600], [480, 560]], [[620, 640], [560, 700], [640, 760]], [[360, 780], [440, 740], [500, 800]], [[600, 420], [660, 470], [640, 540]]]) p.stroke(curve(a, m, e, 10), 10, D); });
  if (o.harness) { const h = o.harness; for (const [w, k] of [[58, INK], [34, h]]) { for (const s of [-1, 1]) p.stroke(curve([x + s * 96, 700], [x + s * 168, 640], [x + s * 206, 560], 10), w, k); p.stroke(curve([x - 238, 690], [x, 742], [x + 238, 690], 16), w, k); } p.ell(x, 716, 34, 34, "#ffd24a", 12); p.ell(x, 716, 14, 14, null, 8); }
  p.inkRing(tp, 17, th);
  if (o.balon) { p.ell(x - 112, 404, 26, 62, "rgba(255,255,255,.72)", 0, 0, 360, 26); p.ell(x - 158, 508, 13, 20, "rgba(255,255,255,.72)", 0, 0, 360, 14); const q = curve([x + 150, 372], [x + 214, 600], [x + 168, 880], 26); for (let i = 0; i < 26; i += 2) p.stroke([q[i], q[Math.min(25, i + 1)]], 8, D); }
  if (o.rantai) { for (let i = 0; i <= 12; i++) { const q = curve([x - 178, 590], [x, 716], [x + 178, 590], 13)[Math.min(12, i)]; p.ell(q[0], q[1], 19, 17, "#ffd24a", 8); } p.ell(x, 690, 46, 46, "#ffd24a", 12); txt(p, o.rantai, x, 694, 54, "#a8641f", 0, 0); }
  if (o.plester) withT(p, x + 118, 610, 24, 1, 1, () => { for (const a of [0, 90]) withT(p, x + 118, 610, a, 1, 1, () => p.poly(rrect(x + 48, 586, x + 188, 634, 20), "#f3c9a0", 10)); p.ell(x + 118, 610, 16, 16, "#d9a47a", 0); });
  if (o.katup) { limb(p, [x + 214, 742], null, [x + 268, 758], 40, "#e2473f", 12); if (o.katup === 2) p.ell(x + 268, 758, 12, 19, "#5a1e28", 9); else p.poly(rrect(x + 256, 728, x + 288, 792, 8), "#ffd24a", 11); }
  if (!back) {
    const ey = 452, er = 66;
    if (o.kaca) { for (const s of [-1, 1]) { const q = rrect(x + f + s * 74 - 66, ey - 44, x + f + s * 74 + 66, ey + 46, 26); p.poly(q, "#241726", 14); p.stroke([[x + f + s * 74 - 34, ey + 14], [x + f + s * 74 - 6, ey - 24]], 13, "rgba(255,255,255,.55)"); } p.stroke([[x + f - 16, ey - 22], [x + f + 16, ey - 22]], 20); }
    else for (const s of [-1, 1]) { const ex = x + f + s * 70, l = s < 0 ? lid : lid2, e = ellPts(ex, ey, er, er + 3); p.poly(e, "#fffdf4", 0); p.clip(e, () => { p.ell(ex + look * 26, ey + 8 + looky * 24, 25 * pup, 29 * pup, INK, 0); p.ell(ex + look * 26 - 9, ey - 2 + looky * 24, 8 * pup, 8 * pup, "#fff", 0); if (l > 0) p.poly([[ex - 90, ey - 90], [ex + 90, ey - 90], [ex + 90, ey - er + 2 * er * l + s * brow * 22], [ex - 90, ey - er + 2 * er * l - s * brow * 22]], D, 0); }); if (l > 0) p.clip(e, () => p.stroke([[ex - 90, ey - er + 2 * er * l - s * brow * 22], [ex + 90, ey - er + 2 * er * l + s * brow * 22]], 13)); p.poly(e, null, 14); }
    const by = 512, bx = x + f * 1.35; if (open > 0.02) { p.poly([...curve([bx - 50, by + 34], [bx - 34, by + 60 + 60 * open], [bx + 4, by + 78 + 64 * open], 8), ...curve([bx + 4, by + 78 + 64 * open], [bx + 40, by + 60 + 60 * open], [bx + 54, by + 34], 8)], mul(bk, [0.86, 0.7, 0.7]), 13); p.ell(bx + 2, by + 56 + 32 * open, 26, 12 + 18 * open, "#8a2434", 0); }
    const bp = [...curve([bx - 74, by + 22], [bx - 44, by - 36], [bx, by - 38], 9), ...curve([bx, by - 38], [bx + 46, by - 36], [bx + 76, by + 22], 9), ...curve([bx + 76, by + 22], [bx + 34, by + 40], [bx + 10, by + 92 - 34 * Math.min(1, open)], 9), ...curve([bx + 10, by + 92 - 34 * Math.min(1, open)], [bx - 20, by + 44], [bx - 74, by + 22], 9)]; p.gradFill(bp, bk, mul(bk, [0.92, 0.66, 0.5]), light); p.poly(bp, null, 14); for (const s of [-1, 1]) p.ell(bx + s * 22, by - 6, 7, 5, INK, 0);
    if (o.pipi) for (const s of [-1, 1]) p.ell(x + f + s * 150, 540, 34, 24, "rgba(255,120,120,.6)", 0);
    if (o.air) p.poly([[x + 176, 330], ...ellPts(x + 176, 372, 18, 24, -20, 200)], "#9fdcff", 8);
    if (front(wl)) wingAt(-1, wl); if (front(wr)) wingAt(1, wr);
  } else { wingAt(-1, wl); wingAt(1, wr); if (o.harness) { p.stroke([[x - 150, 560], [x + 150, 700]], 50); p.stroke([[x + 150, 560], [x - 150, 700]], 50); p.stroke([[x - 150, 560], [x + 150, 700]], 28, o.harness); p.stroke([[x + 150, 560], [x - 150, 700]], 28, o.harness); p.ell(x, 630, 34, 34, "#ffd24a", 12); } }
  if (o.getar) for (const s of [-1, 1]) for (const r of [0, 46]) { const q = []; for (let i = 0; i <= 8; i++) q.push([x + s * (290 + r + (i % 2 ? 16 : -10)), 470 + i * 40]); p.stroke(q, 15, r ? "rgba(255,255,255,.75)" : "#ffffff"); }
};
/** siluet datar burung, untuk bayangan di tembok */
export const bayangB = (p, o = {}) => { burung(p, { ...o, legs: 1 }); const g = p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = o.sc || "#4a3a6e"; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
/** tangan: kepal depan */
export const kepal = (p, o = {}) => withT(p, 500, 420, 0, 0.62, 0.62, () => { const c = o.c || "#e2a878", sl = o.sl || "#7a86a8"; limb(p, [500, 1800], null, [500, 800], 260, sl, 20); p.poly(rrect(346, 770, 654, 850, 24), o.cuff || mul(sl, [0.8, 0.8, 0.86]), 18); p.poly(rrect(312, 430, 688, 800, 110), c, 20); for (let i = 0; i < 4; i++) p.poly(rrect(306 + i * 97, 380 + [16, 0, 4, 26][i], 400 + i * 97, 640, 46), c, 18); withT(p, 470, 690, -8, 1, 1, () => p.poly(rrect(318, 640, 620, 744, 52), c, 18)); p.stroke(curve([560, 664], [596, 676], [600, 700], 6), 9, "rgba(80,40,50,.5)"); });
/** tangan: jempol naik, dilihat dari samping */
export const jempol = (p, o = {}) => { const c = o.c || "#e2a878", sl = o.sl || "#c0392f"; limb(p, [1080, 690], null, [760, 690], 250, sl, 20); p.poly(rrect(700, 552, 770, 830, 22), o.cuff || "#fff6e6", 18); p.poly(rrect(360, 520, 740, 850, 90), c, 20); p.poly([...curve([420, 580], [398, 420], [410, 330], 10), ...curve([410, 330], [440, 268], [500, 290], 8), ...curve([500, 290], [540, 330], [534, 420], 8), ...curve([534, 420], [540, 500], [600, 560], 8)], c, 20); p.poly([[424, 560], [590, 560], [590, 640], [424, 640]], c, 0); p.arc(462, 322, 40, 40, 200, 330, 8, "#fff0dc"); for (let i = 0; i < 4; i++) p.poly(rrect(334, 556 + i * 74, 590 - i * 8, 630 + i * 74, 37), c, 16); };
/** tangan menadah, tampak samping; burung duduk di atasnya */
export const tadah = (p, o = {}) => { const c = o.c || "#e2a878", sl = o.sl || "#7a86a8"; limb(p, [1100, 960], null, [820, 770], 210, sl, 20); withT(p, 800, 756, 34, 1, 1, () => p.poly(rrect(760, 640, 826, 872, 22), o.cuff || mul(sl, [0.8, 0.8, 0.86]), 18)); const fg = (a, k, b, w) => { p.stroke(curve(a, k, b, 12), w + 38); p.stroke(curve(a, k, b, 12), w, c); }; fg([520, 760], [330, 790], [196, 690], 62); const q = [...curve([360, 700], [540, 742], [760, 660], 12), ...curve([800, 720], [760, 850], [600, 850], 10), ...curve([600, 850], [420, 850], [330, 770], 10)]; p.poly(q, c, 20); fg([560, 800], [380, 846], [236, 760], 58); fg([660, 730], [640, 660], [584, 600], 56); };
/** membungkuk ke arah kamera: ubun-ubun bolong */
export const bungkuk = (p, o = {}) => { const { cloth = "#6b2fa0", skin = "#ecbd92", hair = "#2b2033", kilau = 1, ar = 0 } = o, x = 500, l = DEF_LIGHT; for (const s of [-1, 1]) { limb(p, [x + s * 58, 560], null, [x + s * 64, 944], 74, "#2b2440", 13); withT(p, x + s * 70, 968, 0, 1.5, 1.4, () => shoe(p, x + s * 70, 968, s, 0, "#1c1626")); }
  p.g.save(); p.g.translate(0, -190);
  const bd = blobPts(x, 560, { a: 212, b: 236, nTop: 2.2, nBot: 2.4, egg: -0.05, asym: 0, rot: 0, noise: 0.004, seed: 3 }); limb(p, [x - 176, 520], [x - 350, 480 + ar * 0.4], [x - 384 + ar * 0.5, 320 + ar], 66, cloth, 14); hand(p, x - 386 + ar * 0.5, 304 + ar, skin, 38); limb(p, [x + 176, 540], [x + 300, 690], [x + 196, 776], 66, cloth, 14); hand(p, x + 188, 784, skin, 38); p.gradFill(bd, cloth, mul(cloth, [0.6, 0.6, 0.72]), l); p.clip(bd, () => { p.stroke([[x, 300], [x, 600]], 10, mul(cloth, [0.6, 0.6, 0.7])); for (const s of [-1, 1]) p.ell(x + s * 250, 330, 120, 70, mul(cloth, [1.15, 1.15, 1.1]), 0); }); p.inkRing(bd, 16, thickAngle(l));
  for (let i = -5; i <= 5; i++) p.ell(x + i * 39, 588 + Math.abs(i) * -9 + 30, 46, 42, "#fff6e6", 12); for (let i = -5; i <= 5; i++) p.ell(x + i * 39, 588 + Math.abs(i) * -9 + 30, 39, 35, "#fff6e6", 0);
  for (const s of [-1, 1]) p.ell(x + s * 214, 770, 34, 46, skin, 14); const h = blobPts(x, 744, { a: 212, b: 200, nTop: 2.1, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 5 }); p.shadedFill(h, hair, mul(hair, [0.7, 0.7, 0.8]), l, 200); p.clip(h, () => { for (const [a0, a1, k] of [[20, 70, 1.12], [150, 196, 1.18], [-60, -20, 1.2]]) p.arc(x, 726, 152 * k, 138 * k, a0, a1, 8, "#5d4a72"); }); p.poly(h, null, 17);
  const bt = blobPts(x, 716, { a: 128, b: 112, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.05, seed: 8 }); p.shadedFill(bt, skin, mul(skin, [0.9, 0.74, 0.74]), l, 120); p.poly(bt, null, 12); p.ell(x - 40, 674, 40, 20, "rgba(255,255,255,.85)", 0, 0, 360, -24); for (const [a, k] of [[-20, 1], [30, 0.8], [6, 1.1]]) p.stroke(curve([x + a, 790], [x + a + 14, 760 - 20 * k], [x + a + 34 * k, 744 - 20 * k], 6), 7, hair); p.poly([...ellPts(x, 940, 40, 30, 180, 360)], skin, 12);
  if (kilau > 0.02) withT(p, x + 70, 640, o.kr || 0, kilau, kilau, () => { const s = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 20 : 78; s.push([x + 70 + r * Math.cos(a), 640 + r * Math.sin(a)]); } p.poly(s, "#ffffff", 11); });  p.g.restore(); };
/** papan kecil */
export const papan = (p, o = {}) => { limb(p, [500, 975], null, [500, 560], 34, "#b5763f", 13); p.poly(rrect(110, 180, 890, 600, 44), "#fff6e6", 20); p.poly(rrect(144, 214, 856, 566, 28), null, 9); (o.t || ["TULIS", "DI KOMEN"]).forEach((t, i, L) => txt(p, t, 500, 392 + (i - (L.length - 1) / 2) * 150, o.z || 142, i ? "#e2473f" : INK, 0, 0)); };
export const fxAngin = (p) => { for (const [x, y, r] of [[250, 600, 120], [390, 520, 100], [400, 660, 92], [540, 590, 80], [160, 690, 84], [130, 540, 74], [650, 600, 50]]) p.ell(x, y, r, r * 0.86, "#ffffff", 16); for (const [x, y, r] of [[250, 600, 120], [390, 520, 100], [400, 660, 92], [540, 590, 80], [160, 690, 84], [130, 540, 74], [650, 600, 50]]) p.ell(x, y, r - 7, r * 0.86 - 7, "#ffffff", 0); for (const [x, y, r] of [[250, 600, 60], [400, 650, 46], [180, 700, 40]]) p.arc(x, y, r, r * 0.8, 20, 150, 9, "#c9cbe6"); };
/** jejak terbang balon kempes: putus-putus */
export const fxJejak = (p) => { const P0 = []; for (let i = 0; i <= 90; i++) { const t = i / 90; P0.push([90 + 760 * t + 130 * Math.sin(t * 13), 900 - 760 * t + 130 * Math.cos(t * 13) - 100]); } for (let i = 0; i < 90; i += 5) { p.stroke(P0.slice(i, i + 4), 26); p.stroke(P0.slice(i, i + 4), 13, "#ffffff"); } };
export const fxGaris = (p, o = {}) => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd(3, i) * 0.12, r0 = 330 + rnd(5, i) * 70, r1 = 500; p.poly([[500 + r0 * Math.cos(a), 500 + r0 * Math.sin(a)], [500 + r1 * Math.cos(a - 0.03), 500 + r1 * Math.sin(a - 0.03)], [500 + r1 * Math.cos(a + 0.03), 500 + r1 * Math.sin(a + 0.03)]], o.c || "#ffffff", 0); } };
export const fxSengat = (p) => { for (const [x, y, r, k] of [[260, 300, -30, 1], [730, 260, 24, 1.1], [820, 600, 60, 0.8], [180, 640, -70, 0.85]]) withT(p, x, y, r, k, k, () => p.poly([[x - 10, y - 130], [x + 60, y - 130], [x + 20, y - 30], [x + 70, y - 30], [x - 40, y + 130], [x - 6, y + 10], [x - 56, y + 10]], "#ffe03a", 14)); };
export const fxTanya = (p) => { txt(p, "?", 500, 500, 700, "#ffe03a", 8, 90); };
// ---------- pakaian ----------
const lens = (p, x, y, w = 34, h = 22) => { for (const s of [-1, 1]) { p.poly(rrect(x + s * 37 - w, y - h, x + s * 37 + w, y + h, 12), "#241726", 8); p.stroke([[x + s * 37 - 18, y + 8], [x + s * 37 - 2, y - 13]], 7, "rgba(255,255,255,.6)"); } p.stroke([[x - 8, y - 10], [x + 8, y - 10]], 10); };
const beads = (p, a, m, b, r, n = 11) => { for (const q of curve(a, m, b, n)) p.ell(q[0], q[1], r, r, "#ffd24a", 6); };
Object.assign(HOOK, {
  // pemalu: tudung jaket
  tudung: (p, x, hc, o) => { const h = blobPts(x, hc - 4, { a: 152, b: 150, nTop: 2, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.006, seed: 4 }); p.shadedFill(h, o.cloth, mul(o.cloth, [0.66, 0.66, 0.78]), o.light || DEF_LIGHT, 150); p.inkRing(h, 13, thickAngle(DEF_LIGHT)); },
  saku: (p, x, o) => { if (o.back) return; p.stroke(curve([x - 60, 700], [x, 676], [x + 60, 700], 8), 8); for (const s of [-1, 1]) { p.stroke([[x + s * 26, 508], [x + s * 30, 590]], 9); p.stroke([[x + s * 26, 508], [x + s * 30, 588]], 4, "#fff6e6"); } },
  // pamer: singlet, rantai, klimis, kacamata hitam
  singlet: (p, x, o) => { if (o.back) { p.poly([[x - 66, 470], [x - 30, 470], ...curve([x - 30, 500], [x, 530], [x + 30, 500], 8), [x + 30, 470], [x + 66, 470], ...curve([x + 50, 560], [x + 60, 620], [x + 130, 660], 6), [x + 130, 800], [x - 130, 800], ...curve([x - 130, 660], [x - 60, 620], [x - 50, 560], 6)], "#fff6e6", 8); return; } p.poly([[x - 66, 470], [x - 34, 470], ...curve([x - 34, 520], [x, 584], [x + 34, 520], 8), [x + 34, 470], [x + 66, 470], ...curve([x + 60, 560], [x + 70, 620], [x + 130, 650], 6), [x + 130, 800], [x - 130, 800], ...curve([x - 130, 650], [x - 70, 620], [x - 60, 560], 6)], "#fff6e6", 8); beads(p, [x - 50, 496], [x, 640], [x + 50, 496], 10); },
  // paling sombong: jas ungu, kerah bulu, medali
  kerahBulu: (p, x) => { p.poly([[x - 36, 470], [x + 36, 470], [x + 14, 800], [x - 14, 800]], "#ffd24a", 7); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) p.ell(x + s * (96 - i * 11), 496 + i * 30, 27, 25, "#fff6e6", 8); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) p.ell(x + s * (96 - i * 11), 496 + i * 30, 23, 21, "#fff6e6", 0); beads(p, [x - 40, 520], [x, 660], [x + 40, 520], 11); p.ell(x, 606, 28, 28, "#ffd24a", 8); txt(p, "1", x, 609, 36, "#a8641f", 0, 0); },
  // pendiam: polo, sandal beda sebelah
  polo: (p, x, o) => { if (o.back) { p.poly([...curve([x - 62, 484], [x, 520], [x + 62, 484], 8), [x + 56, 462], [x - 56, 462]], "#e8f0e0", 7); return; } for (const s of [-1, 1]) p.poly([[x, 520], [x + s * 60, 474], [x + s * 66, 512], [x + s * 26, 556]], "#e8f0e0", 7); p.stroke([[x, 520], [x, 600]], 7); for (const y of [552, 584]) p.ell(x, y, 6, 6, "#fff6e6", 4); p.poly(rrect(x + 26, 590, x + 74, 646, 5), null, 6); },
  sandal: (p, x, o) => { const up = (s) => o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54; for (const s of [-1, 1]) { const u = x + s * 52, v = 975 - up(s), c = s < 0 ? "#2f6fe0" : "#e2473f"; p.poly([...ellPts(u, v - 14, 40, 22, 180, 360), [u + 40, v - 8], [u - 40, v - 8]], o.skin || "#d99a6c", 8); p.poly(rrect(u - 46, v - 12, u + 46, v + 2, 7), c, 8); p.stroke([[u - 30, v - 14], [u, v - 36], [u + 30, v - 14]], 14); p.stroke([[u - 30, v - 14], [u, v - 36], [u + 30, v - 14]], 7, c); } },
  kresek: (p, x, y, s, o = {}) => withT(p, x, y, o.ks || 0, 1, 1, () => { for (const d of [-20, 20]) p.stroke(curve([x + d, y + 66], [x + d * 0.9, y + 20], [x, y], 7), 12); const q = [...curve([x - 40, y + 60], [x - 66, y + 130], [x - 50, y + 190], 8), ...curve([x - 50, y + 190], [x, y + 206], [x + 50, y + 190], 8), ...curve([x + 50, y + 190], [x + 66, y + 130], [x + 40, y + 60], 8)]; p.poly(q, "#fff6e6", 9); p.stroke([[x - 48, y + 116], [x + 48, y + 116]], 9, "#e2473f"); p.stroke([[x - 50, y + 146], [x + 50, y + 146]], 9, "#e2473f"); p.poly([[x + 12, y + 62], [x + 40, y - 6], [x + 58, y + 2], [x + 34, y + 66]], "#7cc47f", 7); }),
  // bocah
  kausBintang: (p, x) => { p.g.fillStyle = "#fff6e6"; for (let i = 0; i < 4; i++) p.g.fillRect(x - 130, 540 + i * 60, 260, 26); },
  celanaPendek: (p, x, o) => { for (const s of [-1, 1]) p.poly([[x, 716], [x + s * 92, 716], [x + s * 86, 842], [x + s * 8, 842]], "#3b5fb0", 10); },
  esKrim: (p, x, y, s) => { p.poly([[x - 26, y - 34], [x + 26, y - 34], [x, y + 40]], "#e9b36a", 9); p.ell(x, y - 58, 36, 32, "#ff8fb0", 9); p.ell(x - 4, y - 92, 28, 25, "#fff6e6", 9); p.ell(x - 2, y - 120, 9, 9, "#e2473f", 6); },
  kasir: (p, x) => { p.poly(rrect(x + 16, 580, x + 76, 616, 5), "#ffffff", 6); },
});
FACE.smirk = { eye: ["lid", "lid"], brow: [-2, -6], mouth: "smirk" }; for (const n of ["smirk"]) FACE[n + "_"] = { ...FACE[n], mouth: "-" };
export const teks = (p, o) => txt(p, o.t, 500, 500, o.z || 200, o.c || "#ffffff", 0, 60);
Object.assign(MP, { tunjuk: [96, 20, 150, -158], tunjukB: [70, 76, 168, 138] });
Object.assign(HOOK, { jariA: (p, x, y) => { p.stroke([[x, y], [x + 34, y - 34]], 24); p.stroke([[x, y], [x + 33, y - 33]], 9, "#e2a878"); }, jariB: (p, x, y) => { p.stroke([[x, y], [x + 36, y + 30]], 24); p.stroke([[x, y], [x + 35, y + 29]], 9, "#e2a878"); } });
/** burung bertengger di pundak: kaki mencengkeram baju, bayangan kontak, badan ikut miring bahu */
const pundakB = (p, x, o) => { const q = o.pdk, k = q.k || 0.28, sd = q.sd || 1, X = x + sd * (q.px ?? 96), Y = q.py ?? 549, g = p.g; p.ell(X + 2, Y + 7, 104 * k + 6, 8, "rgba(24,12,44,.38)", 0, 0, 360, sd * 9); withT(p, 500, 975, sd * (q.rt ?? 7), k, k, () => burung(p, { wing: "rapat", back: o.back, ...q }), X - 500, Y - 975);
  const a = R2(sd * (q.rt ?? 7)), u = k / 0.265, bk = q.bk || "#ff9f2e"; for (const s of [-1, 1]) { const fx = X + s * 92 * k * Math.cos(a), fy = Y + s * 92 * k * Math.sin(a) - 2 * u; for (const d of [-9, 0, 9]) p.stroke([[fx + d * u, fy - 3 * u], [fx + d * 1.25 * u, fy + 9 * u]], 11 * u); for (const d of [-9, 0, 9]) p.stroke([[fx + d * u, fy - 3 * u], [fx + d * 1.25 * u, fy + 8 * u]], 5 * u, bk); } };
/** kartu terpisah untuk burung di pundak, memakai transformasi badan yang sama dengan man() */
export const pundakK = (p, o) => withT(p, 500, 760, o.lean || 0, 1 + (o.cr || 0) * 0.0009, 1 - (o.cr || 0) * 0.0007, () => pundakB(p, 500, o), 0, o.cr || 0);
Object.assign(MP, { bahu: [66, 50, 34, 164] });
/** kurva tertutup halus lewat semua titik */
const halus = (P, n = 8) => { const o = [], N = P.length; for (let i = 0; i < N; i++) { const [a, b, c, d] = [P[(i + N - 1) % N], P[i], P[(i + 1) % N], P[(i + 2) % N]]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } return o; };
/** balon karet kempes tersangkut di kabel (kabel lewat y=400): karetnya mengecil dan keriput, jambul terjepit kabel, mulut pentil di bawah. ay = ayunan angin */
export const kulit = (p, o = {}) => { const { c = "#ff7a3a", b = "#ffe9b8", cr = "#ffcf3a", h = "#1fa79c", ay = 0 } = o, D = mul(c, [0.72, 0.62, 0.72]), l = DEF_LIGHT, x = 500, q = (u, v) => { const t = Math.max(0, (v - 410) / 500); return [u + ay * 70 * t ** 1.4 + 30 * Math.sin(t * 4.6) * Math.min(1, t * 2) - (v > 770 ? 62 * ((v - 770) / 140) ** 1.4 : 0), v]; }, Q = (L) => L.map(([u, v]) => q(u, v));
  const lip = (a, m, e, w = 9, k = D) => p.stroke(curve(q(...a), q(...m), q(...e), 9), w, k), glos = (a, m, e, w = 11) => lip(a, m, e, w, "rgba(255,255,255,.7)");
  // jambul lemas, menjuntai di belakang kabel
  
  // sayap mungil keriput
  for (const [s, L] of [[-1, [[420, 610], [380, 640], [364, 704], [384, 752], [402, 730], [414, 742], [430, 680]]], [1, [[578, 606], [622, 632], [640, 690], [630, 748], [608, 730], [594, 744], [572, 680]]]]) { p.poly(halus(Q(L)), D, 15); lip([500 + s * 98, 650], [500 + s * 116, 690], [500 + s * 112, 722], 7, mul(D, [0.72, 0.7, 0.8])); }
  // badan: kantong karet keriput, tepi bergelombang, menguncup ke leher pentil
  const bd = halus(Q([[500, 404], [478, 440], [470, 486], [436, 526], [418, 576], [404, 628], [414, 684], [408, 730], [436, 776], [446, 822], [476, 856], [484, 892], [518, 892], [526, 856], [552, 824], [566, 778], [594, 734], [588, 684], [600, 626], [584, 574], [562, 528], [530, 486], [522, 440]]), 7);
  p.gradFill(bd, mix(c, "#ffffff", 0.08), mul(c, [0.95, 0.84, 0.8]), l); p.clip(bd, () => { p.poly(halus(Q([[500, 700], [462, 716], [450, 762], [474, 812], [500, 836], [530, 812], [552, 762], [540, 716]])), b, 0);
    lip([492, 424], [474, 500], [444, 560]); lip([500, 424], [500, 480], [490, 540]); lip([508, 424], [534, 500], [556, 556]); lip([410, 668], [440, 676], [456, 696]); lip([592, 668], [562, 676], [546, 698]); lip([486, 888], [476, 830], [446, 772], 8); lip([500, 888], [500, 850], [496, 812], 8); lip([514, 888], [528, 830], [560, 772], 8); lip([478, 726], [490, 750], [482, 780], 6, mul(b, [0.78, 0.7, 0.66])); lip([524, 724], [514, 752], [526, 784], 6, mul(b, [0.78, 0.7, 0.66])); glos([428, 590], [420, 620], [426, 650]); glos([462, 500], [450, 520], [442, 536], 8); });
  p.inkRing(bd, 17, thickAngle(l));
  // mulut balon: bibir karet merah
  { const a = q(501, 904); p.poly(halus([[a[0] - 24, a[1] - 14], [a[0] + 24, a[1] - 14], [a[0] + 36, a[1] + 8], [a[0] + 26, a[1] + 26], [a[0] - 26, a[1] + 26], [a[0] - 36, a[1] + 8]]), "#e2473f", 14); p.ell(a[0], a[1] + 15, 17, 7, "#5a1e28", 6); }
  // wajah cetakan yang ikut menciut
  for (const [u, v, r] of [[458, 612, 9], [544, 610, -7]]) { const e = q(u, v); withT(p, e[0], e[1], r, 1, 1, () => { p.poly(halus([[e[0] - 40, e[1] - 20], [e[0] - 6, e[1] - 27], [e[0] + 38, e[1] - 20], [e[0] + 36, e[1] + 18], [e[0], e[1] + 25], [e[0] - 36, e[1] + 19]], 6), "#241726", 9); p.stroke([[e[0] - 16, e[1] + 11], [e[0] - 3, e[1] - 12]], 9, "rgba(255,255,255,.6)"); }); } p.stroke([q(492, 606), q(510, 606)], 15);
  p.poly(halus(Q([[470, 646], [502, 634], [534, 646], [520, 666], [506, 694], [488, 668]])), "#ffd24a", 13);
  // harness: tetap terikat di badan, tertarik ke bawah oleh beban
  for (const [w, k] of [[40, INK], [21, h]]) { for (const s of [-1, 1]) p.stroke(curve(q(500 + s * 40, 738), q(500 + s * 86, 700), q(500 + s * 97, 640), 10), w, k); p.stroke(curve(q(410, 716), q(500, 786), q(592, 716), 14), w, k); } { const e = q(502, 754); p.ell(e[0], e[1], 28, 28, "#ffd24a", 12); p.ell(e[0], e[1], 11, 11, null, 7); }
  // jambul lemas jatuh ke depan kepala
  for (const [m, e, w] of [[[452, 372], [446, 476], 34], [[566, 366], [570, 512], 36], [[520, 420], [518, 498], 28]]) { const L = curve([500, 396], m, e, 12); ribbon(p, L, w, 20, cr, 13); }
  // jepitan di kabel
  p.poly(halus([[474, 392], [500, 372], [528, 392], [524, 424], [500, 434], [476, 424]]), cr, 14); p.stroke([[490, 384], [488, 424]], 7, "#c98a1e"); p.stroke([[510, 384], [512, 424]], 7, "#c98a1e");
  // sisa angin
  { const a = q(504, 950); for (const [u, v, k] of [[0, 0, 15], [22, 16, 19], [-6, 26, 17], [38, 34, 13]]) p.ell(a[0] + u, a[1] + v, k, k * 0.86, "#ffffff", 8); for (const [u, v, k] of [[0, 0, 13], [22, 16, 17], [-6, 26, 15], [38, 34, 11]]) p.ell(a[0] + u, a[1] + v, k, k * 0.86, "#ffffff", 0); } };
/** balon burung baru setengah terisi: gembos, lipatan tebal, kepala terkulai */
export const gembos = (p, o = {}) => { const { c = "#ff7a3a", b = "#ffe9b8", cr = "#ffcf3a", h = "#1fa79c" } = o, D = mul(c, [0.7, 0.66, 0.8]), l = DEF_LIGHT;
  for (const s of [-1, 1]) p.poly([...curve([500 + s * 190, 860], [500 + s * 330, 850], [500 + s * 390, 940], 9), ...curve([500 + s * 390, 940], [500 + s * 300, 978], [500 + s * 180, 960], 9)], D, 14);
  for (const s of [-1, 1]) { p.poly([...ellPts(500 + s * 120, 966, 58, 18, 180, 360), [500 + s * 178, 975], [500 + s * 62, 975]], "#ffd24a", 12); }
  const bd = [...curve([250, 940], [206, 800], [330, 720], 10), ...curve([330, 720], [420, 690], [470, 610], 8), ...curve([470, 610], [560, 590], [600, 690], 8), ...curve([600, 690], [780, 740], [764, 930], 10), ...curve([764, 930], [640, 984], [500, 966], 9), ...curve([500, 966], [350, 984], [250, 940], 9)]; p.shadedFill(bd, c, mul(c, [0.72, 0.7, 0.84]), l, 260); p.clip(bd, () => { p.ell(500, 900, 170, 110, b, 0); for (const [a, m, e] of [[[300, 760], [380, 800], [350, 900]], [[640, 730], [610, 800], [690, 880]], [[420, 720], [500, 760], [590, 714]], [[250, 860], [330, 880], [300, 950]]]) p.stroke(curve(a, m, e, 9), 11, D); for (const [w, k] of [[48, INK], [28, h]]) p.stroke(curve([250, 850], [500, 912], [760, 840], 12), w, k); }); p.ell(505, 884, 30, 30, "#ffd24a", 11); p.inkRing(bd, 16, thickAngle(l)); p.ell(330, 790, 16, 34, "rgba(255,255,255,.6)", 0, 0, 360, 30);
  limb(p, [752, 890], null, [806, 900], 38, "#e2473f", 12); p.poly(rrect(794, 872, 826, 932, 8), "#ffd24a", 11);
  withT(p, 520, 640, -58, 1, 1, () => { for (const [a, k] of [[-26, 0.8], [26, 0.78], [0, 1]]) withT(p, 520, 420, a, k, k, () => p.poly([...curve([494, 424], [466, 330], [522, 262], 8), ...curve([522, 262], [574, 334], [546, 424], 8)], cr, 13)); const hd = blobPts(520, 530, { a: 150, b: 146, nTop: 2, nBot: 2, egg: 0.1, asym: 0, rot: 0, noise: 0.03, seed: 5 }); p.shadedFill(hd, c, mul(c, [0.72, 0.7, 0.84]), l, 150); p.clip(hd, () => { p.stroke(curve([400, 600], [500, 640], [640, 590], 8), 11, D); p.stroke(curve([440, 420], [500, 446], [560, 414], 8), 9, D); }); p.inkRing(hd, 15, thickAngle(l)); for (const s of [-1, 1]) { const ex = 520 + s * 62; p.poly(rrect(ex - 56, 474, ex + 56, 550, 22), "#241726", 13); p.stroke([[ex - 28, 528], [ex - 6, 492]], 11, "rgba(255,255,255,.55)"); } p.stroke([[506, 494], [534, 494]], 17); p.poly([...curve([464, 562], [520, 520], [578, 562], 9), ...curve([578, 562], [540, 580], [524, 634], 8), ...curve([524, 634], [506, 580], [464, 562], 8)], "#ffd24a", 13); }); };
/** balon gembos dipanggul di bahu */
export const fxTutup = (p) => { withT(p, 500, 500, 28, 1, 1, () => { p.poly(rrect(420, 400, 580, 600, 34), "#ffd24a", 26); for (const x of [462, 500, 538]) p.stroke([[x, 430], [x, 570]], 12, "#c98a1e"); }); for (const [a, b] of [[[250, 720], [350, 640]], [[200, 600], [320, 570]], [[330, 820], [400, 700]]]) p.stroke([a, b], 26, "#ffffff"); };
HOOK.tukang = (p, x) => { p.stroke([[x - 60, 480], [x - 52, 800]], 9); p.poly(rrect(x - 50, 690, x + 50, 760, 8), "#5a5f7a", 7); p.stroke([[x + 10, 700], [x + 10, 660]], 12); p.stroke([[x + 10, 700], [x + 10, 660]], 5, "#ffcf4a"); };
Object.assign(MP, { gantung: [112, -120, 80, -286] });
HOOK.genggam = (p, x, y) => { p.ell(x, y, 27, 25, "#d99a6c", 10); for (const d of [-9, 1, 11]) p.stroke([[x - 14, y + d], [x + 8, y + d - 2]], 5); };
Object.assign(MP, { suapS: [92, 66, -12, -58] });
HOOK.sendok = (p, x, y, s, o = {}) => withT(p, x, y, s * -58, 1, 1, () => { p.stroke([[x, y + 26], [x, y - 62]], 18); p.stroke([[x, y + 26], [x, y - 62]], 8, "#c9d3e6"); if (o.isi) p.ell(x, y - 92, 21, 17, "#ffffff", 7); p.ell(x, y - 78, 20, 27, "#c9d3e6", 9); });
const badan = (p, o, fn) => withT(p, 500, 760, o.lean || 0, 1 + (o.cr || 0) * 0.0009, 1 - (o.cr || 0) * 0.0007, fn, 0, o.cr || 0);
export const kepalaK = (p, o) => badan(p, o, () => withT(p, 500, 520, o.headTilt || 0, 1, 1, () => { const q = o.kpl, k = q.k; withT(p, 500, 975, q.rt || 0, k * (q.sx || 1), k * (q.sy || 1), () => burung(p, { wing: "rapat", ...q }), (q.px || 0), (q.py ?? 300) - 975); }));
export const tanganK = (p, o) => badan(p, o, () => { const q = o.tgn, k = q.k; withT(p, 500, 975, q.rt || 0, k, k, () => burung(p, { wing: "rapat", ...q }), (q.px || 0), (q.py ?? 680) - 975); });
/** nasi rames sepiring */
HOOK.piringN = (p, x, y, s) => { const u = x + s * 40, v = y - 34; HOOK.piringK(p, x, y, s); p.poly([...ellPts(u - 14, v - 6, 62, 48, 180, 360), ...ellPts(u - 14, v - 6, 62, 14, 0, 180)], "#ffffff", 9); for (const [a, b] of [[-40, -22], [-14, -36], [10, -20], [-22, -14]]) p.stroke([[u - 14 + a, v + b], [u - 4 + a, v + b - 3]], 4, "#d5dbea"); for (const [a, b, r] of [[52, -10, 8], [70, -4, -14], [60, -22, 20], [82, -12, 4]]) withT(p, u + a, v + b, r, 1, 1, () => p.poly([[u + a - 13, v + b - 8], [u + a + 13, v + b - 8], [u + a + 13, v + b + 8], [u + a - 13, v + b + 8]], "#b86a2a", 6)); p.ell(u - 72, v - 6, 16, 10, "#4fa35a", 6); };
// 06-hihu.js: pemeran "Kena Hihu": rambut berwarna, helm motor, tukang, semen, lumpur, tulisan bunyi
// ===== Pemeran "Kena Hihu" (di atas toonbase + cast + kembung + kucing + burung) =====
Object.assign(FACE, { hihu: { eye: ["squeeze", "squeeze"], brow: [-7, -7], mouth: "-" }, songong: { eye: ["dash", "dash"], brow: [-6, -8], mouth: "smirk" }, nangis: { eye: ["squeeze", "squeeze"], brow: [-7, 6], mouth: "-" }, pasrah: { eye: ["lid", "lid"], brow: [-5, 4], mouth: "wave" }, panik: { eye: ["shock", "shock"], brow: [-8, -8], mouth: "-" }, merem: { eye: ["squeeze", "squeeze"], brow: [4, -4], mouth: "wave" }, nyengir: { eye: ["lid", "lid"], brow: [-2, -7], mouth: "grin" } });
for (const n of ["hihu", "songong", "nangis", "pasrah", "panik", "merem", "nyengir"]) FACE[n + "_"] = { ...FACE[n], mouth: "-" };
Object.assign(MP, { jepitMulut: [98, 44, -40, -80], lutut: [64, 110, -18, 196], corong: [104, 34, 6, -88], jepitHidung: [96, 40, -58, -106], geleng: [84, 10, 70, -120], angkat: [70, -40, 60, -170], tunjukBawah: [78, 60, 150, 96], dorong: [70, 20, 120, -40] });
Object.assign(HOOK, {
  petir: (p, x, o) => { const c = o.kotor ? "#8a6a2c" : "#fff6e6"; if (o.back) { txt(p, "HIHU", x, 610, 78, c, 0, 0); return; } p.poly([[x + 14, 540], [x - 44, 640], [x - 6, 640], [x - 26, 736], [x + 50, 612], [x + 10, 612], [x + 40, 540]], c, 9); if (o.kotor) lumur(p, x); },
  helmP: (p, x, hc) => { const h = [[x - 146, hc - 22], ...ellPts(x, hc - 34, 124, 124, 180, 360), [x + 146, hc - 22], ...curve([x + 120, hc - 52], [x, hc - 76], [x - 120, hc - 52], 10)]; p.gradFill(h, "#ffcf3a", "#e0962a", DEF_LIGHT); p.clip(h, () => p.poly([[x - 20, hc - 180], [x + 20, hc - 180], [x + 24, hc - 60], [x - 24, hc - 60]], "#ffe58a", 0)); p.poly(h, null, 12); },
  celanaH: (p, x, o) => { for (const s of [-1, 1]) p.poly([[x, 716], [x + s * 92, 716], [x + s * 86, 842], [x + s * 8, 842]], o.kotor ? "#5a3c18" : "#3b5fb0", 10); },
  rompi: (p, x, o) => { p.poly([[x - 66, 470], [x - 26, 470], [x - 30, 800], [x - 130, 800], [x - 130, 640], [x - 90, 560]], "#ff8a2e", 8); p.poly([[x + 66, 470], [x + 26, 470], [x + 30, 800], [x + 130, 800], [x + 130, 640], [x + 90, 560]], "#ff8a2e", 8); for (const y of [620, 700]) for (const s of [-1, 1]) p.poly([[x + s * 32, y], [x + s * 130, y], [x + s * 130, y + 24], [x + s * 32, y + 24]], "#fff27a", 5); },
  sandalJ: (p, x, o) => { for (const s of [-1, 1]) { const u = x + s * 50, v = 975; p.poly([...ellPts(u, v - 14, 40, 22, 180, 360), [u + 40, v - 8], [u - 40, v - 8]], o.skin || "#d99a6c", 8); p.poly(rrect(u - 46, v - 12, u + 46, v + 2, 7), "#fff6e6", 8); p.stroke([[u - 30, v - 14], [u, v - 38], [u + 30, v - 14]], 15); p.stroke([[u - 30, v - 14], [u, v - 38], [u + 30, v - 14]], 8, "#2fa35a"); } },
  roskam: (p, x, y, s) => { p.poly(rrect(x - 84, y + 24, x + 84, y + 46, 6), "#c9d3e6", 10); p.stroke([[x - 34, y + 26], [x - 34, y + 2], [x + 34, y + 2], [x + 34, y + 26]], 20); p.stroke([[x - 34, y + 2], [x + 34, y + 2]], 9, "#b5763f"); },
  tunjukK: (p, x, y, s) => { p.stroke([[x, y], [x + s * 4, y - 46]], 26); p.stroke([[x, y], [x + s * 4, y - 45]], 11, "#d99a6c"); },
  tunjukT: (p, x, y, s) => { p.stroke([[x, y], [x + s * 42, y + 18]], 25); p.stroke([[x, y], [x + s * 41, y + 17]], 10, "#d99a6c"); },
  /** air mata mancur */
  mancur: (p, x, hc) => { for (const s of [-1, 1]) for (const [w, c] of [[44, INK], [28, "#8fdcff"], [9, "#e8fbff"]]) p.stroke(curve([x + s * 34, hc + 26], [x + s * 170, hc - 120], [x + s * 262, hc + 130], 18), w, c); },
  semenM: (p, x, hc) => { for (const [a, b, r, q] of [[-74, 40, 26, 14], [66, 74, 22, 12], [88, -10, 14, 18]]) p.ell(x + a, hc + b, r, q, "#c9c8d2", 6); },
});
/** lumuran cokelat menetes di badan */
const lumur = (p, x) => { const q = [[x - 130, 470]]; for (let i = 0; i <= 8; i++) { const u = x - 130 + i * 32.5, h = [610, 540, 660, 560, 700, 570, 640, 548, 620][i]; q.push([u, h - 40], ...ellPts(u, h - 14, 15, 24, 180, 0, 0, 6)); } q.push([x + 130, 470]); p.poly(q, "#6b4316", 8); };
/** tulisan HIIHUU gaya komik; u = detik sejak bunyi, huruf muncul satu per satu */
export const hihuT = (p, o = {}) => { const t = o.t || "HIIHUU!", n = t.length, u = o.u ?? 9, L = [...t].map((ch, i) => { const d = (u - i * 0.055) / 0.16, a = d <= 0 ? 0 : d >= 1 ? 1 : 1 + 2.9 * (d - 1) ** 3 + 1.9 * (d - 1) ** 2, w = Math.exp(-Math.max(0, u - i * 0.055) * 3.2) * Math.sin(u * 24 + i * 1.3); return { ch, a, x: 500 + (i - (n - 1) / 2) * (900 / Math.max(n, 6)), y: 500 - 60 * Math.sin(i / (n - 1) * Math.PI) + (i % 2 ? 18 : -14) - 26 * w, z: (i % 2 ? 214 : 238) * (n > 7 ? 0.85 : 1), r: (i - (n - 1) / 2) * 4 + (i % 2 ? 5 : -5) + 6 * w }; }); for (const [lw, c, dx] of [[74, "#1a0b2b", 8], [58, INK, 0], [0, o.c || "#ffe03a", 0]]) for (const q of L) if (q.a > 0.05) txt(p, q.ch, q.x + dx, q.y + dx * 1.6, q.z * q.a, c, q.r, lw * Math.min(1, q.a)); };
/** gelombang suara dari mulut */
export const fxSuara = (p, o = {}) => { for (const [r, w] of [[150, 26], [250, 22], [350, 18]]) for (const [lw, c] of [[w + 20, INK], [w, o.c || "#ffffff"]]) p.stroke(curve([500 + r * Math.cos(-0.62), 500 + r * Math.sin(-0.62)], [500 + r * 1.22, 500], [500 + r * Math.cos(0.62), 500 + r * Math.sin(0.62)], 14), lw, c); };
/** semburan cokelat memenuhi layar */
export const fxByur = (p, o = {}) => { const C = "#7a4d1e", L = "#9a6a30", q = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r = 300 + (i % 2 ? 120 + rnd(3, i) * 70 : -20 + rnd(5, i) * 60); q.push([500 + r * Math.cos(a), 500 + r * Math.sin(a)]); } const Q = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; Q.push(...curve([(q[(i + 43) % 44][0] + a[0]) / 2, (q[(i + 43) % 44][1] + a[1]) / 2], a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 6)); } p.poly(Q, C, 22); for (const [x, y, r] of [[420, 400, 90], [600, 520, 70], [470, 640, 54], [650, 370, 40], [340, 540, 44]]) p.ell(x, y, r, r * 0.7, L, 0); for (let i = 0; i < 16; i++) { const a = rnd(7, i) * 6.283, r = 400 + rnd(8, i) * 90; p.ell(500 + r * Math.cos(a), 500 + r * Math.sin(a), 12 + rnd(9, i) * 20, 12 + rnd(9, i) * 20, C, 12); } };
/** percikan semen */
export const fxSemen = (p, o = {}) => { const C = o.c || "#b9b8c4"; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI, r = 300 + (i % 2) * 120; p.poly([[500 + 150 * Math.cos(a - 0.2), 800 + 90 * Math.sin(a - 0.2)], ...curve([500 + r * 0.7 * Math.cos(a - 0.1), 800 + r * 0.7 * Math.sin(a - 0.1)], [500 + r * 1.1 * Math.cos(a), 800 + r * 1.1 * Math.sin(a)], [500 + r * 0.7 * Math.cos(a + 0.1), 800 + r * 0.7 * Math.sin(a + 0.1)], 7), [500 + 150 * Math.cos(a + 0.2), 800 + 90 * Math.sin(a + 0.2)]], C, 13); p.ell(500 + (r + 70) * Math.cos(a), 800 + (r + 70) * Math.sin(a), 17, 17, C, 11); } };
/** lalat berputar-putar; t detik */
export const fxLalat = (p, o = {}) => { const t = o.t || 0; [[300, 260, 1], [700, 220, 2], [560, 140, 3], [210, 470, 4], [790, 440, 5], [430, 180, 6]].forEach(([x, y, k]) => { const a = 1.7 + rnd(3, k) * 1.5, b = 2.3 + rnd(4, k) * 1.6, X = x + 62 * Math.sin(t * a + k * 2) + 20 * Math.sin(t * 7.1 + k), Y = y + 44 * Math.sin(t * b + k) + 16 * Math.cos(t * 8.3 + k * 3), r = 34 * Math.cos(t * a + k * 2), f = Math.round(t * 30 + k) % 2 ? 1 : 0.35; withT(p, X, Y, r, 1, 1, () => { for (const s of [-1, 1]) p.ell(X + s * 17, Y - 13, 17, 9 * f, "rgba(255,255,255,.9)", 6, 0, 360, s * -28); p.ell(X, Y, 15, 12, "#2b2140", 0); }); }); };
export const fxBau = (p, o = {}) => { const t = o.t || 0; for (const [x, h, k] of [[300, 0, 0], [500, -60, 2], [700, 20, 4]]) { const m = 26, L = 13 + 13 * Math.min(1, Math.max(0, Math.sin(t * 2.2 + k) * 0.5 + 0.75)); for (const [w, c] of [[40, INK], [20, "#a9c24a"]]) { const q = []; for (let i = 0; i <= Math.min(m, L); i++) q.push([x + 34 * Math.sin(i * 0.5 - t * 6 + k), 840 + h - i * 20]); p.stroke(q, w, c); } } };
/** percikan api standar menyeret aspal */
export const fxApi = (p, o = {}) => { const k = o.k || 0; for (let i = 0; i < 15; i++) { const a = -2.95 + rnd(2 + k, i) * 1.1, r0 = 60 + rnd(3 + k, i) * 90, r1 = r0 + 60 + rnd(4 + k, i) * 260; p.stroke([[700 + r0 * Math.cos(a), 800 + r0 * Math.sin(a)], [700 + r1 * Math.cos(a), 800 + r1 * Math.sin(a)]], 20); p.stroke([[700 + r0 * Math.cos(a), 800 + r0 * Math.sin(a)], [700 + r1 * Math.cos(a), 800 + r1 * Math.sin(a)]], 9, i % 2 ? "#ffe03a" : "#ff9a2e"); } };
/** dua kaki bersandal jepit dari depan bawah */
export const kakiS = (p, o = {}) => { const S_ = "#e2a878", up = o.up || 0; for (const s of [-1, 1]) { const x = 500 + s * 200, dy = s > 0 ? -up : 0; withT(p, x, 900, s * 6, 1, 1, () => { limb(p, [x, -900], null, [x, 640], 190, o.pant || "#4a6fa8", 20); p.poly(rrect(x - 118, 470, x + 118, 540, 18), mul(o.pant || "#4a6fa8", [0.84, 0.84, 0.9]), 18); limb(p, [x, 540], null, [x, 700], 110, S_, 18); p.poly(rrect(x - 176, 878, x + 176, 946, 26), "#fff6e6", 20); p.poly([...curve([x - 120, 720], [x - 178, 800], [x - 158, 890], 10), ...curve([x + 158, 890], [x + 178, 800], [x + 120, 720], 10), ...curve([x + 80, 660], [x, 640], [x - 80, 660], 8)], S_, 20); for (let i = 0; i < 5; i++) { const u = x + s * (-112 + i * 56), r = [40, 31, 29, 27, 24][i]; p.ell(u, 872, r, r * 0.94, S_, 15); p.arc(u, 864, r * 0.5, r * 0.4, 190, 350, 7, "#fff0dc"); } const u = x - s * 82; for (const [w, c] of [[66, INK], [40, "#2fa35a"]]) { p.stroke(curve([u, 840], [x - s * 128, 780], [x - s * 160, 800], 10), w, c); p.stroke(curve([u, 840], [x + s * 60, 730], [x + s * 156, 820], 12), w, c); } p.ell(u, 842, 24, 24, "#2fa35a", 14); }, 0, dy); } };
/** balon ucapan */
export const ucap = (p, o = {}) => { const f = o.f || 1, b = blobPts(500, 440, { a: 430, b: 210, nTop: 2.6, nBot: 2.6, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }); p.poly([[500 + f * 60, 600], [500 + f * 250, 800], [500 + f * 200, 580]], "#ffffff", 22); p.poly(b, "#ffffff", 22); p.poly([[500 + f * 70, 580], [500 + f * 238, 770], [500 + f * 190, 560]], "#ffffff", 0); txt(p, o.t || "STANDAR!", 500, 448, o.z || 178, o.c || "#e2473f", 0, 0); };
export const tanganK2 = (p, o = {}) => { limb(p, [1040, 120], null, [690, 400], 150, o.sl || "#5aa9d6", 20); p.ell(640, 448, 92, 84, o.c || "#e2a878", 20); };
/** kilap "ting" */
export const kilap = (p) => { const st = (x, y, r) => { const q = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, k = i % 2 ? r * 0.26 : r; q.push([x + k * Math.cos(a), y + k * Math.sin(a)]); } p.poly(q, "#ffffff", 20); }; st(500, 500, 230); st(720, 300, 100); st(300, 330, 74); };

/** noda cokelat dan sisa semen di muka */
HOOK.noda = (p, x, hc) => { for (const [a, b, r, q, c] of [[-84, 56, 20, 12, "#a26c35"], [80, 70, 22, 11, "#a26c35"], [-98, 14, 10, 15, "#c9c8d2"], [54, 96, 15, 7, "#c9c8d2"]]) p.ell(x + a, hc + b, r, q, c, 0); };
HOOK.nodaK = (p, x, hc, o) => { HOOK.noda(p, x, hc, o); HOOK.berkaca(p, x, hc, o); }; HOOK.nodaA = (p, x, hc, o) => { HOOK.noda(p, x, hc, o); HOOK.alir(p, x, hc, o); };
/** sekop tukang */
HOOK.sekop = (p, x, y, s, o) => withT(p, x, y, o.sk ?? 24, 1, 1, () => { p.stroke([[x, y - 150], [x, y + 190]], 24); p.stroke([[x, y - 150], [x, y + 190]], 11, "#b5763f"); p.stroke([[x - 26, y - 152], [x + 26, y - 152]], 22); p.stroke([[x - 26, y - 152], [x + 26, y - 152]], 9, "#b5763f"); p.poly([[x - 46, y + 180], [x + 46, y + 180], ...curve([x + 46, y + 250], [x, y + 312], [x - 46, y + 250], 9)], "#aeb9cc", 11); if (o.isiS !== 0) p.poly([...ellPts(x, y + 226, 40, 26, 180, 360), [x + 40, y + 240], [x - 40, y + 240]], "#b9b8c4", 8); });
/** seragam SD */
HOOK.sdB = (p, x) => { p.poly([[x - 16, 486], [x + 16, 486], [x + 24, 610], [x, 640], [x - 24, 610]], "#e2473f", 8); p.stroke([[x, 640], [x, 790]], 5, "#c9c4d6"); for (const s of [-1, 1]) { p.poly([[x, 494], [x + s * 56, 470], [x + s * 48, 516]], "#ffffff", 7); p.stroke([[x + s * 78, 480], [x + s * 86, 800]], 22); p.stroke([[x + s * 78, 480], [x + s * 86, 800]], 10, "#3b5fb0"); } };
HOOK.celanaSD = (p, x) => { for (const s of [-1, 1]) p.poly([[x, 716], [x + s * 92, 716], [x + s * 88, 850], [x + s * 8, 850]], "#e2473f", 10); };
HOOK.daster = (p, x) => { for (const [a, b, c] of [[-60, 540, 0], [30, 580, 1], [-20, 650, 1], [70, 690, 0], [-76, 710, 1], [10, 750, 0]]) for (let i = 0; i < 5; i++) p.ell(x + a + 13 * Math.cos(i * 1.257), b + 13 * Math.sin(i * 1.257), 9, 9, c ? "#fff6e6" : "#ffcf4a", 0); };
/** kabut bau hijau tipis, bergerak naik */
export const kabutH = (p, o = {}) => { const g = p.g, t = o.t || 0; g.save(); [[260, 700, 190, 0.3], [500, 760, 240, 0.34], [740, 690, 190, 0.3], [380, 520, 150, 0.2], [640, 480, 140, 0.18], [500, 320, 110, 0.12]].forEach(([x0, y0, r, a], i) => { const x = x0 + 34 * Math.sin(t * 0.9 + i * 1.7), y = y0 + 26 * Math.sin(t * 0.7 + i * 2.3), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(150,205,60,${a * 1.5})`); q.addColorStop(1, "rgba(150,205,60,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); g.restore(); for (const [x, y, l, k] of [[250, 640, 9, 0], [760, 600, 10, 2.1], [560, 360, 8, 4.2]]) { const q = []; for (let i = 0; i <= 22; i++) q.push([x + 26 * Math.sin(i * 0.52 - t * 3 + k) + 12 * Math.sin(t * 0.8 + k), y - i * l - 14 * Math.sin(t * 1.1 + k)]); p.stroke(q, 15, "rgba(160,205,70,.55)"); } };
/** efek putar balik */
export const fxRewind = (p, o = {}) => { const g = p.g, k = o.k || 0; g.fillStyle = "rgba(40,60,120,.28)"; g.fillRect(0, 0, 1000, 1000); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + rnd(4 + k, i) * 0.4})`; g.fillRect(rnd(5 + k, i) * 700, rnd(6 + k, i) * 1000, 160 + rnd(7 + k, i) * 460, 2 + rnd(8 + k, i) * 6); } for (const y0 of [250, 640]) { const y = (y0 + k * 97) % 1000; g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, y, 1000, 26); g.fillStyle = "rgba(20,16,50,.4)"; g.fillRect(0, y + 26, 1000, 12); } const d = -12 * (k % 3); for (const x of [430, 560]) p.poly([[x + 62 + d, 432], [x + 62 + d, 568], [x - 52 + d, 500]], "#ffffff", 16); };
/** lumpur cokelat memenuhi layar; t = lama menetes, y0 = tepi atas yang turun (0 = penuh) */
export const fxLumpur = (p, o = {}) => { const g = p.g, C = "#74481a", t = o.t || 0, y0 = o.y0 || 0; g.fillStyle = C; g.fillRect(-20, -20, 1040, 1040); for (const [x, y, r, c] of [[300, 260, 200, "#8a5a26"], [700, 420, 240, "#875524"], [420, 700, 220, "#7f4f20"], [760, 820, 170, "#8a5a26"], [240, 520, 120, "#93622c"]]) p.ell(x, y + t * 60, r, r * 0.62, c, 0, 0, 360, -24); for (let i = 0; i < 26; i++) { const x = rnd(3, i) * 1000, y = rnd(4, i) * 900 - 120, l = 40 + rnd(5, i) * 120 + t * (120 + rnd(6, i) * 260); p.stroke([[x, y], [x, y + l]], 15, "#5a3610"); p.ell(x, y + l, 13, 17, "#5a3610", 0); } for (let i = 0; i < 34; i++) p.ell(rnd(8, i) * 1000, rnd(9, i) * 1000 + t * 90 * rnd(1, i), 6 + rnd(2, i) * 20, 6 + rnd(2, i) * 16, i % 3 ? "#a8733a" : "#5a3610", 0);
  if (y0 > 0) { const q = [[-40, -40]]; for (let i = 0; i <= 40; i++) { const x = -20 + i * 26, i0 = Math.floor(i / 4), fr = (i % 4) / 4, es = fr * fr * (3 - 2 * fr), b = rnd(12, i0) * (1 - es) + rnd(12, i0 + 1) * es; q.push([x, y0 * (0.72 + 0.62 * b) + 26 * Math.sin(i * 1.1) ]); } q.push([1040, -40]); g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore(); p.stroke(q.slice(1, -1), 13); } };
export const byurT = (p, o = {}) => { const t = o.u ?? 9; [..."BYUUR!"].forEach((ch, i) => { const d = (t - i * 0.03) / 0.16, a = d <= 0 ? 0 : d >= 1 ? 1 : 1 + 2.9 * (d - 1) ** 3 + 1.9 * (d - 1) ** 2; if (a < 0.05) return; const w = Math.exp(-t * 4) * Math.sin(t * 26 + i), u = (i - 2.5) * 158, y = 500 + (i % 2 ? 26 : -22) - 30 * w; for (const [lw, c, d] of [[76, "#2a1604", 10], [58, INK, 0], [0, "#ffffff", 0]]) txt(p, ch, 500 + u + d, y + d * 1.6, 250 * a, c, (i - 2.5) * 5 + 5 * w, lw * Math.min(1, a)); }); };
/** spion truk: muka sopir terpantul di kaca */
export const spion = (p, o = {}) => { const g = p.g; p.stroke([[-40, 300], [230, 340]], 60); p.stroke([[-40, 300], [230, 340]], 34, "#3a3550"); p.stroke([[-40, 760], [230, 700]], 60); p.stroke([[-40, 760], [230, 700]], 34, "#3a3550"); p.poly(rrect(200, 90, 860, 930, 120), "#2b2440", 24); const k = rrect(254, 146, 806, 874, 84); p.poly(k, "#bfe3f0", 0); p.clip(k, () => { p.poly([[254, 560], [806, 520], [806, 900], [254, 900]], "#e2645a", 0); withT(p, 500, 414, o.r || 0, 1.62, 1.62, () => man(p, { ...o.m, tk: 1 }), 34, 96); p.poly([[300, 146], [420, 146], [254, 420], [254, 220]], "rgba(255,255,255,.35)", 0); p.poly([[470, 146], [520, 146], [254, 580], [254, 500]], "rgba(255,255,255,.28)", 0); }); p.poly(k, null, 18); };
/** dua tangan warga memegang kerucut */
export const tanganC = (p, o = {}) => { for (const s of [-1, 1]) { const c = s < 0 ? "#e2a878" : "#c98a5e", b = s < 0 ? "#5aa9d6" : "#ef8fae"; limb(p, [500 + s * 700, 60], null, [500 + s * 380, 380], 92, b, 14); limb(p, [500 + s * 380, 380], null, [500 + s * 350, 412], 104, "#fff6e6", 14); limb(p, [500 + s * 344, 420], null, [500 + s * 268, 500], 58, c, 13); p.poly(blobPts(500 + s * 240, 520, { a: 48, b: 42, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: s * 0.6, noise: 0.01, seed: 3 }), c, 13); for (let i = 0; i < 4; i++) { const y = 496 + i * 21; p.stroke([[500 + s * 232, y], [500 + s * 178, y + 5]], 33); p.stroke([[500 + s * 232, y], [500 + s * 178, y + 5]], 19, c); } } };
/** debu putar balik */
export const fxDebu = (p) => { for (const [x, y, r] of [[300, 860, 100], [440, 800, 84], [600, 870, 110], [730, 820, 76], [520, 720, 60]]) p.ell(x, y, r, r * 0.76, "rgba(255,246,226,.92)", 14, 0, 360); };
/** celana kolor + kaki telanjang bersandal jepit */
HOOK.sandalJ = (p, x, o) => { const up = (s) => (o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54), K = o.skin || "#e8b488", G_ = "#2fa35a"; for (const s of [-1, 1]) { const u = x + s * 50, v = 978 - up(s); p.poly(rrect(u - 48, v - 14, u + 48, v + 4, 8), "#fff6e6", 9); p.stroke([[u - 42, v + 1], [u + 42, v + 1]], 6, G_); p.poly([...curve([u - 38, v - 14], [u - 38, v - 52], [u - 14, v - 66], 8), ...curve([u + 14, v - 66], [u + 38, v - 52], [u + 38, v - 14], 8)], K, 10); [[-27, 13], [-8, 10], [9, 9.5], [25, 9]].forEach(([a, r]) => p.ell(u + (s > 0 ? a : -a), v - 18, r, r, K, 6)); const t = u + (s > 0 ? -17 : 17); for (const [w, c] of [[19, INK], [10, G_]]) { p.stroke(curve([t, v - 22], [u - 22, v - 40], [u - 36, v - 40], 7), w, c); p.stroke(curve([t, v - 22], [u + 18, v - 44], [u + 36, v - 40], 7), w, c); } } for (const s of [-1, 1]) p.poly([[x, 716], [x + s * 94, 716], [x + s * 90, 852], [x + s * 8, 852]], "#4a6fa8", 10); for (const s of [-1, 1]) p.stroke([[x + s * 12, 834], [x + s * 86, 834]], 6, "#dfe9f7"); };
/** tetesan kecil (air mata, lumpur, semen) */
export const tetes = (p, o = {}) => { const C = o.c || "#8fdcff"; p.poly([[500, 260], ...ellPts(500, 560, 170, 180, -28, 208)], C, 46); p.ell(440, 600, 34, 52, "rgba(255,255,255,.75)", 0); };
/** garis kecepatan sejajar */
export const garisL = (p, o = {}) => { const k = o.k || 0; for (let i = 0; i < 12; i++) { const y = 60 + i * 78 + rnd(2 + k, i) * 50, x = rnd(3 + k, i) * 620, l = 180 + rnd(4 + k, i) * 380; p.stroke([[x, y], [x + l, y]], 5 + rnd(5, i) * 9, "rgba(255,255,255,.8)"); } };
/** tulisan bunyi pendek (KREK!, PLOK!, TUK!) */
export const bunyiT = (p, o = {}) => { const t = o.t || "KREK!", n = t.length, u = o.u ?? 9; for (const [lw, c, dx] of [[78, "#1a0b2b", 8], [60, INK, 0], [0, o.c || "#ffffff", 0]]) [...t].forEach((ch, i) => { const d = (u - i * 0.02) / 0.13, a = d <= 0 ? 0 : d >= 1 ? 1 : 1 + 2.9 * (d - 1) ** 3 + 1.9 * (d - 1) ** 2; if (a < 0.05) return; txt(p, ch, 500 + (i - (n - 1) / 2) * 168 + dx, 500 + (i % 2 ? 24 : -20) + dx * 1.6, 262 * a, c, (i - (n - 1) / 2) * 6, lw * Math.min(1, a)); }); };
// 07-excavation.js: pemeran "Galian": ekspresi kepo, tangan di belakang, seragam, balon ucapan, properti tangan
// ===== Pemeran "Galian" (di atas toonbase + cast + kembung + kucing + burung + hihu) =====
Object.assign(FACE, { kepo: { eye: ["shock", "shock"], brow: [-7, -8], mouth: "o" }, fokus: { eye: ["dot", "dot"], brow: [3, -4], mouth: "dash" }, kagum: { eye: ["shock", "shock"], brow: [-9, -8], mouth: "o" }, santai: { eye: ["happy", "happy"], brow: [-4, -4], mouth: "smile" }, bingung: { eye: ["dot", "small"], brow: [-8, 3], mouth: "wave" }, ngangguk: { eye: ["lid", "lid"], brow: [-4, -5], mouth: "smirk" } });
/** tangan di belakang: tampak depan (hilang di balik badan) dan tampak belakang (saling pegang di pinggang) */
Object.assign(MP, { blk: [40, 92, -64, 132], blkB: [44, 88, -72, 128, 1], tongkrong: [44, 84, -10, 128], pegangEs: [60, 78, 34, 44], bawa: [40, 96, -30, 92, 1], tunjukA: [66, 6, 150, -60], garuk: [92, 6, 34, -140], nunjukL: [60, 40, 132, 100] });
/** kaos "LIBUR" */
HOOK.kaosL = (p, x, o) => { if (o.back) { p.stroke(curve([x - 30, 502], [x, 514], [x + 30, 502], 6), 6, "rgba(40,16,70,.55)"); return; } p.poly([[x - 34, 480], [x + 34, 480], ...curve([x + 34, 486], [x, 536], [x - 34, 486], 8)], mul(o.cloth, [0.74, 0.7, 0.8]), 7); txt(p, "LIBUR", x + 2, 640, 62, "#fff6e2", -4, 0); p.stroke(curve([x - 58, 684], [x, 692], [x + 60, 676], 7), 8, "#ffd23a"); };
HOOK.kolor = (p, x, o) => { for (const s of [-1, 1]) { p.poly([[x, 716], [x + s * 92, 716], [x + s * 88, 846], [x + s * 8, 846]], "#3d6fb8", 10); p.stroke([[x + s * 78, 724], [x + s * 76, 838]], 9, "#ffffff"); } HOOK.sandalJ(p, x, o); if (o.back || 1) for (const s of [-1, 1]) p.poly([[x, 716], [x + s * 92, 716], [x + s * 88, 846], [x + s * 8, 846]], "#3d6fb8", 10); for (const s of [-1, 1]) p.stroke([[x + s * 78, 724], [x + s * 76, 838]], 9, "#ffffff"); };
/** es teh plastik + sedotan */
HOOK.esTeh = (p, x, y, s, o) => withT(p, x, y, (o.es ?? 6) * s, 1, 1, () => { p.stroke([[x - 16, y], [x - 26, y + 44]], 9); p.stroke([[x + 16, y], [x + 26, y + 44]], 9); p.stroke([[x + 8, y + 90], [x + 30, y - 34]], 17); p.stroke([[x + 8, y + 90], [x + 30, y - 34]], 9, "#ff5a6a"); const b = [[x - 26, y + 42], [x + 26, y + 42], ...curve([x + 40, y + 70], [x + 58, y + 130], [x + 30, y + 168], 8), ...curve([x + 22, y + 176], [x, y + 180], [x - 22, y + 176], 6), ...curve([x - 30, y + 168], [x - 58, y + 130], [x - 40, y + 70], 8)]; p.poly(b, "#e8f4f6", 10); p.clip(b, () => { p.poly([[x - 70, y + 78], [x + 70, y + 72], [x + 70, y + 200], [x - 70, y + 200]], "#c4682c", 0); for (const [a, c, r] of [[-16, 96, 12], [14, 108, -10], [-4, 128, 30], [22, 142, 8]]) p.poly(rotPts([[x + a - 13, y + c - 13], [x + a + 13, y + c - 13], [x + a + 13, y + c + 13], [x + a - 13, y + c + 13]], R2(r), x + a, y + c), "rgba(255,232,196,.75)", 4); p.stroke([[x - 34, y + 74], [x - 40, y + 140]], 8, "rgba(255,255,255,.7)"); }); });
/** pakaian */
HOOK.jaketM = (p, x, o) => { const c = "#fff6e6"; p.poly([[x - 140, 588], [x + 140, 588], [x + 140, 616], [x - 140, 616]], c, 7); if (o.back) return; p.stroke([[x, 500], [x, 780]], 8); for (const s of [-1, 1]) p.poly([[x, 500], [x + s * 44, 482], [x + s * 38, 536]], mul(o.cloth, [0.7, 0.66, 0.74]), 7); };
HOOK.kemejaS = (p, x, o) => { if (o.back) { p.stroke([[x - 60, 510], [x + 60, 510]], 5, "#b9c2d6"); return; } p.stroke([[x, 520], [x, 780]], 5, "#b9c2d6"); p.poly(rrect(x + 34, 590, x + 78, 640, 5), "#eef2fa", 6); p.stroke([[x + 48, 580], [x + 48, 610]], 9, "#3f6fc4"); };
HOOK.seragamB = (p, x, o) => { if (o.back) { p.poly([[x - 60, 486], [x + 60, 486], [x + 40, 560], [x - 40, 560]], "#ffffff", 7); return; } p.stroke([[x, 520], [x, 780]], 5, "#4f7fae"); for (const s of [-1, 1]) p.poly([[x, 520], [x + s * 50, 486], [x + s * 44, 540]], "#bcdcf4", 7); p.poly(rrect(x + 30, 592, x + 80, 616, 4), "#ffd23a", 6); };
/** handuk kecil di leher sopir bus */
HOOK.handuk = (p, x, o) => { const T_ = "#ffffff"; if (o.back) { p.poly([...curve([x - 84, 498], [x, 470], [x + 84, 498], 10), ...curve([x + 80, 540], [x, 516], [x - 80, 540], 10)], T_, 9); return; } for (const s of [-1, 1]) p.poly([[x + s * 26, 484], [x + s * 78, 494], [x + s * 74, 640], [x + s * 32, 640]], T_, 9); for (const s of [-1, 1]) p.stroke([[x + s * 34, 616], [x + s * 72, 616]], 8, "#e2473f"); };
HOOK.rompiK = (p, x, o) => { const c = "#d8452e"; if (o.back) { p.poly([[x - 140, 470], [x + 140, 470], [x + 140, 800], [x - 140, 800]], c, 0); txt(p, "PAKET", x, 622, 56, "#fff6e2", 0, 0); return; } for (const s of [-1, 1]) p.poly([[x + s * 70, 470], [x + s * 24, 470], [x + s * 28, 800], [x + s * 140, 800], [x + s * 140, 640], [x + s * 96, 560]], c, 8); };
HOOK.singlet = (p, x, o) => { for (const s of [-1, 1]) p.poly([[x + s * 140, 440], [x + s * 46, 440], ...curve([x + s * 56, 520], [x + s * 66, 590], [x + s * 140, 620], 8)], o.skin, 8); if (!o.back) p.poly([[x - 40, 440], [x + 40, 440], ...curve([x + 40, 500], [x, 566], [x - 40, 500], 8)], o.skin, 8); };
HOOK.sarung = (p, x, o) => { const q = [[x - 98, 704], [x + 98, 704], ...curve([x + 100, 760], [x + 106, 860], [x + 92, 932], 8), ...curve([x + 60, 944], [x, 950], [x - 92, 932], 8), ...curve([x - 106, 860], [x - 100, 760], [x - 98, 704], 6)]; p.gradFill(q, "#2f8f6a", "#1f5f52", DEF_LIGHT); p.clip(q, () => { for (let i = -3; i <= 3; i++) p.stroke([[x + i * 32, 700], [x + i * 35, 950]], 8, "rgba(255,240,190,.75)"); for (let j = 0; j < 7; j++) p.stroke([[x - 120, 730 + j * 34], [x + 120, 730 + j * 34]], 8, "rgba(255,240,190,.75)"); p.poly([[x + 6, 700], [x + 44, 700], [x + 58, 960], [x + 2, 960]], "rgba(14,50,46,.35)", 0); }); p.poly(q, null, 11); p.poly([[x - 98, 700], [x + 98, 700], [x + 98, 728], [x - 98, 728]], "#1f5f52", 9); };
HOOK.kardus = (p, x, y, s, o) => { const X = x - s * 54; p.poly(rrect(X - 82, y - 78, X + 82, y + 54, 6), "#d8a468", 11); p.poly([[X - 20, y - 78], [X + 20, y - 78], [X + 20, y + 54], [X - 20, y + 54]], "#f0d29a", 6); p.stroke([[X + 34, y + 20], [X + 66, y + 20]], 7, "#7a4a24"); p.stroke([[X + 34, y + 36], [X + 60, y + 36]], 7, "#7a4a24"); };
HOOK.kopi = (p, x, y, s) => { p.poly([[x - 24, y - 40], [x + 24, y - 40], [x + 18, y + 14], [x - 18, y + 14]], "#f4efe4", 9); p.poly([[x - 21, y - 32], [x + 21, y - 32], [x + 19, y - 14], [x - 19, y - 14]], "#5a3018", 0); };
HOOK.kunciS = (p, x, y, s) => { p.arc(x, y + 18, 13, 13, 0, 360, 9, "#ffd23a"); };
/** antena naluri: gelombang di atas kepala */
export const naluri = (p, o = {}) => { const k = o.k ?? 1; for (const [r, w] of [[120, 30], [215, 26], [310, 22]]) if (r < 340 * k) for (const [lw, c] of [[w + 22, INK], [w, o.c || "#ffd23a"]]) { p.arc(500, 760, r, r, 212, 328, lw, c); } p.ell(500, 760, 44, 44, "#ff5a4a", 16); };
/** balon ucapan bersudut bulat: badan dan ekor satu garis; kata ke-0..n diucapkan jadi merah. Baris yang terlalu panjang mengecilkan hurufnya, tidak terpotong */
export const balon = (p, o = {}) => {
  const g = p.g, L = (o.t || "").split("\n"), f = Math.max(-1.4, Math.min(1.4, o.f ?? 1)), y = 440;
  const lebar = (n) => { g.font = `${n}px Fredoka`; return Math.max(...L.map((l) => g.measureText(l).width)); };
  let z = o.z || 96; while (z > 40 && lebar(z) > 800) z -= 2;
  const h = L.length * z * 0.58 + 40, r = Math.min(64, h), w = Math.max(lebar(z) / 2 + 62, r + 60), T = y - h, B = y + h, K = 500 - w, R = 500 + w;
  const e = 500 + Math.max(r + 48 - w, Math.min(w - r - 48, f * 34)), u = e + f * 82;
  const jalur = () => {
    g.beginPath(); g.moveTo(K + r, T); g.lineTo(R - r, T); g.arcTo(R, T, R, T + r, r); g.lineTo(R, B - r); g.arcTo(R, B, R - r, B, r);
    g.lineTo(e + 44, B); g.bezierCurveTo(e + 40, B + 44, e + f * 40 + 18, B + 84, u, B + 114); g.bezierCurveTo(e + f * 22 - 18, B + 88, e - 38, B + 50, e - 44, B);
    g.lineTo(K + r, B); g.arcTo(K, B, K, B - r, r); g.lineTo(K, T + r); g.arcTo(K, T, K + r, T, r); g.closePath();
  };
  g.save(); g.lineJoin = "round"; jalur(); g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = INK; g.lineWidth = 20; g.stroke();
  g.textBaseline = "middle"; g.textAlign = "left"; let n = 0;
  L.forEach((l, i) => { let x = 500 - g.measureText(l).width / 2; for (const q of l.split(" ")) { g.fillStyle = n < (o.n ?? 99) ? "#e2303a" : "#1c1722"; g.fillText(q, x, y + (i - (L.length - 1) / 2) * z * 1.14 + z * 0.04); x += g.measureText(q + " ").width; n++; } });
  g.restore();
};
/** ayam mengorek tanah */
export const ayam = (p, o = {}) => withT(p, 330, 960, 0, 0.84, 0.84, () => ayam0(p, o));
const ayam0 = (p, o = {}) => { const C = "#c9682c", k = o.k || 0; p.stroke([[560, 880], [560, 960]], 22); p.stroke([[560, 880], [560, 960]], 11, "#f2a52e"); p.stroke([[470, 880], [430 - k * 40, 950 - k * 30]], 22); p.stroke([[470, 880], [430 - k * 40, 950 - k * 30]], 11, "#f2a52e"); for (const [a, b] of [[560, 960], [430 - k * 40, 950 - k * 30]]) for (const d of [-30, 0, 30]) { p.stroke([[a, b], [a - 26 + d * 0.6, b + 16]], 18); p.stroke([[a, b], [a - 26 + d * 0.6, b + 16]], 9, "#f2a52e"); }
  for (const [a, b, l] of [[-24, "#2f6f5a", 200], [-44, "#1f4f4a", 230], [-66, "#3f8a62", 200]]) { const r = R2(a), q = curve([680, 760], [760 + l * 0.3, 700 + 60 * Math.sin(r)], [690 + l * Math.cos(r), 760 + l * Math.sin(r)], 12); p.stroke(q, 58); p.stroke(q, 36, b); }
  const b = blobPts(540, 770, { a: 190, b: 130, nTop: 2, nBot: 2.4, egg: 0.05, asym: 0, rot: 0.12, noise: 0.01, seed: 4 }); p.gradFill(b, C, "#8a3a1c", DEF_LIGHT); p.poly(b, null, 13); p.poly([...curve([470, 720], [600, 700], [690, 780], 10), ...curve([690, 790], [580, 860], [480, 800], 10)], "#a84a20", 10);
  withT(p, 420, 700, o.hd ?? 18, 1, 1, () => { p.poly([[450, 760], [360, 740], [330, 600], [410, 570], [500, 680]], "#e08a3a", 12); p.poly([[356, 566], [340, 510], [372, 534], [388, 492], [406, 536], [436, 512], [420, 572]], "#e2303a", 9); p.ell(376, 610, 62, 58, "#e08a3a", 12); p.poly([[322, 604], [262, 626], [322, 642]], "#ffc93a", 10); p.poly([[330, 648], [318, 700], [350, 690], [352, 652]], "#e2303a", 8); p.dot(360, 602, 11); }); };
/** gelembung tanya kecil di atas kepala banyak orang */
export const tanya3 = (p, o = {}) => { for (const [x, y, z, r] of [[300, 560, 230, -14], [520, 420, 320, 4], [740, 580, 230, 16]]) for (const [lw, c] of [[54, INK], [0, "#ffd23a"]]) txt(p, "?", x, y, z, c, r, lw); };
HOOK.sbus = (p, x, o) => { HOOK.seragamB(p, x, o); HOOK.handuk(p, x, o); };
/** konfeti */
export const konfeti = (p, o = {}) => { for (let i = 0; i < 60; i++) { const x = rnd(2 + 7 * (o.k || 0), i) * 1000, y = rnd(3 + 7 * (o.k || 0), i) * 1000; if (Math.abs(x - 500) < 215 && y > 360) continue; p.poly(rotPts([[x - 13, y - 8], [x + 13, y - 8], [x + 13, y + 8], [x - 13, y + 8]], rnd(4, i) * 6, x, y), ["#ff5a6a", "#ffd23a", "#4ac0ff", "#7ae07a", "#c08aff"][i % 5], 6); } };
/** asap ban */
export const asapB = (p) => { for (const [x, y, r, a] of [[300, 860, 120, 0.8], [450, 790, 150, 0.75], [620, 850, 130, 0.7], [760, 800, 100, 0.55], [540, 680, 110, 0.5], [860, 870, 80, 0.45]]) { const g = p.g, q = g.createRadialGradient(x - r * 0.2, y - r * 0.3, 0, x, y, r); q.addColorStop(0, `rgba(250,246,240,${a})`); q.addColorStop(0.6, `rgba(225,220,216,${a * 0.75})`); q.addColorStop(1, "rgba(215,210,208,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
/** nada pengingat pintu */
export const nada = (p) => { for (const [x, y, k] of [[360, 560, 1], [600, 400, 1.25], [780, 600, 0.9]]) withT(p, x, y, 8 * k, k, k, () => { p.stroke([[x + 26, y], [x + 26, y - 130], [x + 86, y - 110]], 34); p.ell(x, y, 40, 30, "#ffd23a", 16); p.stroke([[x + 26, y], [x + 26, y - 130], [x + 86, y - 110]], 14, "#ffd23a"); }); };
export const daunJ = (p, o = {}) => { p.poly([...curve([500, 260], [720, 440], [500, 740], 12), ...curve([500, 740], [280, 440], [500, 260], 12)], o.c || "#d8a43a", 30); p.stroke([[500, 300], [500, 800]], 18, "#8a5a24"); };

{ const s0 = HOOK.sandalJ; HOOK.sandalJ = (p, x, o) => { if (!o.back) return s0(p, x, o); const K = o.skin || "#e8b488", G_ = "#2fa35a", up = (s) => (o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54); for (const s of [-1, 1]) { const u = x + s * 50, v = 978 - up(s); p.poly(rrect(u - 44, v - 14, u + 44, v + 4, 8), "#fff6e6", 9); p.stroke([[u - 38, v + 1], [u + 38, v + 1]], 6, G_); p.poly([...curve([u - 33, v - 14], [u - 38, v - 50], [u - 22, v - 70], 8), ...curve([u + 22, v - 70], [u + 38, v - 50], [u + 33, v - 14], 8)], K, 10); p.stroke(curve([u - 18, v - 40], [u, v - 30], [u + 18, v - 40], 6), 5, mul(K, [0.72, 0.62, 0.6])); } }; }
/** tulisan bunyi yang selalu muat di kartunya */
export const bunyiM = (p, o = {}) => { const k = Math.min(1, 900 / ((o.t || "").length * 168)); withT(p, 500, 500, 0, k, k, () => bunyiT(p, o)); };
/** kerikil jatuh */
export const kerikil = (p, o = {}) => { const q = [...Array(9)].map((_, i) => { const a = i / 9 * 6.283, r = 300 * (0.8 + 0.35 * rnd(o.k || 1, i)); return [500 + r * Math.cos(a), 500 + r * 0.82 * Math.sin(a)]; }); p.gradFill(q, "#b98a62", "#6d4a34", DEF_LIGHT); p.poly(q, null, 44); };
/** lengan menunjuk dari luar layar (menunjuk ke kanan) */
export const jari = (p, o = {}) => withT(p, 500, 500, o.r || 0, 1, 1, () => { const K = o.skin || "#d99a6c", C = o.c || "#d8403a", w = 24; p.poly(rrect(-260, 410, 500, 590, 40), C, w); p.poly(rrect(440, 396, 530, 604, 26), o.m || mul(C, [0.76, 0.72, 0.8]), w); p.poly(rrect(640, 432, 930, 506, 37), K, w); p.poly([...ellPts(620, 506, 112, 100, 0, 360)], K, w); p.poly(rrect(640, 440, 900, 498, 28), K, 0); for (const y of [520, 556]) p.stroke(curve([648, y], [700, y - 4], [716, y + 14], 6), 14); p.poly(rotPts(rrect(560, 372, 690, 432, 30), -0.35, 620, 402), K, w); });

/** satu nada */
export const nada1 = (p, o = {}) => withT(p, 500, 500, 0, 2.6, 2.6, () => { const x = 480, y = 560; p.stroke([[x + 26, y], [x + 26, y - 130], [x + 86, y - 110]], 34); p.ell(x, y, 40, 30, o.c || "#ffd23a", 16); p.stroke([[x + 26, y], [x + 26, y - 130], [x + 86, y - 110]], 14, o.c || "#ffd23a"); });
// 08-hair.js: cara baru menggambar rambut + motif kaos. Pakai ini untuk tokoh utama
// ===== Rambut "Kamu": massa menutup seluruh batok kepala + gumpalan mengikuti arah tumbuh dari pusar =====
// lok: satu gumpal rambut. akar (x0,y0) -> ujung (x1,y1), w = setengah lebar, b = lengkung
const lok = (x0, y0, x1, y1, w, b = 0, k = 1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, cx = (x0 + x1) / 2 + nx * b, cy = (y0 + y1) / 2 + ny * b, L = [], R = [], M = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = (1 - t) * (1 - t), c = 2 * t * (1 - t), d = t * t, px = a * x0 + c * cx + d * x1, py = a * y0 + c * cy + d * y1, tx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), q = Math.hypot(tx, ty) || 1, h = w * (0.72 + 0.28 * Math.sin(Math.min(1, t * 2.2) * 1.57)) * Math.pow(1 - Math.pow(t, 2.1 * k), 0.8); M.push([px, py]); L.push([px - ty / q * h, py + tx / q * h]); R.push([px + ty / q * h, py - tx / q * h]); } return { P: [...L, ...R.reverse()], L, R: R.reverse(), M, w }; };
/** gambar sekumpulan gumpal jadi satu siluet: garis luar tebal di belakang, sekat tipis di dalam, kilap mengikuti arah */
const rambutG = (p, x, y, dasar, loks, C, o = {}) => { const g = p.g, gl = mul(C, [0.62, 0.58, 0.7]), C0 = C, tr0 = o.kilap || mix(C, "#ffffff", 0.17), sk0 = o.sekat || mul(C, [0.5, 0.45, 0.55]), kx = o.kx || 1, ky = o.ky || 1, T_ = (q) => q.map(([a, b]) => [x + a * kx, y + b * (b < 0 ? ky : 1)]), D = dasar.map(T_), K = loks.map((l) => ({ P: T_(l.P), L: T_(l.L), R: T_(l.R), M: T_(l.M), w: l.w, c: l.c }));
  for (const d of D) p.poly(d, INK, 22); for (const k of K) p.poly(k.P, INK, 22);
  for (const d of D) p.gradFill(d, mix(C, "#ffffff", 0.05), gl, DEF_LIGHT);
  for (const k of K) { const C = k.c || C0, tr = k.c ? mix(C, "#ffffff", 0.3) : tr0, sk = k.c ? mul(C, [0.62, 0.52, 0.5]) : sk0; p.poly(k.P, C, 0); const n = k.M.length, a = k.M[2], b = k.M[n - 1], gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, k.c ? C0 : mul(C, [0.8, 0.78, 0.84])); if (k.c) gr.addColorStop(0.2, mix(C0, C, 0.5)); gr.addColorStop(0.45, mix(C, "#ffffff", 0.07)); gr.addColorStop(1, mul(C, [0.86, 0.84, 0.9])); g.fillStyle = gr; g.beginPath(); k.P.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath(); g.fill();
    const sL = k.L[8][1] + k.L[8][0] * 0.4 > k.R[8][1] + k.R[8][0] * 0.4 ? k.L : k.R, sT = sL === k.L ? k.R : k.L; p.stroke(sL.slice(3), 5, sk);
    if (k.w > 13 && !o.polos) { const h1 = [], h2 = []; for (let i = 4; i <= 11; i++) { const t = (i - 4) / 7, z = Math.sin(t * Math.PI) * 0.24; h1.push([sT[i][0] * 0.68 + k.M[i][0] * 0.32, sT[i][1] * 0.68 + k.M[i][1] * 0.32]); h2.push([sT[i][0] * (0.68 - z * 1.6) + k.M[i][0] * (0.32 + z * 1.6), sT[i][1] * (0.68 - z * 1.6) + k.M[i][1] * (0.32 + z * 1.6)]); } p.poly([...h1, ...h2.reverse()], tr, 0); } } };
const cermin = (L) => L.map((l) => l.map ? l : l);
const RB = {};
// A. acak natural: poni disapu ke samping, volume rata sampai cambang
RB.A = { c: "#33262e", kx: 0.93, ky: 0.97,
  depan: (f) => ({ d: [[...curve([-116, 24], [-150, -52], [-112, -112], 12), ...curve([-112, -112], [-60, -168], [14, -158], 12), ...curve([14, -158], [112, -152], [132, -66], 12), ...curve([132, -66], [138, -20], [116, 24], 8), [104, 22], ...curve([101, -6], [98, -42], [74, -58], 8), ...curve([74, -58], [0, -76], [-74, -56], 10), ...curve([-98, -42], [-102, -10], [-104, 22], 8)]],
    l: [lok(-60, -104, -146, 2, 25, 26), lok(76, -112, 146, -6, 25, -26), lok(-40, -126, -154, -58, 24, 30), lok(86, -126, 156, -70, 21, -20), lok(-10, -138, -124, -122, 25, 26), lok(50, -140, 122, -138, 22, -18), lok(-2, -140, -66, -170, 22, 8), lok(24, -140, 24, -182, 22, -14), lok(40, -140, 78, -170, 20, -10),
      lok(-52, -116, -112, -2, 21, 12), lok(88, -100, 116, 4, 18, -10), lok(74, -118, 102 + f, -34, 25, -20), lok(56, -128, 66 + f, -46, 27, -20), lok(42, -132, 20 + f, -42, 30, -20), lok(28, -136, -34 + f, -44, 31, -16), lok(14, -138, -92 + f, -30, 30, -4)] }),
  blk: () => ({ d: [[...curve([-112, 40], [-152, -52], [-112, -112], 12), ...curve([-112, -112], [-60, -168], [14, -158], 12), ...curve([14, -158], [112, -152], [132, -66], 12), ...curve([132, -66], [140, 0], [112, 40], 8), ...curve([100, 78], [0, 104], [-100, 78], 14)]],
    l: [lok(-60, -84, -146, 10, 25, 26), lok(66, -90, 146, 2, 25, -26), lok(-40, -116, -154, -52, 24, 30), lok(76, -116, 156, -62, 21, -20), lok(-10, -138, -124, -122, 25, 26), lok(50, -140, 122, -138, 22, -18), lok(-2, -140, -66, -170, 22, 8), lok(24, -140, 24, -182, 22, -14), lok(40, -140, 78, -170, 20, -10),
      lok(-76, 0, -92, 96, 20, 6), lok(76, 0, 92, 96, 20, -6), lok(-50, 10, -56, 108, 22, 6), lok(50, 10, 56, 108, 22, -6), lok(-16, 14, -20, 114, 22, 4), lok(18, 14, 20, 112, 22, -4),
      lok(-40, -60, -112, 44, 27, 20), lok(46, -66, 112, 42, 27, -22), lok(-24, -56, -72, 56, 28, 14), lok(36, -56, 74, 54, 28, -14), lok(-6, -58, -26, 62, 28, 8), lok(14, -60, 28, 62, 28, -8), lok(2, -86, -84, -20, 26, 22), lok(10, -90, 90, -30, 26, -24), lok(4, -92, 6, -8, 24, 10), lok(-16, -134, -96, -60, 27, 22), lok(26, -134, 100, -66, 26, -22), lok(-4, -142, -44, -38, 28, 16), lok(18, -142, 56, -42, 27, -16), lok(8, -146, 4, -28, 27, -8)] }) };
// B. belah tengah
RB.B = { c: "#2c2430", kx: 0.93, ky: 0.98,
  depan: (f) => ({ d: [[...curve([-118, 30], [-150, -52], [-108, -116], 12), ...curve([-108, -116], [-60, -164], [6, -152], 12), ...curve([6, -152], [84, -166], [112, -112], 12), ...curve([112, -112], [152, -52], [118, 30], 12), [104, 26], ...curve([104, -10], [96, -62], [8, -128], 14), ...curve([0, -128], [-96, -62], [-104, -10], 14), [-104, 26]]],
    l: [lok(-24, -134, -148, 8, 27, 58), lok(36, -134, 148, 4, 27, -58), lok(-8, -140, -128, 36, 28, 72), lok(22, -140, 128, 34, 28, -72), lok(0, -140, -112 + f, 12, 29, 58), lok(14, -140, 114 + f, 8, 29, -58), lok(3, -136, -88 + f, -18, 25, 40), lok(11, -136, 92 + f, -22, 25, -40), lok(-4, -148, -40, -170, 15, 8), lok(16, -148, 54, -168, 15, -8)] }),
  blk: () => ({ d: [[...curve([-112, 44], [-152, -52], [-108, -116], 12), ...curve([-108, -116], [-66, -162], [4, -162], 12), ...curve([4, -162], [78, -162], [112, -112], 12), ...curve([112, -112], [152, -52], [112, 44], 12), ...curve([100, 90], [0, 116], [-100, 90], 14)]],
    l: [lok(-70, 10, -88, 110, 24, 8), lok(70, 10, 88, 110, 24, -8), lok(-34, 20, -42, 124, 25, 6), lok(34, 20, 42, 124, 25, -6), lok(0, 24, 2, 128, 24, 4), lok(-30, -138, -148, 20, 28, 56), lok(38, -138, 148, 20, 28, -56), lok(-16, -146, -106, 58, 31, 52), lok(24, -146, 106, 58, 31, -52), lok(-6, -148, -60, 74, 31, 36), lok(16, -148, 62, 74, 31, -36), lok(5, -150, 2, 82, 31, 12)] }) };
// C. cepak: samping tipis, atas bertekstur maju ke depan
RB.C = { c: "#2f262c", tipis: 1,
  depan: (f) => ({ d: [[...curve([-106, -52], [-122, -96], [-78, -132], 10), ...curve([-78, -132], [0, -168], [80, -132], 12), ...curve([80, -132], [122, -96], [106, -52], 10), ...curve([84, -66], [0, -82], [-84, -66], 12)]],
    l: [lok(-68, -112, -114, -46, 20, 14), lok(72, -114, 114, -48, 20, -14), lok(-60, -124, -108, -112, 18, 14), lok(-24, -136, -62, -158, 19, 10), lok(12, -140, -14, -174, 19, 4), lok(42, -138, 40, -170, 19, -6), lok(68, -128, 92, -138, 18, -10),
      lok(-52, -122, -92 + f, -50, 23, 8), lok(72, -122, 96 + f, -54, 23, -14), lok(-24, -130, -62 + f, -44, 25, 6), lok(54, -130, 60 + f, -52, 24, -12), lok(2, -134, -26 + f, -50, 25, 2), lok(30, -136, 18 + f, -44, 26, -8)] }),
  blk: () => ({ d: [[...curve([-112, -30], [-126, -96], [-78, -132], 10), ...curve([-78, -132], [0, -168], [80, -132], 12), ...curve([80, -132], [126, -96], [112, -30], 10), ...curve([84, -4], [0, 10], [-84, -4], 12)]],
    l: [lok(-60, -124, -108, -112, 18, 14), lok(-24, -136, -62, -158, 19, 10), lok(12, -140, -14, -174, 19, 4), lok(42, -138, 40, -170, 19, -6), lok(68, -128, 92, -138, 18, -10), lok(-50, -84, -118, -24, 24, 18), lok(56, -84, 118, -26, 24, -18), lok(-32, -80, -86, 0, 25, 16), lok(40, -80, 86, 0, 25, -16), lok(-14, -78, -46, 10, 26, 10), lok(22, -78, 46, 10, 26, -10), lok(4, -78, 0, 14, 26, 5), lok(-6, -104, -88, -64, 24, 18), lok(14, -104, 92, -68, 24, -20), lok(-2, -112, -40, -44, 23, 12), lok(12, -112, 50, -46, 23, -12), lok(4, -116, 6, -50, 22, 6), lok(-20, -134, -96, -84, 25, 16), lok(28, -134, 100, -88, 25, -16), lok(-6, -140, -50, -66, 26, 12), lok(18, -140, 58, -68, 26, -12), lok(8, -144, 4, -60, 26, -6)] }) };
const tipisS = (p, x, hc, C, blk) => { const q = blobPts(x, hc, headBlob(3, 118, 0)); p.clip(q, () => { const g = p.g; for (const s of [-1, 1]) { const gr = g.createLinearGradient(0, hc - 80, 0, hc + 34); gr.addColorStop(0, mix(C, "#8a5f48", 0.12)); gr.addColorStop(0.55, mix(C, "#8a5f48", 0.45)); gr.addColorStop(1, "rgba(138,95,72,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(x + s * 150, hc - 120); g.lineTo(x + s * 70, hc - 120); g.lineTo(x + s * 88, hc - 62); g.quadraticCurveTo(x + s * 95, hc - 26, x + s * 104, hc + 34); g.lineTo(x + s * 150, hc + 34); g.fill(); } if (blk) { const gr = g.createLinearGradient(0, hc - 20, 0, hc + 92); gr.addColorStop(0, mix(C, "#8a5f48", 0.1)); gr.addColorStop(0.5, mix(C, "#8a5f48", 0.42)); gr.addColorStop(1, "rgba(138,95,72,0)"); g.fillStyle = gr; g.fillRect(x - 150, hc - 40, 300, 132); } }); };
// D. ikal: gumpal bulat berlapis dengan garis pusar
const ikalG = (p, x, y, B, C) => { const sk = mul(C, [0.5, 0.45, 0.52]), tr = mix(C, "#ffffff", 0.2); for (const [a, b, r] of B) p.ell(x + a, y + b, r, r * 0.94, INK, 22); for (const [a, b, r, d = 1] of B) { const e = ellPts(x + a, y + b, r, r * 0.94); p.gradFill(e, mix(C, "#ffffff", 0.08), mul(C, [0.66, 0.62, 0.74]), DEF_LIGHT); const Z = []; for (let i = 0; i <= 22; i++) { const t = i / 22, q = (d > 0 ? 200 : -20) + d * t * 400, k = r * (0.86 - 0.58 * t); Z.push([x + a + k * Math.cos(R2(q)), y + b + k * 0.94 * Math.sin(R2(q))]); } p.stroke(Z, 5, sk); p.arc(x + a, y + b, r * 0.66, r * 0.62, 205, 285, 6, tr); } };
RB.D = { c: "#35272b", ikal: 1, tipis: 1,
  depan: (f) => [[-104, -56, 26, 1], [106, -58, 26, -1], [-112, -92, 30, 1], [114, -94, 30, -1], [-84, -128, 32, -1], [88, -130, 32, 1], [-44, -150, 33, 1], [50, -152, 33, -1], [4, -160, 34, 1], [-70, -92, 31, 1], [74, -94, 31, -1], [-28, -112, 33, -1], [34, -114, 33, 1], [-84 + f, -60, 25, -1], [84 + f, -60, 24, 1], [-48 + f, -66, 26, 1], [50 + f, -68, 26, -1], [-8 + f, -72, 27, 1], [22 + f, -62, 22, -1]],
  blk: () => [[-106, -40, 27, 1], [108, -42, 27, -1], [-112, -84, 30, 1], [114, -86, 30, -1], [-84, -126, 32, -1], [88, -128, 32, 1], [-44, -150, 33, 1], [50, -152, 33, -1], [4, -160, 34, 1], [-86, 0, 28, 1], [88, 0, 28, -1], [-46, 18, 29, -1], [48, 18, 29, 1], [2, 24, 30, 1], [-66, -78, 34, 1], [70, -80, 34, -1], [-24, -112, 34, -1], [32, -114, 34, 1], [-56, -34, 32, -1], [58, -34, 32, 1], [2, -62, 35, 1], [-14, -14, 32, 1], [30, -10, 30, -1]] };
const telinga = (p, x, hc, e, o) => { p.ell(x + e * 116, hc + 15, 17, 24, o.skin, 9); if (!o.back) p.arc(x + e * 118, hc + 16, 8, 13, e > 0 ? 200 : -60, e > 0 ? 400 : 140, 4, mul(o.skin, [0.74, 0.6, 0.58])); };
/** bayangan rambut di dahi */
const bayangR = (p, x, hc, L) => p.clip(blobPts(x, hc, headBlob(3, 112, 0)), () => { for (const q of L) p.poly(q.map(([a, b]) => [x + a * 0.95 + 3, hc + b + 20]), "rgba(126,58,44,.20)", 0); });
HOOK.rambut = (p, x, hc, o) => { const s = RB[o.rb || "A"], f = (o.facing || 0) * 12; if (s.tipis) tipisS(p, x, hc, s.c); if (s.ikal) { bayangR(p, x, hc, s.depan(f).map(([a, b, r]) => ellPts(a, b - 8, r, r * 0.94))); ikalG(p, x, hc - 8, s.depan(f), s.c); for (const e of [-1, 1]) telinga(p, x, hc, e, o); return; } const q = s.depan(f); bayangR(p, x, hc, q.l.map((l) => l.P)); rambutG(p, x, hc, q.d, q.l, s.c, s); for (const e of [-1, 1]) { telinga(p, x, hc, e, o); } };
HOOK.rambutB = (p, x, hc, o) => { const s = RB[o.rb || "A"]; if (s.tipis) tipisS(p, x, hc, s.c, 1); if (s.ikal) { ikalG(p, x, hc - 4, s.blk(), s.c); for (const e of [-1, 1]) telinga(p, x, hc, e, o); return; } const q = s.blk(); rambutG(p, x, hc, q.d, q.l, s.c, s); for (const e of [-1, 1]) telinga(p, x, hc, e, o); };
// ===== motif kaos (menutup badan depan dan belakang) =====
const krah = (p, x, o, c) => { if (o.back) p.poly([[x - 40, 480], [x + 40, 480], ...curve([x + 40, 490], [x, 512], [x - 40, 490], 8)], c, 7); else p.poly([[x - 40, 480], [x + 40, 480], ...curve([x + 40, 488], [x, 540], [x - 40, 488], 8)], c, 7); };
HOOK.mGaris = (p, x, o) => { for (let i = 0; i < 6; i++) { const y = 556 + i * 40; p.stroke(curve([x - 130, y - 8], [x, y + 14], [x + 130, y - 8], 12), i % 2 ? 10 : 17, i % 2 ? "rgba(255,214,74,.95)" : "rgba(255,244,224,.92)"); } krah(p, x, o, mul(o.cloth, [0.66, 0.6, 0.76])); };
HOOK.mKawung = (p, x, o) => { const s = 46; for (let r = 0; r < 8; r++) for (let c = -3; c <= 3; c++) { const u = x + c * s, v = 500 + r * s; for (const [a, b, q] of [[-0.25, -0.25, 45], [0.25, -0.25, 135], [0.25, 0.25, 45], [-0.25, 0.25, 135]]) p.ell(u + a * s, v + b * s, 13.5, 7.6, "rgba(255,226,160,.92)", 0, 0, 360, q); p.dot(u, v, 3.4, "rgba(60,24,96,.9)"); p.dot(u + s / 2, v + s / 2, 4, "rgba(255,246,226,.85)"); } krah(p, x, o, mul(o.cloth, [0.66, 0.6, 0.76])); };
HOOK.mDaun = (p, x, o) => { const D = [[-62, 548, -30, 1], [36, 560, 40, 1.05], [-14, 622, 160, 0.95], [66, 640, -60, 0.95], [-74, 656, 70, 1], [16, 706, 20, 1.05], [-50, 742, -120, 0.9], [78, 738, 100, 0.95], [-96, 600, 10, 0.8], [98, 590, 200, 0.8]]; D.forEach(([a, b, r, k], i) => withT(p, x + a, b, r, k, k, () => { const X = x + a, c = i % 2 ? "#ffd86a" : "#f6ecd8"; p.poly([...curve([X, b - 34], [X + 24, b - 4], [X, b + 26], 10), ...curve([X, b + 26], [X - 24, b - 4], [X, b - 34], 10)], c, 0); p.stroke([[X, b - 26], [X, b + 40]], 4, "rgba(74,34,120,.9)"); for (const y of [-14, 0, 13]) for (const s of [-1, 1]) p.stroke([[X, b + y + 6], [X + s * 10, b + y - 4]], 3, "rgba(74,34,120,.7)"); })); krah(p, x, o, mul(o.cloth, [0.66, 0.6, 0.76])); };
HOOK.mPetak = (p, x, o) => { const g = p.g; for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(48,18,92,.38)"; g.fillRect(x - 140 + i * 40, 470, 18, 330); g.fillRect(x - 140, 492 + i * 40, 280, 18); g.fillStyle = "rgba(255,240,214,.75)"; g.fillRect(x - 113 + i * 40, 470, 4, 330); g.fillRect(x - 140, 519 + i * 40, 280, 4); } krah(p, x, o, "#fff3df"); };

FACE.ramah = { eye: ["dot", "dot"], brow: [-6, -6], mouth: "smile" };
/** motif diteruskan ke lengan */
const pita = (p, Q, t, l, w, c) => { const n = Q.length - 1, i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, a = Q[i], b = Q[i + 1], X = a[0] + (b[0] - a[0]) * k, Y = a[1] + (b[1] - a[1]) * k, dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, u = [dx / q, dy / q], v = [-u[1], u[0]]; if (c) p.poly([[-l, -w], [l, -w], [l, w], [-l, w]].map(([e, f]) => [X + u[0] * e + v[0] * f, Y + u[1] * e + v[1] * f]), c, 0); return [X, Y, Math.atan2(dy, dx) * 57.3]; };
const LENGAN = {
  mGaris: (p, Q) => { for (const [t, l, c] of [[0.26, 6.5, 0], [0.42, 4, 1], [0.58, 6.5, 0], [0.74, 4, 1]]) pita(p, Q, t, l, 16.4, c ? "rgba(255,214,74,.95)" : "rgba(255,244,224,.92)"); },
  mKawung: (p, Q) => { for (const t of [0.22, 0.42, 0.62, 0.82]) { const [X, Y, a] = pita(p, Q, t); for (const r of [45, 135, 225, 315]) p.ell(X + 8 * Math.cos(R2(r + a)), Y + 8 * Math.sin(R2(r + a)), 8.5, 4.6, "rgba(255,226,160,.92)", 0, 0, 360, r + a); } },
  mDaun: (p, Q) => { [0.3, 0.68].forEach((t, i) => { const [X, Y, a] = pita(p, Q, t); withT(p, X, Y, a + 60, 0.5, 0.5, () => { p.poly([...curve([X, Y - 28], [X + 24, Y], [X, Y + 28], 10), ...curve([X, Y + 28], [X - 24, Y], [X, Y - 28], 10)], i ? "#f6ecd8" : "#ffd86a", 0); p.stroke([[X, Y - 22], [X, Y + 38]], 5, "rgba(74,34,120,.9)"); }); }); },
  mPetak: (p, Q) => { for (const t of [0.24, 0.46, 0.68, 0.9]) pita(p, Q, t, 6, 16.4, "rgba(48,18,92,.38)"); for (const t of [0.35, 0.57, 0.79]) pita(p, Q, t, 1.4, 16.4, "rgba(255,240,214,.75)"); },
};
// 09-catalog.js: daftar isi pustaka, dipakai lembar katalog dan pemeriksa nama
export const KATALOG = { HOOK, FACE, MP, RB };
// 10-hair-hats.js: gaya rambut sungguhan, topi yang duduk di kepala, dan muka menangis. Penjelasan dan aturan pakai: references/characters.md
// Rambut: h1 'rambut' + hb 'rambutB' + rb 'A'..'R'. o.hair menimpa warna gaya mana pun. Topi: topiBis/topiBisB, topiPet/topiPetB. Menangis: expr 'nangis'.
/** kubah mulus dari (-w, y0) lewat puncak y1 ke (w, y0) */ const halusAtas = (w, y0, y1, n = 2.5) => [...Array(29)].map((_, i) => { const a = Math.PI * (1 - i / 28), c = Math.cos(a), d = Math.sin(a); return [w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y0 + (y1 - y0) * Math.pow(d, 2 / n)]; });
/** warna rambut: o.hair menimpa warna bawaan gaya */ const warnaR = (o) => { const s = RB[o.rb || "A"]; return o.hair && o.hair !== s.c ? { ...s, c: o.hair, sekat: undefined, kilap: undefined } : s; };
HOOK.rambut = (p, x, hc, o) => { const s = warnaR(o), f = (o.facing || 0) * 12; if (s.tipis) tipisS(p, x, hc, s.c); if (s.ikal) { bayangR(p, x, hc, s.depan(f).map(([a, b, r]) => ellPts(a, b - 8, r, r * 0.94))); ikalG(p, x, hc - 8, s.depan(f), s.c); } else { const q = s.depan(f, o); bayangR(p, x, hc, q.l.map((l) => l.P)); rambutG(p, x, hc, q.d, q.l, s.c, s); } if (!s.tutup) for (const e of [-1, 1]) telinga(p, x, hc, e, o); };
HOOK.rambutB = (p, x, hc, o) => { const s = warnaR(o); if (s.tipis) tipisS(p, x, hc, s.c, 1); if (s.ikal) ikalG(p, x, hc - 4, s.blk(), s.c); else { const q = s.blk(o); rambutG(p, x, hc, q.d, q.l, s.c, s); } if (!s.tutup) for (const e of [-1, 1]) telinga(p, x, hc, e, o); };
// E. belah samping rapi: dari garis belah di kiri, semua disisir ke kanan
RB.E = { c: "#2b242b", tipis: 1,
  depan: (f) => ({ d: [[...curve([-106, -44], [-124, -100], [-84, -134], 10), ...curve([-84, -134], [-50, -152], [-42, -128], 6), ...curve([-42, -128], [10, -184], [82, -158], 12), ...curve([82, -158], [136, -132], [118, -66], 12), [108, -40], ...curve([92, -62], [20, -92], [-44, -84], 12), ...curve([-60, -82], [-86, -76], [-98, -44], 8)]],
    l: [lok(-56, -122, -116, -44, 19, 18), lok(-54, -110, -98, -48, 17, 10), lok(-62, -128, -112, -100, 15, 8), lok(-40, -132, 60, -168, 19, -26), lok(-38, -126, 118, -112, 25, -58), lok(-40, -118, 122, -54, 27, -62), lok(-42, -110, 98 + f, -46, 25, -46), lok(-43, -102, 62 + f, -56, 22, -30), lok(-44, -96, 18 + f, -66, 18, -16)] }),
  blk: () => RB.C.blk() };
// F. jambul: samping cepak, depan disisir naik lalu rebah ke samping
RB.F = { c: "#3a2a22", tipis: 1, sekat: "#1d1410",
  depan: (f) => ({ d: [[...curve([-104, -46], [-124, -92], [-96, -128], 10), ...curve([-96, -128], [-62, -168], [-6, -178], 12), ...curve([-6, -178], [84, -194], [116, -140], 14), ...curve([116, -140], [128, -92], [104, -46], 10), ...curve([88, -70], [60, -86], [24, -84], 8), ...curve([24, -84], [-30, -82], [-62, -78], 6), ...curve([-78, -74], [-90, -62], [-96, -46], 6)]],
    l: [lok(-90, -60, -106, -128, 17, 14), lok(98, -58, 118, -122, 16, -8), lok(-72, -70, -60, -158, 23, 26), lok(78, -72, 118, -142, 21, 8), lok(-48, -76, -6, -178, 26, 34), lok(52, -78, 106, -166, 24, 16), lok(-18, -78, 48, -186, 28, 34), lok(18, -80, 84, -180, 27, 28)] }),
  blk: () => RB.C.blk() };
// G. poni koma: sisir rapi, satu poni besar melengkung ke dahi
RB.G = { c: "#2a2126", kx: 0.95,
  depan: (f) => ({ d: [[...curve([-114, 8], [-146, -60], [-104, -122], 12), ...curve([-104, -122], [-52, -166], [18, -158], 12), ...curve([18, -158], [108, -156], [130, -74], 12), ...curve([132, -34], [126, -8], [114, 10], 8), [104, 8], ...curve([102, -28], [92, -66], [40, -92], 10), ...curve([20, -100], [-30, -108], [-40, -112], 6), ...curve([-60, -96], [-98, -60], [-104, 6], 10)]],
    l: [lok(-40, -138, -138, -8, 25, 44), lok(40, -146, 134, -10, 25, -44), lok(-30, -146, -104, -150, 18, 8), lok(24, -150, 96, -146, 20, -14), lok(-34, -136, -116, 8, 24, 36), lok(52, -138, 118, 6, 24, -36), lok(-34, -132, -94 + f, -26, 23, 26), lok(-24, -142, 104 + f, -40, 31, -62), lok(-28, -136, 78 + f, -28, 29, -66), lok(-32, -130, 40 + f, -26, 26, -56), lok(-35, -124, 2 + f, -40, 20, -34)] }),
  blk: () => RB.A.blk() };
// H. bob sebahu: poni tipis, ujungnya masuk ke arah dagu
RB.H = { c: "#3b2320", kx: 0.98, tutup: 1,
  depan: (f) => ({ d: [[...curve([-80, 104], [-148, 100], [-146, 6], 14), ...curve([-146, 6], [-146, -56], [-130, -88], 8), ...halusAtas(130, -88, -164, 2.1), ...curve([130, -88], [146, -56], [146, 6], 8), ...curve([146, 6], [148, 100], [80, 104], 14), ...curve([72, 92], [106, 50], [94, -34], 12), ...curve([72, -76], [0, -92], [-72, -76], 12), ...curve([-94, -34], [-106, 50], [-72, 92], 12)]],
    l: [lok(-40, -146, -142, 54, 28, 74), lok(40, -146, 142, 54, 28, -74), lok(-54, -134, -74, 108, 30, 96), lok(54, -134, 74, 108, 30, -96), lok(-62, -112, -88, 60, 19, 40), lok(62, -112, 88, 60, 19, -40), lok(-40, -132, -92 + f, -26, 23, 22), lok(40, -132, 92 + f, -26, 23, -22), lok(-24, -138, -58 + f, -36, 23, 12), lok(28, -138, 60 + f, -36, 23, -12), lok(-6, -140, -22 + f, -40, 22, 6), lok(12, -140, 24 + f, -38, 22, -6)] }),
  blk: () => ({ d: [[...curve([-116, 70], [-158, -20], [-120, -106], 12), ...curve([-120, -106], [-70, -160], [0, -160], 12), ...curve([0, -160], [70, -160], [120, -106], 12), ...curve([120, -106], [158, -20], [116, 70], 12), ...curve([100, 112], [0, 124], [-100, 112], 14)]],
    l: [lok(-60, -140, -146, 40, 28, 40), lok(60, -140, 146, 40, 28, -40), lok(-52, -132, -112, 106, 32, 40), lok(52, -132, 112, 106, 32, -40), lok(-32, -138, -66, 120, 34, 26), lok(34, -138, 66, 120, 34, -26), lok(-10, -142, -22, 126, 32, 12), lok(14, -142, 24, 126, 32, -12)] }) };
// I. cepol tinggi: rambut ditarik ke atas, poni belah, anak rambut di pelipis
RB.I = { c: "#4a2a22", kx: 0.96,
  depan: (f) => ({ d: [[...curve([-112, 2], [-138, -70], [-88, -128], 12), ...curve([-88, -128], [-40, -152], [6, -150], 10), ...curve([6, -150], [54, -152], [94, -126], 10), ...curve([94, -126], [138, -70], [112, 2], 12), [104, 0], ...curve([98, -46], [60, -92], [6, -112], 12), ...curve([-4, -112], [-60, -92], [-98, -46], 12), [-104, 0]]],
    l: [lok(-112, 4, -10, -150, 24, -44), lok(112, 4, 14, -150, 24, 44), lok(-104, -34, -6, -152, 22, -30), lok(104, -34, 12, -152, 22, 30), lok(-2, -130, -106 + f, -18, 24, 34), lok(8, -130, 108 + f, -20, 24, -34), lok(0, -126, -70 + f, -46, 19, 22), lok(8, -126, 74 + f, -48, 19, -22), lok(-100, -26, -110, 74, 8.5, 12), lok(100, -26, 112, 66, 8.5, -12)] }),
  blk: () => ({ d: [[...curve([-106, 36], [-142, -44], [-100, -116], 12), ...curve([-100, -116], [-54, -152], [4, -152], 10), ...curve([4, -152], [60, -152], [104, -116], 10), ...curve([104, -116], [142, -44], [106, 36], 12), ...curve([92, 62], [0, 98], [-92, 62], 14)]],
    l: [lok(-92, 30, -14, -146, 22, -56), lok(92, 30, 20, -146, 22, 56), lok(-64, 52, -8, -148, 24, -34), lok(64, 52, 14, -148, 24, 34), lok(-24, 66, 0, -148, 25, -12), lok(24, 66, 6, -148, 25, 12)] }) };
/** cepol di puncak kepala dengan ikat. Dipakai lewat h0 bersama rb I. o.ikat = warna karet */
HOOK.cepol = (p, x, hc, o) => { const C = o.hair || RB[o.rb || "I"].c, y = hc - 176; rambutG(p, x + 4, y, [ellPts(0, 0, 60, 50)], [lok(-14, 42, -62, -10, 21, 26), lok(22, 42, 64, -8, 21, -26), lok(-50, 14, -22, -52, 21, 24), lok(52, 12, 26, -50, 21, -24), lok(-46, 24, 44, -34, 23, 30), lok(40, 32, -36, -26, 22, 26), lok(-20, 38, 24, 4, 17, 14)], C, {}); p.stroke(curve([x - 30, hc - 136], [x + 4, hc - 122], [x + 38, hc - 136], 10), 27); p.stroke(curve([x - 30, hc - 136], [x + 4, hc - 122], [x + 38, hc - 136], 10), 14, o.ikat || "#ffd23a"); };
/** rambut di belakang leher untuk rb H */
HOOK.bobB = (p, x, hc, o) => { const C = mul(o.hair || RB.H.c, [0.72, 0.7, 0.76]), q = [...curve([x - 116, hc - 30], [x - 140, hc + 50], [x - 96, hc + 104], 10), ...curve([x - 50, hc + 112], [x + 50, hc + 112], [x + 96, hc + 104], 10), ...curve([x + 96, hc + 104], [x + 140, hc + 50], [x + 116, hc - 30], 10)]; p.poly(q, C, 12); };
/** bando di atas rb H */
HOOK.bando = (p, x, hc, o) => { HOOK.rambut(p, x, hc, o); const L = halusAtas(120, -52, -141, 2.3).map(([a, b]) => [x + a, hc + b]); p.stroke(L, 30); p.stroke(L, 17, o.bando || "#ffd23a"); p.stroke(L.slice(7, 13), 4, "rgba(255,255,255,.55)"); };
// K. klimis: disisir ke belakang, garis rambut kelihatan, mengilap
RB.K = { c: "#241d24", tipis: 1,
  depan: (f) => ({ d: [[...curve([-104, -40], [-126, -88], [-94, -124], 10), ...curve([-94, -124], [-50, -160], [4, -162], 12), ...curve([4, -162], [62, -162], [100, -122], 12), ...curve([100, -122], [128, -88], [104, -40], 10), ...curve([94, -60], [82, -86], [48, -92], 8), ...curve([26, -92], [4, -76], [-20, -92], 8), ...curve([-52, -92], [-84, -84], [-94, -60], 8)]],
    l: [lok(-94, -52, -112, -108, 14, 8), lok(94, -52, 114, -106, 14, -8), lok(-82, -72, -92, -134, 18, 14), lok(84, -72, 100, -130, 18, -8), lok(-58, -84, -54, -154, 22, 18), lok(60, -84, 74, -150, 22, -4), lok(-30, -86, -14, -164, 23, 16), lok(32, -86, 48, -160, 23, 2), lok(0, -78, 20, -166, 24, 10)] }),
  blk: () => ({ d: [[...curve([-106, 30], [-132, -40], [-100, -112], 12), ...curve([-100, -112], [-58, -162], [2, -162], 12), ...curve([2, -162], [62, -162], [102, -112], 12), ...curve([102, -112], [132, -40], [106, 30], 12), ...curve([76, 62], [0, 72], [-76, 62], 12)]],
    l: [lok(-40, -138, -118, -4, 26, 34), lok(44, -138, 118, -4, 26, -34), lok(-28, -146, -88, 50, 30, 40), lok(32, -146, 88, 50, 30, -40), lok(-14, -150, -46, 64, 30, 24), lok(20, -150, 48, 64, 30, -24), lok(3, -152, 0, 70, 30, 6)] }) };
// L. bangun tidur: rambut acak biasa dengan beberapa helai mencuat
RB.L = { c: "#2f2629", kx: 0.94,
  depan: (f) => ({ d: RB.A.depan(f).d, l: [lok(-60, -104, -142, 6, 25, 22), lok(76, -112, 142, -2, 25, -22), lok(-60, -112, -158, -92, 21, -14), lok(92, -108, 164, -104, 19, 14), lok(-40, -126, -150, -44, 23, 30), lok(86, -120, 150, -54, 21, -20), lok(-30, -138, -104, -168, 21, -8), lok(60, -140, 124, -166, 20, 10), lok(-14, -140, -62, -190, 21, -6), lok(36, -140, 86, -186, 19, 8), lok(4, -140, 14, -204, 21, 14), lok(18, -142, 44, -178, 19, 4),
      lok(-52, -116, -110, -4, 21, 12), lok(88, -100, 114, 2, 18, -10), lok(70, -120, 100 + f, -38, 24, -16), lok(52, -128, 44 + f, -34, 26, -10), lok(34, -132, 74 + f, -52, 24, -22), lok(20, -136, -10 + f, -40, 28, -10), lok(-14, -136, -34 + f, -52, 24, 6), lok(4, -138, -84 + f, -32, 28, 10)] }),
  blk: () => { const q = RB.A.blk(); return { d: q.d, l: [lok(-60, -112, -158, -88, 21, -14), lok(92, -108, 164, -100, 19, 14), lok(-30, -138, -104, -168, 21, -8), lok(60, -140, 124, -166, 20, 10), lok(-14, -140, -62, -190, 21, -6), lok(36, -140, 86, -186, 19, 8), lok(4, -140, 14, -204, 21, 14), ...q.l] }; } };
// M. anak: pendek membulat, satu jambul kecil mencuat di pusar
RB.M = { c: "#30252a", tipis: 1,
  depan: (f) => ({ d: [[...curve([-110, -22], [-132, -84], [-88, -126], 12), ...curve([-88, -126], [-46, -158], [4, -158], 12), ...curve([4, -158], [58, -158], [94, -124], 12), ...curve([94, -124], [134, -84], [110, -22], 12), ...curve([94, -50], [0, -70], [-94, -50], 12)]],
    l: [lok(-6, -140, -34, -166, 11, -8), lok(2, -138, 44, -186, 15, -26), lok(-50, -124, -122, -20, 23, 28), lok(58, -124, 122, -20, 23, -28), lok(-34, -136, -100 + f, -36, 25, 22), lok(48, -136, 104 + f, -36, 25, -22), lok(-14, -140, -62 + f, -38, 26, 14), lok(34, -140, 72 + f, -40, 26, -14), lok(2, -142, -24 + f, -42, 25, 8), lok(22, -142, 38 + f, -42, 25, -8), lok(12, -143, 8 + f, -46, 22, 0)] }),
  blk: () => { const q = RB.C.blk(); return { d: q.d, l: [lok(-6, -140, -34, -166, 11, -8), lok(2, -138, 44, -186, 15, -26), ...q.l] }; } };
// N. poni panjang menutup mata
RB.N = { c: "#2b2330", kx: 0.94, ky: 0.97,
  depan: (f) => ({ d: [[...RB.A.depan(f).d[0]], [[-92, -60], [92, -60], [86 + f, -8], [-86 + f, -8]]], l: [...RB.A.depan(f).l.slice(0, 11), lok(-52, -116, -112, 26, 21, 12), lok(88, -100, 116, 28, 19, -10), lok(70, -120, 96 + f, 22, 25, -14), lok(-30, -132, -84 + f, 30, 26, 14), lok(52, -128, 62 + f, 36, 27, -12), lok(-14, -136, -48 + f, 38, 27, 12), lok(34, -132, 26 + f, 40, 27, -8), lok(10, -138, -12 + f, 42, 27, 4)] }),
  blk: () => RB.A.blk() };
// O. basah: helai menempel di kepala, ujungnya meruncing di dahi
RB.O = { c: "#221b22", kx: 0.98, kilap: "#8f8797",
  depan: (f) => ({ d: [[...curve([-112, 18], [-134, -56], [-98, -108], 12), ...curve([-98, -108], [-54, -144], [2, -144], 12), ...curve([2, -144], [58, -144], [100, -108], 12), ...curve([100, -108], [134, -56], [112, 18], 12), [103, 14], ...curve([98, -34], [70, -64], [2, -74], 12), ...curve([-4, -74], [-70, -64], [-98, -34], 12), [-103, 14]]],
    l: [lok(-40, -124, -122, 30, 20, 40), lok(46, -124, 122, 30, 20, -40), lok(-32, -128, -106, 40, 17, 36), lok(38, -128, 106, 38, 17, -36), lok(-24, -132, -90 + f, -4, 18, 26), lok(32, -132, 88 + f, -8, 18, -26), lok(-14, -134, -56 + f, -18, 18, 16), lok(24, -134, 60 + f, -14, 18, -16), lok(-2, -136, -24 + f, -6, 17, 10), lok(14, -136, 32 + f, -24, 18, -8), lok(6, -136, 4 + f, -14, 16, 4)] }),
  blk: () => ({ d: RB.B.blk().d, l: [lok(-70, 10, -92, 112, 17, 8), lok(70, 10, 92, 112, 17, -8), lok(-34, 20, -48, 128, 18, 6), lok(34, 20, 48, 128, 18, -6), lok(0, 24, 2, 132, 17, 4), lok(-30, -138, -138, 30, 20, 56), lok(38, -138, 138, 30, 20, -56), lok(-16, -142, -104, 66, 21, 50), lok(24, -142, 104, 66, 21, -50), lok(-6, -144, -64, 82, 21, 34), lok(16, -144, 66, 82, 21, -34), lok(0, -146, -26, 90, 20, 16), lok(10, -146, 28, 90, 20, -16)] }) };
// P. jabrik: samping cepak, jalur tengah berdiri. o.poniC = warna jalur tengahnya
RB.P = { c: "#2c2329", tipis: 1,
  depan: (f, o = {}) => { const c = o.poniC; return { d: [[...curve([-104, -44], [-122, -86], [-90, -122], 10), ...curve([-90, -122], [-48, -150], [4, -152], 12), ...curve([4, -152], [58, -150], [94, -120], 12), ...curve([94, -120], [122, -86], [104, -44], 10), ...curve([84, -66], [0, -80], [-84, -66], 12)]],
    l: [lok(-90, -56, -112, -118, 17, 10), lok(92, -56, 114, -116, 17, -10), lok(-74, -66, -96, -146, 20, 12), lok(76, -66, 100, -144, 20, -12), ...[lok(-52, -70, -66, -178, 22, 14), lok(54, -70, 72, -176, 22, -12), lok(-28, -74, -34, -200, 24, 10), lok(32, -74, 44, -200, 24, -8), lok(2, -76, 6, -212, 25, 4)].map((l) => ({ ...l, c }))] }; },
  blk: (o = {}) => { const c = o.poniC, q = RB.C.blk(); return { d: q.d, l: [...[lok(-40, -120, -66, -174, 21, 8), lok(48, -120, 72, -172, 21, -8), lok(-14, -124, -34, -198, 23, 6), lok(26, -124, 44, -198, 23, -6), lok(6, -124, 6, -210, 24, 2)].map((l) => ({ ...l, c })), ...q.l, ...[lok(-4, -152, -22, -56, 24, 8), lok(16, -152, 32, -58, 24, -8), lok(6, -156, 4, -30, 24, 2)].map((l) => ({ ...l, c }))] }; } };
// Q. poni disemir: gaya G, sampingnya hitam dan poninya berwarna (o.poniC)
RB.Q = { ...RB.G,
  depan: (f, o = {}) => { const q = RB.G.depan(f); return { d: q.d, l: q.l.map((l, i) => (i >= 7 || i === 2 || i === 3 ? { ...l, c: o.poniC || "#f0c030" } : l)) }; }, blk: () => RB.A.blk() };
// R. bekas helm: atasnya gepeng, ujung sampingnya mencuat
RB.R = { c: "#30252a", kx: 0.98,
  depan: (f) => ({ d: [[...curve([-112, 6], [-134, -56], [-106, -104], 12), ...curve([-106, -104], [-72, -132], [2, -132], 12), ...curve([2, -132], [76, -132], [108, -104], 12), ...curve([108, -104], [134, -56], [112, 6], 12), [103, 4], ...curve([98, -34], [70, -58], [2, -64], 12), ...curve([-4, -64], [-70, -58], [-98, -34], 12), [-103, 4]]],
    l: [lok(-70, -80, -154, 0, 20, -20), lok(76, -80, 154, 0, 20, 20), lok(-78, -90, -146, -34, 19, -14), lok(82, -90, 148, -36, 19, 14), lok(-60, -104, -110, 10, 21, 18), lok(66, -104, 110, 10, 21, -18), lok(-40, -116, -96 + f, -26, 23, 20), lok(50, -116, 96 + f, -28, 23, -20), lok(-20, -118, -58 + f, -30, 25, 12), lok(34, -118, 60 + f, -32, 25, -12), lok(-2, -120, -18 + f, -34, 25, 6), lok(16, -120, 22 + f, -36, 25, -6)] }),
  blk: () => ({ d: [[...curve([-112, 40], [-146, -40], [-108, -100], 12), ...curve([-108, -100], [-74, -138], [2, -138], 12), ...curve([2, -138], [78, -138], [112, -100], 12), ...curve([112, -100], [150, -40], [112, 40], 12), ...curve([100, 78], [0, 104], [-100, 78], 14)]], l: [lok(-66, -40, -150, 10, 20, -16), lok(70, -40, 152, 10, 20, 16), ...RB.A.blk().l.filter((l) => Math.min(...l.P.map((q) => q[1])) > -140)] }) };
// ---------- rambut perak orang tua ----------
/** hat 'bald': ubun-ubun licin mengilap, sisa rambut di atas telinga dan tengkuk. o.hair = warnanya */
const botakG = (p, x, hc, o) => { const C = o.hair || "#ded9e2"; if (o.back) { rambutG(p, x, hc, [[...curve([-116, -26], [0, 16], [116, -26], 16), ...curve([128, -2], [124, 26], [108, 44], 8), ...curve([84, 70], [0, 80], [-84, 70], 12), ...curve([-108, 44], [-124, 26], [-128, -2], 8)]], [lok(-100, -22, -106, 52, 20, 8), lok(100, -22, 106, 52, 20, -8), lok(-72, -10, -80, 66, 21, 6), lok(72, -10, 80, 66, 21, -6), lok(-38, -4, -42, 74, 22, 4), lok(38, -4, 42, 74, 22, -4), lok(0, -2, 2, 78, 23, 2)], C); for (const e of [-1, 1]) telinga(p, x, hc, e, o); return; } const f = (o.facing || 0) * 10; for (const s of [-1, 1]) rambutG(p, x, hc, [], [lok(s * 98, -56, s * 127, -18, 13, s * -9), lok(s * 100, -42, s * 130, 8, 15, s * -9), lok(s * 100, -28, s * 126, 32, 14, s * -7), lok(s * 100, -34, s * 107, 10, 10, s * -4)], C, {}); for (const e of [-1, 1]) telinga(p, x, hc, e, o); p.stroke(curve([x - 60 + f, hc - 72], [x - 38 + f, hc - 97], [x - 4 + f, hc - 99], 10), 9, "rgba(255,255,255,.5)"); p.ell(x + 17 + f, hc - 95, 5, 4, "rgba(255,255,255,.5)", 0); };
/** rambut perak belah samping dengan cambang: h1 'perak', hb 'perakB' */
HOOK.perak = (p, x, hc, o) => { tipisS(p, x, hc, "#8b8594"); const s = RB.E.depan((o.facing || 0) * 12); for (const e of [-1, 1]) rambutG(p, x, hc, [], [lok(e * 100, -62, e * 124, -14, 16, e * -8), lok(e * 98, -50, e * 110, 2, 13, e * -5)], "#9a95a5", { kilap: "#cfcbd8", sekat: "#77718a" }); rambutG(p, x, hc, s.d, s.l, "#b7b2c0", { kilap: "#e6e3ec", sekat: "#77718a" }); for (const e of [-1, 1]) telinga(p, x, hc, e, o); };
HOOK.perakB = (p, x, hc, o) => { tipisS(p, x, hc, "#8b8594", 1); const q = RB.C.blk(); rambutG(p, x, hc, q.d, q.l, "#b7b2c0", { kilap: "#e6e3ec", sekat: "#77718a" }); for (const e of [-1, 1]) telinga(p, x, hc, e, o); };

// ---------- gaya lama yang dulu berupa tempelan, sekarang rambut utuh ----------
/** h1 lama -> huruf gaya. gayaTokoh() memakainya untuk rambut belakang */ const GAYA_LAMA = { cowlick: "M", klimis: "K", poniTutup: "N", jambulTipu: "F", poni: "Q", jambulH: "P", lepek: "O", gepeng: "R", acak: "L" };
const cR = (o) => (o.kotor ? "#5e3c14" : o.hair);
for (const [n, R] of Object.entries(GAYA_LAMA)) HOOK[n] = (p, x, hc, o) => HOOK.rambut(p, x, hc, { ...o, rb: R, hair: cR(o), poniC: o.kotor ? "#6e4a1c" : o.poniC });
{ const k = HOOK.klimis; HOOK.klimis = (p, x, hc, o) => { k(p, x, hc, o); if (o.kaca) lens(p, x + (o.facing || 0) * 14, hc + 22); }; }
{ const k = HOOK.jambulTipu; HOOK.jambulTipu = (p, x, hc, o) => { const X = x + (o.facing || 0) * 14, y = hc + 53; k(p, x, hc, o); for (const s of [-1, 1]) p.poly([...curve([X, y - 4], [X + s * 14, y - 10], [X + s * 29, y + 1], 8), ...curve([X + s * 29, y + 1], [X + s * 41, y + 6], [X + s * 46, y - 6], 7), ...curve([X + s * 45, y + 13], [X + s * 21, y + 15], [X, y + 5], 9)], o.hair || RB.F.c, 5); }; }
HOOK.klimisB = (p, x, hc, o) => HOOK.rambutB(p, x, hc, { ...o, rb: "K" }); HOOK.acakB = (p, x, hc, o) => HOOK.rambutB(p, x, hc, { ...o, rb: "L" });
// ---------- badut: rambut keriting sungguhan, topi kecil duduk di atasnya ----------
const IKAL_BADUT = [[-118, 34, 27, 1], [118, 34, 27, -1], [-138, 2, 31, 1], [138, 2, 31, -1], [-140, -44, 33, -1], [140, -44, 33, 1], [-116, -88, 34, 1], [116, -88, 34, -1], [-78, -124, 35, -1], [78, -124, 35, 1], [-30, -146, 35, 1], [32, -146, 35, -1], [-104, -28, 25, 1], [104, -28, 25, -1], [-92, -62, 28, -1], [92, -62, 28, 1], [-48, -98, 31, 1], [50, -98, 31, -1], [0, -112, 32, 1], [-56, -68, 24, -1], [58, -68, 24, 1], [-20, -76, 24, 1], [22, -76, 24, -1]];
HOOK.clownTop = (p, x, hc, o) => { const C = o.wig || "#d9532f", f = (o.facing || 0) * 14, G = p.g; bayangR(p, x, hc, IKAL_BADUT.slice(12).map(([a, b, r]) => ellPts(a, b, r, r))); ikalG(p, x, hc - 6, IKAL_BADUT, C);
  if (o.tophat !== 0) { withT(p, x + 30, hc - 168, 9, 1, 1, () => { const X = x + 30, y = hc - 168, bd = [...curve([X - 38, y - 6], [X - 34, y - 44], [X - 40, y - 78], 8), ...curve([X - 40, y - 78], [X, y - 90], [X + 40, y - 78], 10), ...curve([X + 40, y - 78], [X + 34, y - 44], [X + 38, y - 6], 8)]; const li = [...ellPts(X, y - 2, 66, 15)]; p.gradFill(li, "#4a66cc", "#2b3f8c", DEF_LIGHT, 0.4); p.poly([...li, li[0]], null, 9); p.gradFill(bd, "#5673dc", "#2f4598", DEF_LIGHT, 0.3); p.clip(bd, () => { p.stroke(curve([X - 44, y - 16], [X, y - 4], [X + 44, y - 16], 10), 16, "#ffd23a"); p.stroke(curve([X - 24, y - 70], [X - 22, y - 44], [X - 25, y - 28], 8), 7, "rgba(255,255,255,.4)"); }); p.stroke(bd, 9); p.stroke(curve([X - 38, y - 6], [X, y + 5], [X + 38, y - 6], 10), 8); p.stroke(curve([X - 40, y - 78], [X, y - 66], [X + 40, y - 78], 10), 6); }); }
  const h = ellPts(x + f, hc + 34, 23, 21); p.gradFill(h, "#f0564c", "#a8262a", DEF_LIGHT, 0.3); p.poly([...h, h[0]], null, 7); p.ell(x + f - 8, hc + 26, 6, 4.5, "#ffd6d0", 0); };
HOOK.wigB = (p, x, hc, o) => ikalG(p, x, hc, [[-112, 58, 26, 1], [112, 58, 26, -1], [-128, 26, 28, -1], [128, 26, 28, 1]], o.wig || "#d9532f");
HOOK.wigBack = (p, x, hc, o) => ikalG(p, x, hc - 6, [[-112, 56, 29, 1], [112, 56, 29, -1], [-138, 8, 32, 1], [138, 8, 32, -1], [-140, -44, 33, -1], [140, -44, 33, 1], [-116, -88, 34, 1], [116, -88, 34, -1], [-78, -124, 35, -1], [78, -124, 35, 1], [-28, -146, 35, 1], [32, -146, 35, -1], [-70, 72, 30, -1], [70, 72, 30, 1], [-24, 80, 30, 1], [24, 80, 30, -1], [-92, 20, 33, 1], [92, 20, 33, -1], [-46, 34, 33, -1], [48, 34, 33, 1], [0, 40, 33, 1], [-92, -40, 34, -1], [92, -40, 34, 1], [-46, -12, 34, 1], [46, -12, 34, -1], [0, -8, 34, -1], [-64, -84, 34, 1], [64, -84, 34, -1], [-22, -60, 35, -1], [24, -60, 35, 1], [0, -104, 34, 1]], o.wig || "#d9532f");

// ---------- topi ----------
/** rambut yang keluar di bawah topi: cambang pendek, lalu telinga di depannya */
const sampingTopi = (p, x, hc, o, C) => { for (const s of [-1, 1]) { rambutG(p, x, hc, [], [lok(s * 108, -50, s * 126, 2, 14, s * -7), lok(s * 101, -50, s * 108, 12, 13, s * -5)], C, {}); telinga(p, x, hc, s, o); } };
/** rambut di tengkuk di bawah topi, tampak belakang */
const tengkukTopi = (p, x, hc, o, C) => { rambutG(p, x, hc, [[...curve([-112, 34], [-130, -10], [-116, -50], 8), ...curve([116, -50], [130, -10], [112, 34], 8), ...curve([84, 60], [0, 70], [-84, 60], 12)]], [lok(-84, -36, -96, 50, 20, 8), lok(84, -36, 96, 50, 20, -8), lok(-46, -30, -54, 62, 24, 6), lok(46, -30, 54, 62, 24, -6), lok(0, -30, 2, 68, 25, 3)], C); for (const s of [-1, 1]) telinga(p, x, hc, s, o); };
/** bayangan topi di dahi */
const bayangTopi = (p, x, hc, f, t = 34) => p.clip(blobPts(x, hc, headBlob(3, 112, 0)), () => { const g = p.g, r = g.createLinearGradient(0, hc - 46, 0, hc - 18 + t * 0.9); r.addColorStop(0, "rgba(84,30,28,.62)"); r.addColorStop(0.5, "rgba(84,30,28,.34)"); r.addColorStop(1, "rgba(84,30,28,0)"); g.fillStyle = r; g.fillRect(x - 130, hc - 70, 260, 60 + t); });
/** saat menangis topinya naik sedikit supaya alis sedihnya kelihatan */ const nangisO = (o) => (o.expr || "").startsWith("nangis");
/** topi bisbol: kubah berpanel yang membungkus kepala, kancing, jahitan, lidah melengkung. o.topi = warna, o.lidah = warna lidah, o.logo = (p, x, y) */
HOOK.topiBis = (p, x, hc, o) => { if (nangisO(o)) hc -= 20; const C = o.topi || "#2f6fc4", V = o.lidah || mul(C, [0.78, 0.78, 0.86]), f = (o.facing || 0) * 13, tr = mix(C, "#ffffff", 0.32), gl = mul(C, [0.56, 0.56, 0.7]);
  sampingTopi(p, x, hc, o, o.hair || "#2a2230");
  bayangTopi(p, x, hc, f);
  const bw = [...curve([x + 124, hc - 30], [x + f, hc - 74], [x - 124, hc - 30], 18)], kb = [...halusAtas(127, -30, -174, 2.35).map(([a, b]) => [x + a, hc + b]), ...bw];
  p.gradFill(kb, mix(C, "#ffffff", 0.08), gl, DEF_LIGHT, 0.3); p.clip(kb, () => { const g = p.g, r = g.createRadialGradient(x - 52, hc - 122, 6, x - 52, hc - 122, 96); r.addColorStop(0, "rgba(255,255,255,.34)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 160, hc - 220, 320, 260); const J = (a, b, c, d) => { const L = curve([x + f * 0.5, hc - 172], [x + a, hc + b], [x + c, hc + d], 14); p.stroke(L, 5, gl); g.setLineDash([7, 7]); p.stroke(L.map(([u, v]) => [u + 6, v]), 2.4, "rgba(255,255,255,.42)"); p.stroke(L.map(([u, v]) => [u - 6, v]), 2.4, "rgba(255,255,255,.42)"); g.setLineDash([]); }; J(-82 + f, -150, -88 + f, -40); J(82 + f, -150, 88 + f, -40); for (const [a, b] of [[-50, -128], [50, -128], [-108, -92], [108, -92]]) { p.ell(x + a + f, hc + b, 5.5, 4.5, gl, 0); p.ell(x + a + f, hc + b, 2.4, 2, "#17141f", 0); } p.stroke(curve([x - 124, hc - 41], [x + f, hc - 86], [x + 124, hc - 41], 14), 2.6, "rgba(255,255,255,.35)"); });
  p.poly([...kb, kb[0]], null, 12); p.ell(x + f * 0.5, hc - 174, 15, 8, V, 8);
  if (o.logo && HOOK[o.logo]) HOOK[o.logo](p, x + f, hc - 118, 1, o);
  // lidah: bagian atas yang melengkung, lalu sisi bawahnya yang gelap
  const a = [x - 108 + f * 1.5, hc - 32], b = [x + 108 + f * 1.5, hc - 32], X = x + f * 1.6, bawah = [...curve(a, [X - 92, hc + 4], [X - 62, hc + 2], 6), ...curve([X - 62, hc + 2], [X, hc - 22], [X + 62, hc + 2], 14), ...curve([X + 62, hc + 2], [X + 92, hc + 4], b, 6)], li = [...curve(a, [x + f * 1.2, hc - 84], b, 16), ...curve(b, [X + 106, hc - 6], [X + 66, hc - 10], 6), ...curve([X + 66, hc - 10], [X, hc - 36], [X - 66, hc - 10], 14), ...curve([X - 66, hc - 10], [X - 106, hc - 6], a, 6)];
  p.poly([...curve(a, [x + f * 1.2, hc - 84], b, 16), ...bawah.slice().reverse()], mul(V, [0.42, 0.4, 0.5]), 11); p.gradFill(li, mix(V, "#ffffff", 0.14), mul(V, [0.72, 0.7, 0.8]), DEF_LIGHT, 0.35); p.stroke([...curve([X + 66, hc - 10], [X, hc - 36], [X - 66, hc - 10], 14)], 5, mul(V, [0.42, 0.4, 0.5])); p.clip(li, () => { for (const k of [0.36, 0.68]) p.stroke(curve([lp_(a[0], X - 66, k), lp_(a[1], hc - 10, k)], [lp_(x + f * 1.2, X, k), lp_(hc - 84, hc - 36, k)], [lp_(b[0], X + 66, k), lp_(b[1], hc - 10, k)], 14), 2.4, "rgba(255,255,255,.4)"); }); };
const lp_ = (a, b, t) => a + (b - a) * t;
/** topi bisbol dari belakang: tali pengatur dan lubangnya */
HOOK.topiBisB = (p, x, hc, o) => { const C = o.topi || "#2f6fc4", gl = mul(C, [0.56, 0.56, 0.7]); tengkukTopi(p, x, hc, o, o.hair || "#2a2230"); const kb = [...halusAtas(127, -14, -174, 2.35).map(([a, b]) => [x + a, hc + b]), ...curve([x + 124, hc - 14], [x, hc + 6], [x - 124, hc - 14], 14)]; p.gradFill(kb, mix(C, "#ffffff", 0.08), gl, DEF_LIGHT, 0.3); p.clip(kb, () => { p.stroke([[x, hc - 172], [x, hc - 70]], 5, gl); for (const s of [-1, 1]) p.stroke(curve([x, hc - 172], [x + s * 82, hc - 150], [x + s * 94, hc - 10], 12), 5, gl); }); const lb = [...curve([x - 46, hc - 14], [x - 44, hc - 68], [x, hc - 70], 10), ...curve([x, hc - 70], [x + 44, hc - 68], [x + 46, hc - 14], 10)]; p.poly(lb, o.hair || "#2a2230", 8); p.stroke([[x - 52, hc - 16], [x + 52, hc - 16]], 24); p.stroke([[x - 52, hc - 16], [x + 52, hc - 16]], 12, C); for (const d of [-20, 0, 20]) p.dot(x + d, hc - 16, 2.6, gl); p.poly([...kb, kb[0]], null, 12); p.ell(x, hc - 171, 15, 8, gl, 8); };
/** topi pet satpam: pita kepala pas di dahi, mahkota menggembung di atasnya, lidah hitam mengilap, tali emas */
HOOK.topiPet = (p, x, hc, o) => { if (nangisO(o)) hc -= 16; const C = o.topi || "#5b3d28", f = (o.facing || 0) * 13, gl = mul(C, [0.55, 0.52, 0.62]), y = hc - 40;
  sampingTopi(p, x, hc, o, o.hair || "#241c22");
  bayangTopi(p, x, hc, f, 40);
  const mk = [...curve([x - 118, y - 32], [x - 128, y - 52], [x - 146, y - 70], 8), ...curve([x - 146, y - 70], [x - 156, y - 94], [x - 116, y - 104], 8), ...halusAtas(116, -103, -143, 2).map(([a, b]) => [x + a + f * (1 - Math.abs(a) / 116), y + b]), ...curve([x + 116, y - 104], [x + 156, y - 94], [x + 146, y - 70], 8), ...curve([x + 146, y - 70], [x + 128, y - 52], [x + 118, y - 32], 8), ...curve([x + 118, y - 32], [x + f, y - 62], [x - 118, y - 32], 14)];
  p.gradFill(mk, mix(C, "#ffffff", 0.16), gl, DEF_LIGHT, 0.26); p.clip(mk, () => { const g = p.g, r = g.createRadialGradient(x - 60, y - 112, 4, x - 60, y - 112, 92); r.addColorStop(0, "rgba(255,255,255,.26)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 170, y - 160, 340, 160); p.stroke([...curve([x - 144, y - 74], [x - 60 + f, y - 104], [x + f, y - 106], 10), ...curve([x + f, y - 106], [x + 60 + f, y - 104], [x + 144, y - 74], 10)], 5, gl); for (const [a, b, c, d] of [[-96, -40, -118, -66], [-66, -48, -78, -80], [66, -48, 78, -80], [96, -40, 118, -66]]) p.stroke([[x + a, y + b], [x + c, y + d]], 4, gl); }); p.poly([...mk, mk[0]], null, 12);
  const pt = [...curve([x - 120, y - 34], [x + f, y - 66], [x + 120, y - 34], 14), ...curve([x + 122, y + 6], [x + f, y - 24], [x - 122, y + 6], 14)]; p.gradFill(pt, "#3a2a22", "#1c1310", DEF_LIGHT, 0.3); p.poly([...pt, pt[0]], null, 10); p.stroke(curve([x - 119, y - 26], [x + f, y - 57], [x + 119, y - 26], 14), 4, "rgba(255,210,58,.75)");
  const a = [x - 100 + f * 1.4, y - 2], b = [x + 100 + f * 1.4, y - 2], X = x + f * 1.7, ld = [...curve(a, [x + f, y - 38], b, 14), ...curve(b, [X + 104, y + 26], [X + 62, y + 24], 7), ...curve([X + 62, y + 24], [X, y + 6], [X - 62, y + 24], 14), ...curve([X - 62, y + 24], [X - 104, y + 26], a, 7)]; p.gradFill(ld, "#3b3642", "#0f0c13", DEF_LIGHT, 0.1); p.poly([...ld, ld[0]], null, 10); p.clip(ld, () => { p.stroke(curve([X - 78, y + 4], [X - 30, y - 16], [X + 18, y - 16], 10), 9, "rgba(255,255,255,.55)"); p.ell(X + 42, y - 11, 7, 4, "rgba(255,255,255,.5)", 0); });
  const tl = curve([x - 101 + f * 1.2, y - 6], [x + f, y - 40], [x + 101 + f * 1.2, y - 6], 16); p.stroke(tl, 15); p.stroke(tl, 7, "#ffd23a"); for (const s of [-1, 1]) { p.ell(x + s * 101 + f * 1.2, y - 6, 8, 8, "#ffd23a", 6); }
  const E = x + f * 1.3, Y = y - 74; p.poly([[E, Y - 36], ...curve([E + 14, Y - 30], [E + 26, Y - 28], [E + 28, Y - 26], 4), ...curve([E + 30, Y + 8], [E + 16, Y + 26], [E, Y + 34], 8), ...curve([E, Y + 34], [E - 16, Y + 26], [E - 30, Y + 8], 8), ...curve([E - 28, Y - 26], [E - 26, Y - 28], [E - 14, Y - 30], 4)], "#ffd23a", 8); p.poly([[E, Y - 22], ...curve([E + 18, Y - 16], [E + 18, Y + 8], [E, Y + 20], 8), ...curve([E, Y + 20], [E - 18, Y + 8], [E - 18, Y - 16], 8)], "#c9342c", 0); const st = []; for (let i = 0; i < 10; i++) { const w = -1.571 + i * 0.6283, r = i % 2 ? 5 : 12; st.push([E + r * Math.cos(w), Y - 1 + r * Math.sin(w)]); } p.poly(st, "#fff6dc", 0); };
HOOK.topiPetB = (p, x, hc, o) => { const C = o.topi || "#5b3d28", gl = mul(C, [0.55, 0.52, 0.62]), y = hc - 40; tengkukTopi(p, x, hc, o, o.hair || "#241c22"); const mk = [...curve([x - 118, y - 28], [x - 128, y - 48], [x - 146, y - 66], 8), ...curve([x - 146, y - 66], [x - 150, y - 92], [x - 110, y - 98], 8), ...curve([x - 110, y - 98], [x, y - 122], [x + 110, y - 98], 14), ...curve([x + 110, y - 98], [x + 150, y - 92], [x + 146, y - 66], 8), ...curve([x + 146, y - 66], [x + 128, y - 48], [x + 118, y - 28], 8)]; p.gradFill(mk, mix(C, "#ffffff", 0.14), gl, DEF_LIGHT, 0.26); p.poly([...mk, mk[0]], null, 12); const pt = [...curve([x - 120, y - 34], [x, y - 22], [x + 120, y - 34], 14), ...curve([x + 122, y + 10], [x, y + 24], [x - 122, y + 10], 14)]; p.gradFill(pt, "#3a2a22", "#1c1310", DEF_LIGHT, 0.3); p.poly([...pt, pt[0]], null, 10); };

/** peci beludru: alasnya mengikuti lengkung dahi, sisinya melandai ke atas, tutupnya sedikit kelihatan. Depan dan belakang (h1 'peci', hb 'peci') */
HOOK.peci = (p, x, hc, o) => { const C = o.peci || "#26232f", f = o.back ? 0 : (o.facing || 0) * 13, gl = mul(C, [0.5, 0.5, 0.6]), y = hc - 44; if (o.hat === "none" || o.hat === undefined) { if (o.back) tengkukTopi(p, x, hc, o, o.hair || "#241c22"); else sampingTopi(p, x, hc, o, o.hair || "#241c22"); }
  if (!o.back) bayangTopi(p, x, hc - 6, f, 30); const bd = [...curve([x - 122, y + 14], [x - 116, y - 40], [x - 100, y - 92], 8), ...curve([x - 100, y - 92], [x + f * 0.4, y - 112], [x + 100, y - 92], 14), ...curve([x + 100, y - 92], [x + 116, y - 40], [x + 122, y + 14], 8), ...curve([x + 122, y + 14], [x + f, y - 22], [x - 122, y + 14], 16)]; p.gradFill(bd, mix(C, "#ffffff", 0.16), gl, DEF_LIGHT, 0.24); p.clip(bd, () => { const g = p.g, r = g.createLinearGradient(x - 90, 0, x - 20, 0); r.addColorStop(0, "rgba(255,255,255,0)"); r.addColorStop(0.5, "rgba(255,255,255,.16)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 92, y - 116, 76, 140); p.stroke(curve([x + 122, y + 4], [x + f, y - 32], [x - 122, y + 4], 16), 4, gl); p.stroke(curve([x + 44 + f, y - 18], [x + 34 + f, y - 60], [x + 40 + f, y - 100], 8), 4, gl); }); p.poly([...bd, bd[0]], null, 12); const tp = [...curve([x - 100, y - 92], [x + f * 0.4, y - 112], [x + 100, y - 92], 14), ...curve([x + 100, y - 92], [x + f * 0.4, y - 76], [x - 100, y - 92], 14)]; p.gradFill(tp, mix(C, "#ffffff", 0.24), C, DEF_LIGHT, 0.3); p.poly([...tp, tp[0]], null, 7); };
/** helm proyek: tempurung bergaris rusuk, pinggiran, lidah pendek, tali dagu */
HOOK.helmP = (p, x, hc, o) => { const C = o.helmC || "#ffc928", f = (o.facing || 0) * 13, gl = mul(C, [0.78, 0.6, 0.5]); if (nangisO(o)) hc -= 12; sampingTopi(p, x, hc, o, o.hair || "#241c22"); p.stroke(curve([x - 100, hc - 26], [x - 98, hc + 62], [x - 40, hc + 100], 10), 7); p.stroke(curve([x + 100, hc - 26], [x + 98, hc + 62], [x + 40, hc + 100], 10), 7); p.stroke(curve([x - 40, hc + 100], [x, hc + 116], [x + 40, hc + 100], 8), 13);
  bayangTopi(p, x, hc, f, 34); const kb = [...halusAtas(126, -34, -166, 2.2).map(([a, b]) => [x + a, hc + b]), ...curve([x + 126, hc - 34], [x + f, hc - 70], [x - 126, hc - 34], 16)]; p.gradFill(kb, mix(C, "#ffffff", 0.22), gl, DEF_LIGHT, 0.34); p.clip(kb, () => { const g = p.g, r = g.createRadialGradient(x - 54, hc - 122, 6, x - 54, hc - 122, 80); r.addColorStop(0, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 160, hc - 200, 320, 200); for (const [a, w] of [[-58, 13], [0, 24], [58, 13]]) { const L = curve([x + a * 0.55 + f * 0.5, hc - 168], [x + a * 1.2 + f, hc - 130], [x + a * 1.35 + f, hc - 46], 12); p.stroke(L, w + 8, gl); p.stroke(L, w, mix(C, "#ffffff", 0.34)); } }); p.poly([...kb, kb[0]], null, 12);
  const X = x + f * 1.4, br = [...curve([x - 138, hc - 34], [x + f, hc - 82], [x + 138, hc - 34], 18), ...curve([x + 142, hc - 18], [X + 80, hc - 14], [X + 60, hc - 16], 8), ...curve([X + 60, hc - 16], [X, hc - 34], [X - 60, hc - 16], 12), ...curve([X - 60, hc - 16], [X - 80, hc - 14], [x - 142, hc - 18], 8)]; p.gradFill(br, mix(C, "#ffffff", 0.1), gl, DEF_LIGHT, 0.4); p.poly([...br, br[0]], null, 11); p.stroke(curve([x - 122, hc - 32], [x + f, hc - 72], [x + 122, hc - 32], 16), 3.5, "rgba(255,255,255,.55)"); };
HOOK.hbP = (p, x, hc, o) => { const C = o.helmC || "#ffc928", gl = mul(C, [0.78, 0.6, 0.5]); tengkukTopi(p, x, hc, o, o.hair || "#241c22"); const kb = [...halusAtas(130, -14, -166, 2.2).map(([a, b]) => [x + a, hc + b]), ...curve([x + 130, hc - 14], [x, hc + 14], [x - 130, hc - 14], 16)]; p.gradFill(kb, mix(C, "#ffffff", 0.16), gl, DEF_LIGHT, 0.34); p.clip(kb, () => { for (const [a, w] of [[-58, 13], [0, 24], [58, 13]]) { const L = curve([x + a * 0.55, hc - 168], [x + a * 1.2, hc - 120], [x + a * 1.35, hc + 6], 12); p.stroke(L, w + 8, gl); p.stroke(L, w, mix(C, "#ffffff", 0.3)); } p.stroke(curve([x - 130, hc - 28], [x, hc], [x + 130, hc - 28], 16), 5, gl); }); p.poly([...kb, kb[0]], null, 12); };

// ---------- helm motor: menutup telinga, kaca bening terangkat, tali di bawah dagu ----------
const helmMotor = (p, x, hc, a, b, st, tengah, o = {}) => { const f = (o.facing || 0) * 13, g = p.g, h = [...curve([x - 92, hc + 58], [x - 128, hc + 66], [x - 137, hc + 14], 10), ...halusAtas(138, -4, -168, 2.05).map(([u, v]) => [x + u, hc + v]), ...curve([x + 137, hc + 14], [x + 128, hc + 66], [x + 92, hc + 58], 10), ...curve([x + 104, hc + 14], [x + 104, hc - 40], [x + 70, hc - 48], 10), ...curve([x + 50, hc - 53], [x, hc - 60], [x - 50, hc - 53], 10), ...curve([x - 70, hc - 48], [x - 104, hc - 40], [x - 104, hc + 14], 10)];
  for (const s of [-1, 1]) p.stroke(curve([x + s * 94, hc + 44], [x + s * 80, hc + 88], [x + s * 40, hc + 102], 10), 8); p.stroke(curve([x - 40, hc + 102], [x, hc + 114], [x + 40, hc + 102], 8), 13); bayangTopi(p, x, hc, f, 26);
  p.gradFill(h, a, b, DEF_LIGHT, 0.3); p.clip(h, () => { const G = (u, w) => { const L = curve([x + u * 0.5 + f * 0.4, hc - 172], [x + u * 1.2 + f, hc - 120], [x + u * 1.35 + f, hc - 40], 12); p.stroke(L, w, st); }; if (tengah) G(0, 32); else { G(-44, 24); G(44, 24); } const r = g.createRadialGradient(x - 60, hc - 128, 4, x - 60, hc - 128, 74); r.addColorStop(0, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 150, hc - 210, 200, 170); p.stroke([...curve([x + 92, hc + 50], [x + 95, hc - 32], [x + 68, hc - 40], 10), ...curve([x + 50, hc - 45], [x, hc - 52], [x - 50, hc - 45], 10), ...curve([x - 68, hc - 40], [x - 95, hc - 32], [x - 92, hc + 50], 10)], 22, "rgba(30,24,40,.55)"); }); p.poly([...h, h[0]], null, 12);
  const k = [...curve([x - 124, hc - 62], [x - 122, hc - 112], [x - 84, hc - 126], 10), ...curve([x - 60, hc - 134], [x + f, hc - 146], [x + 60, hc - 134], 12), ...curve([x + 84, hc - 126], [x + 122, hc - 112], [x + 124, hc - 62], 10), ...curve([x + 90, hc - 84], [x + f, hc - 96], [x - 90, hc - 84], 14)]; p.poly(k, "rgba(190,232,246,.78)", 0); p.clip(k, () => { p.stroke([[x - 74, hc - 150], [x - 104, hc - 60]], 16, "rgba(255,255,255,.6)"); p.stroke([[x - 44, hc - 150], [x - 70, hc - 60]], 7, "rgba(255,255,255,.55)"); }); p.poly([...k, k[0]], null, 9); for (const s of [-1, 1]) p.ell(x + s * 121, hc - 60, 13, 13, "#e9e6ef", 8); };
/** helm motor dari belakang */ const helmMotorB = (p, x, hc, a, b, st, tengah) => { rambutG(p, x, hc, [[[-88, 20], [88, 20], ...curve([84, 66], [0, 78], [-84, 66], 12)]], [lok(-52, 10, -58, 72, 24, 6), lok(52, 10, 58, 72, 24, -6), lok(0, 10, 2, 76, 26, 3)], "#241c22"); const h = [...halusAtas(138, 0, -168, 2.05).map(([u, v]) => [x + u, hc + v]), ...curve([x + 138, hc], [x + 134, hc + 52], [x + 96, hc + 56], 10), ...curve([x + 60, hc + 48], [x, hc + 40], [x - 60, hc + 48], 12), ...curve([x - 96, hc + 56], [x - 134, hc + 52], [x - 138, hc], 10)]; p.gradFill(h, a, b, DEF_LIGHT, 0.3); p.clip(h, () => { const G = (u, w) => p.stroke(curve([x + u * 0.5, hc - 172], [x + u * 1.25, hc - 90], [x + u * 1.35, hc + 60], 12), w, st); if (tengah) G(0, 32); else { G(-44, 24); G(44, 24); } const g = p.g, r = g.createRadialGradient(x - 60, hc - 112, 4, x - 60, hc - 112, 84); r.addColorStop(0, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x - 160, hc - 210, 230, 200); p.stroke(curve([x - 140, hc + 34], [x, hc + 22], [x + 140, hc + 34], 14), 5, mul(b, [0.8, 0.8, 0.86])); }); p.poly([...h, h[0]], null, 12); for (const e of [-1, 1]) p.ell(x + e * 130, hc - 56, 9, 13, "#e9e6ef", 8); };
HOOK.hbO = (p, x, hc) => helmMotorB(p, x, hc, "#22c04a", "#0b7a2a", "#ffffff", 1); HOOK.hbA = (p, x, hc) => helmMotorB(p, x, hc, "#f7f4ee", "#c9c4d6", "#e2473f"); HOOK.hbB = (p, x, hc) => helmMotorB(p, x, hc, "#f27aa8", "#b5446f", "#fff6e6"); HOOK.hbM = (p, x, hc) => helmMotorB(p, x, hc, "#454b66", "#20222f", "#ff5a4a");
HOOK.helm = (p, x, hc, o) => helmMotor(p, x, hc, "#22c04a", "#0b7a2a", "#ffffff", 1, o); HOOK.helmA = (p, x, hc, o) => helmMotor(p, x, hc, "#f7f4ee", "#c9c4d6", "#e2473f", 0, o); HOOK.helmB = (p, x, hc, o) => helmMotor(p, x, hc, "#f27aa8", "#b5446f", "#fff6e6", 0, o); HOOK.helmM = (p, x, hc, o) => helmMotor(p, x, hc, "#454b66", "#20222f", "#ff5a4a", 0, o);

// ---------- menangis ----------
/** tetes air: pusat (x, y), z = setengah tinggi */ const tetesA = (x, y, z) => [...Array(33)].map((_, i) => { const t = i / 32 * 2 * Math.PI; return [x + z * 0.86 * Math.sin(t) * Math.pow(Math.abs(Math.sin(t / 2)), 1.25), y - z * Math.cos(t)]; });
FACE.nangis = FACE.nangis_ = { eye: ["none", "none"], brow: null, mouth: "-" };
/** satu aliran air mata dari mata di (cx, y): mengikuti pipi, menebal, lalu menetes dari dagu. s = sisi */
const aliranA = (p, cx, y, s, o) => { const t = o.tt || 0, g = p.g, pj = Math.min(1, o.pj ?? 1), A = [cx + s * 8, y + 16], B = [cx + s * 27, y + 44], C_ = [cx + s * 20, y + 44 + 38 * pj], M = curve(A, B, C_, 16), n = M.length;
    const e = M[n - 1], lebar = (u) => 8.5 + 7 * u * u + 1.3 * Math.sin(u * 9 - t * 13 + s), KI = [], KA = []; M.forEach(([a, b], i) => { const u = i / (n - 1), q = M[Math.min(n - 1, i + 1)], z = M[Math.max(0, i - 1)], dx = q[0] - z[0], dy = q[1] - z[1], l = Math.hypot(dx, dy) || 1, w = lebar(u); KI.push([a - dy / l * w, b + dx / l * w]); KA.push([a + dy / l * w, b - dx / l * w]); });
    const wu = lebar(1), sd = Math.atan2(KA[n - 1][1] - e[1], KA[n - 1][0] - e[0]), uj = [...Array(13)].map((_, i) => { const a = sd + Math.PI * i / 12; return [e[0] + wu * Math.cos(a), e[1] + wu * 1.12 * Math.sin(a)]; }), al = [...KA, ...uj, ...KI.slice().reverse()], gr = g.createLinearGradient(0, y + 12, 0, e[1] + 16); gr.addColorStop(0, "#eefaff"); gr.addColorStop(0.5, "#b9e6fc"); gr.addColorStop(1, "#7ccaf4"); g.lineJoin = "round"; p.stroke([...al, al[0]], 10, "#3a78ac"); p.poly(al, gr, 0); p.stroke(M.slice(3, 12).map(([a, b], i) => [a - 3.5 - i * 0.2, b]), 4.5, "rgba(255,255,255,.92)"); p.ell(e[0] - 5, e[1] + 2, 3.6, 5, "#ffffff", 0);
    // tetes yang lepas dari dagu
    const u = (t * 1.5 + (s > 0 ? 0.5 : 0)) % 1, ty = e[1] + 26 + 74 * u * u, tx = e[0] + s * 2, k = 1 - 0.3 * u, T_ = (z) => tetesA(tx, ty, 15 * k * z); if (pj >= 1 && o.tetes !== 0) { p.poly(T_(1.36), "#3a78ac", 0); p.poly(T_(1), "#a9e0fb", 0); p.ell(tx - 3 * k, ty + 2 * k, 2.6 * k, 3.6 * k, "#ffffff", 0); } };
/** aliran saja, tanpa mata: f0 'alir', untuk ekspresi lain */
HOOK.alir = (p, x, hc, o = {}) => { for (const s of [-1, 1]) aliranA(p, x + s * 34, hc + 22, s, o); };
/** muka menangis: mata besar berkaca-kaca, air mata bening mengalir mengikuti pipi lalu menetes, mulut bergetar. Digambar otomatis oleh expr 'nangis'. o.tt = waktu (diisi sendiri oleh m()), o.pj = panjang aliran 0..1 */
const airMata = (p, x, hc, o) => { const t = o.tt || 0, g = p.g, X = x + (o.facing || 0) * 15, y = hc + 24, gt = 1.5 * Math.sin(t * 21);
  // pipi merah
  for (const s of [-1, 1]) { const r = g.createRadialGradient(X + s * 66, y + 34, 3, X + s * 66, y + 34, 34); r.addColorStop(0, "rgba(232,84,84,.42)"); r.addColorStop(1, "rgba(232,84,84,0)"); g.fillStyle = r; g.fillRect(X + s * 66 - 36, y - 2, 72, 72); }
  for (const s of [-1, 1]) { const cx = X + s * 38; aliranA(p, cx, y, s, o);
    // mata: bola mata, iris besar, dua kilau, genangan di kelopak bawah
    const m = ellPts(cx, y, 28, 29); p.poly(m, "#ffffff", 0); p.clip(m, () => { p.ell(cx - s * 3 + gt * 0.4, y - 1, 20, 22, "#2a1a1e", 0); p.ell(cx - s * 3 + gt * 0.4, y + 8, 14, 11, "#6b3f33", 0); p.ell(cx - 10 + gt * 0.6, y - 10, 8.5, 9, "#ffffff", 0); p.ell(cx + 9 + gt * 0.4, y + 6, 4.5, 4.5, "#ffffff", 0); p.poly([...curve([cx - 34, y + 12 + gt], [cx, y + 21 - gt], [cx + 34, y + 12 + gt], 12), [cx + 34, y + 40], [cx - 34, y + 40]], "rgba(150,216,250,.92)", 0); p.stroke(curve([cx - 24, y + 15 + gt], [cx, y + 21 - gt], [cx + 24, y + 15 + gt], 10), 3, "#ffffff"); const sk = o.skin || "#d99a6c"; p.poly([[cx - 36, y - 40], [cx + 36, y - 40], ...(s > 0 ? curve([cx + 36, y - 6], [cx + 4, y - 22], [cx - 36, y - 22], 10) : curve([cx + 36, y - 22], [cx - 4, y - 22], [cx - 36, y - 6], 10))], sk, 0); }); p.poly([...m, m[0]], null, 6); p.stroke(s > 0 ? curve([cx - 26, y - 15], [cx + 2, y - 32], [cx + 29, y - 7], 12) : curve([cx + 26, y - 15], [cx - 2, y - 32], [cx - 29, y - 7], 12), 8); }
  for (const s of [-1, 1]) p.stroke(curve([X + s * 14, y - 50], [X + s * 34, y - 47], [X + s * 56, y - 33], 8), 9);
  if (o.open !== undefined) return;
  // mulut: bibir bawah bergetar, sudutnya turun
  const my = y + 47, w = 25, b = 2.5 * Math.sin(t * 17), ml = [...curve([X - w, my + 9], [X, my - 13 + b * 0.4], [X + w, my + 9], 12), ...curve([X + w, my + 9], [X + 13, my + 17 + b], [X, my + 12 + b], 7), ...curve([X, my + 12 + b], [X - 13, my + 17 + b], [X - w, my + 9], 7)]; p.poly(ml, "#5a1622", 8); p.clip(ml, () => p.poly([...curve([X - 18, my + 1], [X, my - 13], [X + 18, my + 1], 8), [X + 14, my + 4], [X - 14, my + 4]], "#ffffff", 0)); };
HOOK.logoTetes = (p, x, y) => { p.ell(x, y, 30, 30, "#ffffff", 7); p.poly(tetesA(x, y - 1, 21), "#2f8fd8", 0); p.ell(x - 5, y + 6, 3.2, 4.6, "#ffffff", 0); };

// ---------- perlengkapan muka ----------
/** headset: bandonya melintas di atas rambut (atas = digambar sesudah h1; 2 = ikut geser waktu menengok) */ HOOK.headset = (p, x, hc) => { const L = halusAtas(128, -6, -182, 2.2).map(([a, b]) => [x + a, hc + b]); p.stroke(L, 26); p.stroke(L, 13, "#e2473f"); p.stroke(L.slice(7, 13), 4, "rgba(255,255,255,.55)"); for (const s of [-1, 1]) { const q = rrect(x + s * 124 - 22, hc - 24, x + s * 124 + 22, hc + 50, 18); p.gradFill(q, "#ee5a50", "#a8262a", DEF_LIGHT, 0.3); p.poly([...q, q[0]], null, 10); } }; HOOK.headset.atas = 1; HOOK.mancur.atas = 2;
HOOK.berkaca = (p, x, hc, o = {}) => { const k = o.bk ?? 1; if (k < 0.05) return; for (const s of [-1, 1]) { const X = x + s * 40, y = hc + 54, T_ = (z) => tetesA(X, y, 17 * k * z); p.poly(T_(1.32), "#3a78ac", 0); p.poly(T_(1), "#a9e0fb", 0); p.ell(X - 4 * k, y + 4 * k, 3 * k, 4.2 * k, "#ffffff", 0); } };

// ---------- sanggul ----------
RB.J = { c: "#231c24", kx: 0.97,
  depan: (f) => ({ d: [[...curve([-110, 4], [-140, -66], [-96, -126], 12), ...curve([-96, -126], [-50, -156], [0, -156], 10), ...curve([0, -156], [50, -156], [96, -126], 10), ...curve([96, -126], [140, -66], [110, 4], 12), [101, 2], ...curve([100, -40], [70, -84], [-20, -98], 12), ...curve([-30, -98], [-84, -84], [-101, -30], 10), [-101, 2]]],
    l: [lok(-26, -118, -116, 6, 27, 34), lok(-24, -126, -128, -40, 25, 26), lok(-22, -134, -96, -118, 22, 8), lok(-24, -108, -100, -34, 20, 16), lok(-20, -112, 114, 8, 30, -58), lok(-18, -122, 130, -36, 28, -46), lok(-14, -132, 110, -100, 25, -26), lok(-8, -140, 66, -146, 19, -10), lok(-24, -104, 92, -30, 22, -38)] }),
  blk: () => RB.I.blk() };
HOOK.konde = (p, x, hc, o) => { const C = o.hair || RB.J.c, y = hc - 132; rambutG(p, x, y, [ellPts(0, 0, 96, 62)], [lok(-88, 26, 30, -58, 26, -44), lok(-92, 6, -20, -60, 22, -26), lok(88, 26, -14, -56, 26, 44), lok(92, 6, 30, -58, 22, 26), lok(-60, 34, 58, -30, 24, -40)], C, {}); p.stroke([[x + 46, y + 4], [x + 122, y - 56]], 15); p.stroke([[x + 46, y + 4], [x + 122, y - 56]], 6, "#ffd23a"); p.ell(x + 124, y - 58, 13, 13, "#ffd23a", 7); p.ell(x + 124, y - 58, 5, 5, "#d8342f", 0); for (const [a, b] of [[-96, 6], [-84, -20], [-62, -40]]) { for (let i = 0; i < 5; i++) { const w = i * 1.257; p.ell(x + a + 8 * Math.cos(w), y + b + 8 * Math.sin(w), 7, 7, "#fffaf0", 3); } p.ell(x + a, y + b, 4, 4, "#ffd66a", 0); } };
/** rambut sanggul + riasan: bulu mata, lipstik, pipi, anting */
HOOK.sanggul = (p, x, hc, o) => { const X = x + (o.facing || 0) * 14; for (const s of [-1, 1]) { p.ell(X + s * 58, hc + 50, 20, 12, "rgba(232,96,96,.4)", 0); for (const [a, b, c, d] of [[33, 18, 43, 14], [33, 24, 43, 24]]) p.stroke([[X + s * a, hc + b], [X + s * c, hc + d]], 3.6); } const y = hc + 63; p.poly([...curve([X - 23, y - 4], [X - 12, y - 1], [X - 6, y - 4], 6), ...curve([X - 6, y - 4], [X, y + 1], [X + 6, y - 4], 5), ...curve([X + 6, y - 4], [X + 12, y - 1], [X + 23, y - 4], 6), ...curve([X + 23, y - 4], [X, y + 25], [X - 23, y - 4], 12)], "#c9303c", 4); p.stroke(curve([X - 20, y - 2], [X, y + 10], [X + 20, y - 2], 10), 3.4, "#7a1420"); HOOK.rambut(p, x, hc, o); for (const s of [-1, 1]) { p.ell(x + s * 117, hc + 47, 9, 9, "#ffd23a", 5); p.ell(x + s * 117, hc + 63, 7, 10, "#fffaf0", 5); } };
/** kebaya: kutu baru, renda, bros */
HOOK.kebaya = (p, x, o) => { const C = o.cloth, T_ = mix(C, "#ffffff", 0.3); for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) { const a = x - 104 + i * 26 + (k % 2) * 13, b = 548 + k * 40; for (let n = 0; n < 4; n++) p.ell(a + 5 * Math.cos(n * 1.57), b + 5 * Math.sin(n * 1.57), 3.4, 3.4, "rgba(255,232,196,.55)", 0); } if (o.back) return; p.poly([[x - 52, 470], [x + 52, 470], [x + 22, 640], [x - 22, 640]], o.skin, 7); p.poly([[x - 40, 566], [x + 40, 566], [x + 24, 800], [x - 24, 800]], mul(C, [0.72, 0.66, 0.76]), 7); for (const s of [-1, 1]) { const L = [[x + s * 54, 474], [x + s * 30, 580], [x + s * 24, 800]]; p.stroke(L, 20); p.stroke(L, 11, "#ffe3a8"); } p.ell(x, 588, 14, 14, "#ffd23a", 7); p.ell(x, 588, 5, 5, "#fffaf0", 0); };

// ---------- celana panjang + sepatu kets, berdiri dan duduk ----------
/** duduk dilihat dari depan: lutut di depan, betis menggantung, satu pasang sepatu. o.ay = ayunan kaki */
const ketsDuduk = (p, x, o) => { const [c, sol, ak] = o.ks || ['#f7f4ee', '#ffffff', '#ff8a3c'], gl = mul(o.pant, [0.74, 0.7, 0.8]); if (o.back) { for (const s of [-1, 1]) limb(p, [x + s * 44, 770], null, [x + s * 52, 880], 44, o.pant, 10); return; }
  for (const s of [-1, 1]) { const ay = (o.ay || 0) * (s > 0 ? 1 : -1), kx = x + s * 46, ky = 806, fx = x + s * 50 + ay * 0.5, fy = 930 - Math.abs(ay) * 0.3; limb(p, [kx, ky], null, [fx, fy - 26], 42, o.pant, 10); p.poly([[fx - 27, fy - 40], [fx + 27, fy - 40], [fx + 29, fy - 16], [fx - 29, fy - 16]], o.pant, 9); p.poly([[fx - 20, fy - 50], [fx + 20, fy - 50], [fx + 20, fy - 34], [fx - 20, fy - 34]], o.pant, 0); p.stroke([[fx - 22, fy - 27], [fx + 22, fy - 27]], 4, gl);
    // sepatu dari depan: ujung karet membulat, lidah, tali
    const ty = fy - 4, sp = [...curve([fx - 26, ty - 14], [fx - 40, ty + 6], [fx - 37, ty + 30], 8), ...curve([fx - 30, ty + 44], [fx + 30, ty + 44], [fx + 37, ty + 30], 10), ...curve([fx + 40, ty + 6], [fx + 26, ty - 14], [fx + 20, ty - 16], 8)]; p.poly(sp, c, 10); p.poly([[fx - 12, ty - 16], [fx + 12, ty - 16], [fx + 14, ty + 10], [fx - 14, ty + 10]], ak, 5); for (const k of [-8, 0, 8]) p.stroke([[fx - 13, ty + k], [fx + 13, ty + k]], 4.5, '#ffffff'); p.poly([...curve([fx - 34, ty + 20], [fx, ty + 6], [fx + 34, ty + 20], 10), ...curve([fx + 35, ty + 38], [fx, ty + 46], [fx - 35, ty + 38], 10)], sol, 6); p.stroke(curve([fx - 34, ty + 33], [fx, ty + 41], [fx + 34, ty + 33], 10), 4, 'rgba(60,50,80,.4)'); }
  for (const s of [-1, 1]) { const kx = x + s * 45; p.ell(kx, 786, 44, 40, o.pant, 10); p.gradFill(ellPts(kx, 786, 40, 36), mix(o.pant, "#ffffff", 0.12), gl, DEF_LIGHT); p.stroke(curve([kx - 18, 806], [kx, 815], [kx + 18, 806], 6), 4, gl); } };
/** celana panjang + sepatu kets. o.ks = [warna sepatu, sol, aksen] */
HOOK.panjangKets = (p, x, o) => { const [c, sol, ak] = o.ks || ['#f7f4ee', '#ffffff', '#ff8a3c'], cr = o.cr || 0; for (const s of [-1, 1]) { const up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54, u = x + s * 43, v = 977 - up, X = (a) => u + s * a; if (o.back) { p.poly([[X(-26), v - 14], [X(-25), v - 50], [X(25), v - 50], [X(27), v - 14]], c, 9); p.poly([[X(-9), v - 48], [X(9), v - 48], [X(8), v - 22], [X(-8), v - 22]], ak, 5); p.poly(rrect(u - 32, v - 16, u + 32, v + 3, 7), sol, 8); }
    else { p.poly([[X(-27), v - 12], ...curve([X(-27), v - 34], [X(-26), v - 54], [X(-6), v - 54], 6), ...curve([X(14), v - 50], [X(46), v - 44], [X(47), v - 12], 10)], c, 9); p.poly([...curve([X(20), v - 14], [X(24), v - 38], [X(40), v - 32], 6), [X(45), v - 14]], sol, 5); p.stroke([[X(-20), v - 30], [X(-4), v - 18]], 8, ak); for (const q of [0, 1]) p.stroke([[X(2 + q * 9), v - 47 + q * 5], [X(14 + q * 8), v - 38 + q * 4]], 5); p.poly(rrect(Math.min(X(-32), X(52)), v - 15, Math.max(X(-32), X(52)), v + 3, 7), sol, 8); p.stroke([[X(-26), v - 5], [X(46), v - 5]], 3, 'rgba(60,50,80,.35)'); }
    const y = 916 - up; p.poly([[u - 27, y], [u + 27, y], [u + 28, y + 24], [u - 28, y + 24]], o.pant, 9); p.poly([[u - 20, y - 8], [u + 20, y - 8], [u + 20, y + 8], [u - 20, y + 8]], o.pant, 0); p.stroke([[u - 22, y + 14], [u + 22, y + 14]], 4, mul(o.pant, [0.74, 0.7, 0.78])); }
  if (!o.back) { p.stroke(curve([x - 58, 768 + cr], [x - 50, 790 + cr], [x - 34, 796 + cr], 6), 5, mul(o.pant, [0.66, 0.62, 0.72])); p.stroke(curve([x + 58, 768 + cr], [x + 50, 790 + cr], [x + 34, 796 + cr], 6), 5, mul(o.pant, [0.66, 0.62, 0.72])); } };
HOOK.panjangKets.duduk = ketsDuduk;

// ---------- gambar siap pakai dari tokoh ----------
/** pasfoto: tokoh apa pun sebagai foto di ID card, KTP, poster, atau bingkai. (x, y) pusat, w x t ukuran, k = skala tokoh. Untuk tekstur benda 3D: di world.js impor { Pen, pasfoto } dari './toon.js' lalu pasfoto(new Pen(c), TOKOH, w / 2, t / 2, w, t) di dalam cv() */
export const pasfoto = (p, tokoh, x, y, w, t, k = w / 440, ol = 6, latar = "#bcdcf0") => { const q = rrect(x - w / 2, y - t / 2, x + w / 2, y + t / 2, 5); p.poly(q, latar, 0); p.clip(q, () => withT(p, x, y, 0, k, k, () => { const g = p.g; g.save(); g.translate(x - 500, y - 408); man(p, { blink: 0, expr: "ramah", ...tokoh }); g.restore(); })); if (ol) p.poly([...q, q[0]], null, ol); };

// ---------- bentuk lama diganti otomatis ----------
/** hat 'hair', 'bun', dan 'cap' yang polos sekarang digambar dengan rambut dan topi sungguhan. Gaya rambutnya dipilih dari seed supaya orang di sekitar tokoh tidak kembar. Tokoh yang sudah memakai h1 tidak disentuh */
export const gayaTokoh = (o) => { const h = o.hat ?? "hair"; if (GAYA_LAMA[o.h1]) return { ...o, hat: "none", rb: GAYA_LAMA[o.h1], hb: o.hb || "rambutB" }; if (o.h1 === "clownTop") return { ...o, hat: "none", h0: o.h0 || "wigB", hb: o.hb || "wigBack" }; if (h === "hair" && (/^(rambut|perak|bando|sanggul|peci|topi|helm)/.test(o.h1 || "") || (!o.h1 && /^(peci|topi|hb)/.test(o.hb || "")))) return { ...o, hat: "none" }; if (o.h1 || !["hair", "bun", "cap"].includes(h)) return o; const hair = o.hair || "#2b242b"; if (h === "cap") return { ...o, hat: "none", h1: "topiBis", hb: o.hb || "topiBisB", topi: o.topi || o.cap, hair }; if (h === "bun") return { ...o, hat: "none", h0: o.h0 || "cepol", h1: "rambut", hb: o.hb || "rambutB", rb: "I", hair }; return { ...o, hat: "none", h1: "rambut", hb: o.hb || "rambutB", rb: o.rb || ["E", "F", "G", "A", "C", "K", "D"][(o.seed ?? 3) % 7], hair }; };

/** nama gaya, dipakai lembar katalog */ KATALOG.GAYA_LAMA = GAYA_LAMA;
for (const [r, n] of Object.entries({ A: "acak samping", B: "belah tengah", C: "cepak", D: "ikal", E: "belah samping", F: "jambul", G: "poni koma", H: "bob", I: "cepol", J: "sanggul", K: "klimis", L: "bangun tidur", M: "anak", N: "poni panjang", O: "basah", P: "jabrik", Q: "poni disemir", R: "bekas helm" })) RB[r].nama = n;
// 11-rig.js: lengan yang terangkat di depan badan (dipakai semua orang) dan orang bersendi manRig (orang yang banyak akting: menyender, memegang, berjalan, menoleh).
import { keKanvas, keDada, putarT } from './rig.js';
/** lengan baju pendek di samping badan (tokoh dengan lengan: 'pendek'): kulit dari tengah lengan ke tangan */
const lenganPendek = (p, Q, sl, skin) => { const n = Q.length, k = Math.round(n * 0.4), a = Q[k], b = Q[k - 2], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / d, (a[1] - b[1]) / d], v = [-u[1], u[0]], P = (e, f) => [a[0] + u[0] * e + v[0] * f, a[1] + u[1] * e + v[1] * f]; p.ol = 9; p.line(Q.slice(k - 2), skin, 34); p.line(Q.slice(0, k), sl, 34); p.poly([P(-22, -24), P(9, -28), P(9, 28), P(-22, 24)], sl, 9); p.poly([P(-26, -15), P(-8, -18), P(-8, 18), P(-26, 15)], sl, 0); p.stroke([P(-3, -22), P(-3, 22)], 4, mix(sl, '#ffffff', 0.3)); };
/** Lengan di depan badan. Urutan gambarnya wajib begini: kulit di atas siku, lengan baju, lengan bawah, sambungan siku. Tangan dan bendanya digambar sesudahnya.
    S bahu, K siku, H tangan. pendek = lengan baju pendek. Sudut di siku jangan kurang dari 15 derajat, supaya lengan bajunya tetap kelihatan menyambung dari bahu */
const lenganDepan = (p, S, K, H, sl, skin, s, pendek = false, hias = null) => { const t = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], d = Math.hypot(K[0] - S[0], K[1] - S[1]) || 1, u = [(K[0] - S[0]) / d, (K[1] - S[1]) / d], v = [-u[1], u[0]], U = t(S, K, 0.6), P = (e, f) => [U[0] + u[0] * e + v[0] * f, U[1] + u[1] * e + v[1] * f], tepi = mix(sl, '#ffffff', 0.3), isi = mix(sl, '#ffffff', 0.07); p.ol = 9;
  if (pendek) { p.line([t(S, K, 0.5), K], skin, 32); p.line([S, U], isi, 35); p.poly([P(-20, -22), P(8, -26), P(8, 26), P(-20, 22)], isi, 9); p.poly([P(-27, -16), P(-8, -18), P(-8, 18), P(-27, 16)], isi, 0); p.stroke([P(-3, -20), P(-3, 20)], 4, tepi); p.line([K, H], skin, 31); p.line([t(K, U, 0.42), K, t(K, H, 0.4)], skin, 31.5, false); }
  else { p.line([S, K], isi, 35); p.line([K, H], isi, 34); p.line([t(K, S, 0.35), K, t(K, H, 0.35)], isi, 34.5, false); const f = Math.hypot(H[0] - K[0], H[1] - K[1]) || 1, a = [(H[0] - K[0]) / f, (H[1] - K[1]) / f], b = [-a[1], a[0]], C = t(H, K, Math.min(0.4, 24 / f)); p.stroke([[C[0] + b[0] * 17, C[1] + b[1] * 17], [C[0] - b[0] * 17, C[1] - b[1] * 17]], 5, mul(sl, [0.62, 0.6, 0.7])); }
  if (hias) hias(p, [...Array(13).keys()].map((i) => t(S, K, i / 12)).concat([...Array(12).keys()].map((i) => t(K, H, (i + 1) / 12))));
  p.stroke([[S[0] + u[0] * 8 + v[0] * s * 10, S[1] + u[1] * 8 + v[1] * s * 10], [S[0] + u[0] * d * 0.42 + v[0] * s * 10, S[1] + u[1] * d * 0.42 + v[1] * s * 10]], 4, tepi);
  const f = Math.hypot(H[0] - K[0], H[1] - K[1]) || 1, n = [-(H[1] - K[1]) / f, (H[0] - K[0]) / f], q = n[1] > 0 ? 1 : -1; p.stroke([t(K, H, 0.12), t(K, H, 0.62)].map(([a, b]) => [a + n[0] * q * 10, b + n[1] * q * 10]), 5, mul(pendek ? skin : sl, [0.78, 0.64, 0.68])); };
const sepatuRig = (o) => o.ks || [o.shoe || '#f7f4ee', '#ffffff', '#ff8a3c'], glR = (o) => mul(o.pant, [0.7, 0.67, 0.78]);
const sepatuDepanR = (p, u, v, o) => { const [c, sol, ak] = sepatuRig(o), ty = v - 34, sp = [...curve([u - 25, ty - 18], [u - 39, ty + 4], [u - 36, ty + 26], 8), ...curve([u - 30, ty + 40], [u + 30, ty + 40], [u + 36, ty + 26], 10), ...curve([u + 39, ty + 4], [u + 25, ty - 18], [u + 20, ty - 20], 8)]; p.poly(sp, c, 9); p.poly([...curve([u - 34, ty + 14], [u, ty + 2], [u + 34, ty + 14], 10), ...curve([u + 36, ty + 28], [u, ty + 44], [u - 36, ty + 28], 10)], sol, 7); p.poly([[u - 13, ty - 22], [u + 13, ty - 22], [u + 11, ty + 4], [u - 11, ty + 4]], ak, 5); for (const k of [0, 1]) p.stroke([[u - 13, ty - 10 + k * 10], [u + 13, ty - 12 + k * 10]], 5, '#ffffff'); };
const sepatuSampingR = (p, u, v, d, rot, o) => { const [c, sol, ak] = sepatuRig(o), X = (a) => u + d * a; withT(p, u, v - 40, rot, 1, 1, () => { p.poly([[X(-27), v - 12], ...curve([X(-27), v - 34], [X(-26), v - 54], [X(-6), v - 54], 6), ...curve([X(14), v - 50], [X(46), v - 44], [X(47), v - 12], 10)], c, 9); p.poly([...curve([X(20), v - 14], [X(24), v - 38], [X(40), v - 32], 6), [X(45), v - 14]], sol, 5); p.stroke([[X(-20), v - 30], [X(-4), v - 18]], 8, ak); for (const k of [0, 1]) p.stroke([[X(2 + k * 9), v - 47 + k * 5], [X(14 + k * 8), v - 38 + k * 4]], 5); p.poly(rrect(Math.min(X(-32), X(52)), v - 15, Math.max(X(-32), X(52)), v + 3, 7), sol, 8); }); };
const sepatuBlkgR = (p, u, v, o) => { const [c, sol, ak] = sepatuRig(o); p.poly([[u - 26, v - 14], [u - 25, v - 50], [u + 25, v - 50], [u + 27, v - 14]], c, 9); p.poly([[u - 9, v - 48], [u + 9, v - 48], [u + 8, v - 22], [u - 8, v - 22]], ak, 5); p.poly(rrect(u - 32, v - 16, u + 32, v + 3, 7), sol, 8); };
/** satu kaki: pinggul ikut badan, telapak menapak di tempatnya, lutut menekuk sesuai jaraknya. jln = fase langkah, lat = arah jalan di layar (-1 kiri, 1 kanan) */
const kakiRig = (p, s, o) => { const lat = o.lat || 0, jl = o.jln !== undefined, f = (o.jln || 0) + (s > 0 ? Math.PI : 0), k = o.ljk ?? 1, up = jl ? Math.max(0, Math.sin(f)) * 40 * k : 0, F = (s < 0 ? o.fL : o.fR) || [s < 0 ? -47 : 50, s < 0 ? -6 : 0];
  const u = 500 + (jl ? s * 40 * (1 - 0.72 * Math.abs(lat)) + lat * -62 * Math.cos(f) * k : F[0]), v = 966 + (jl ? 0 : F[1]) - up, hip = keKanvas(o, 'pinggul', [500 + s * 34 * (1 - 0.4 * Math.abs(lat)), 744]), rot = jl ? lat * (up > 1 ? 24 * Math.cos(f) * -1 : 0) : 0, ank = [u, v - 54], dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = Math.hypot(dx, dy) || 1, e = Math.min(44, Math.sqrt(Math.max(0, 84 * 84 - d * d / 4)) * (jl ? 0.85 : 0.6) + 3), arah = Math.abs(lat) > 0.3 ? Math.sign(lat) : s, nx = dy / d, ny = -dx / d, sg = nx * arah > 0 ? 1 : -1, L = [hip[0] + dx * 0.48 + nx * sg * e, hip[1] + dy * 0.48 + ny * sg * e];
  p.ol = 10; p.line(curve(hip, L, ank, 16), o.pant, 46); const g = glR(o), m = L; if (!o.back) { p.stroke(curve([m[0] - 13, m[1] - 2], [m[0], m[1] + 8], [m[0] + 14, m[1] - 4], 6), 5, g); p.stroke(curve([m[0] + arah * 14, m[1] - 62], [m[0] + arah * 18, m[1] - 30], [m[0] + arah * 15, m[1] - 10], 6), 4, g); }
  if (Math.abs(lat) > 0.3) sepatuSampingR(p, u, v + 2, Math.sign(lat), rot, o); else if (o.back) sepatuBlkgR(p, u, v + 2, o); else sepatuDepanR(p, u, v, o);
  withT(p, u, v - 40, rot, 1, 1, () => { p.poly([[u - 29, v - 74], [u + 29, v - 74], [u + 30, v - 50], [u - 30, v - 50]], o.pant, 9); p.poly([[u - 21, v - 88], [u + 21, v - 88], [u + 21, v - 64], [u - 21, v - 64]], o.pant, 0); p.stroke([[u - 24, v - 57], [u + 24, v - 57]], 4, g); }); };
/** Orang bersendi. Baju, rambut, topi, dan muka sama dengan man(). Posenya:
    tL, tR = [X, Y, di depan badan 0/1, siku ke samping, siku Y] letak tangan di kanvas (kanvas tidak ikut badan, jadi tangan yang bertumpu tetap menempel);
    px, py geser pinggul · ba putar badan · bb putar dada · nf bahu naik · nk leher · headTilt · nd muka turun/naik · gv kacamata ikut naik/turun; jln, ljk, lat = berjalan */
export const manRig = (p, o0 = {}) => { const o = gayaTokoh({ cloth: '#5aa9d6', pant: '#3d4468', ...o0, skin: o0.skin ?? '#ecbd92' }), x = 500, light = o.light || DEF_LIGHT, th = thickAngle(light), sl = o.cloth, skin = o.skin, lat = o.lat || 0, pendek = o.lengan === 'pendek', hias = pendek ? null : LENGAN[o.bx];
  const w0 = (fn) => withT(p, 500, 742, o.ba || 0, 1, 1, fn, o.px || 0, o.py || 0), dada = (fn) => w0(() => withT(p, 500, 690, o.bb || 0, 1, 1, fn, 0, -(o.nf || 0)));
  if (o.mid && o.mid !== 'panjangKets') w0(() => HOOK[o.mid](p, x, o)); else for (const s of lat > 0.3 ? [-1, 1] : lat < -0.3 ? [1, -1] : [-1, 1]) kakiRig(p, s, o);
  const lengan = (s) => { const T = (s < 0 ? o.tL : o.tR) || [500 + s * 104, 712, 0, 98, 640], H = keDada(o, T), S = [x + s * 82 * (1 - 0.35 * Math.abs(lat)), 566], K = [500 + s * T[3], T[4]]; p.ol = 9; if (T[2] > 0.5) lenganDepan(p, S, K, H, sl, skin, s, pendek, hias); else { const Q = curve(S, K, H, 24); if (pendek) lenganPendek(p, Q, sl, skin); else { p.line(Q, sl, 34); if (hias) hias(p, Q); } } const it = s > 0 ? o.hr : o.hl; if (it) HOOK[it](p, H[0], H[1], s, o); p.ell(H[0], H[1], 20, 19, o.glove || skin, 8); }, depan = (s) => ((s < 0 ? o.tL : o.tR) || [])[2] > 0.5;
  for (const s of [-1, 1]) if (!depan(s)) dada(() => lengan(s));
  // badan melengkung di pinggang, bukan berputar kaku
  const tp = blobPts(x, 628, { a: 98 * (1 - 0.1 * Math.abs(lat)), b: 140, nTop: 2.2, nBot: 2.9, egg: 0.13, asym: 0, rot: 0, noise: 0.005, seed: 3 }).map(([a, b]) => { const u = Math.min(1, Math.max(0, (772 - b) / 170)), t = u * u * (3 - 2 * u), r = putarT([a, b], (o.bb || 0) * t, 500, 690); return [r[0], r[1] - (o.nf || 0) * t]; });
  w0(() => { p.gradFill(tp, sl, mul(sl, [0.62, 0.62, 0.74]), light); if (o.bx || o.apron) p.clip(tp, () => withT(p, 500, 690, o.bb || 0, 1, 1, () => { if (o.bx) HOOK[o.bx](p, x, o); if (o.apron && !o.back) { p.poly([[x - 54, 520], [x + 54, 520], [x + 78, 800], [x - 78, 800]], o.apron, 7); p.poly(rrect(x - 40, 650, x + 40, 706, 8), mul(o.apron, [0.9, 0.88, 0.84]), 5); } }, 0, -(o.nf || 0))); p.inkRing(tp, 12, th); });
  dada(() => withT(p, 500, 520, 0, 1, 1, () => man(p, { ...o, kepala: 1, tk: 1, mid: undefined, sit: undefined, belly: 0, coat: undefined, tie: undefined, steth: undefined, lean: 0, cr: 0, hl: undefined, hr: undefined }), o.nk || 0, 0));
  for (const s of [-1, 1]) if (depan(s)) dada(() => lengan(s)); };
/** ujung jari yang menjepit benda 3D: kartu tersendiri di depan bendanya. o.xy = letak tangan */
export const jariJepit = (p, o = {}) => { const [x, y] = o.xy || [500, 500]; for (let i = 0; i < 2; i++) p.ell(x - 5 + i * 11, y + 6, 8, 11, o.skin || '#d99a6c', 4); };
/** HP di tangan kanan dilihat dari belakang HP: telapak di tepi HP, empat jari melingkar ke punggungnya */
HOOK.hpB = (p, x, y, s, o) => withT(p, x, y, o.hr_ ?? -6, 1, 1, () => { const a = x - s * 38, b = y - 34, X = (n) => a + s * n, C = o.skin || '#d99a6c', kt = (n, m) => [Math.min(X(n), X(m)), Math.max(X(n), X(m))]; p.poly(rrect(a - 40, b - 74, a + 40, b + 74, 14), '#20242e', 10); p.gradFill(rrect(a - 35, b - 69, a + 35, b + 69, 11), '#4c5568', '#171a22', DEF_LIGHT); p.poly(rrect(a + 2, b - 64, a + 32, b - 24, 9), '#11141b', 5); for (const [u, v] of [[11, -54], [24, -34]]) { p.ell(a + u, b + v, 8, 8, '#0a0c12', 4); p.ell(a + u - 2, b + v - 2, 2.6, 2.6, '#8fb4ff', 0); } for (let i = 0; i < 4; i++) { const [l, r] = kt(-8 + Math.abs(i - 1) * 5, 48), q = rrect(l, b + 2 + i * 17, r, b + 19 + i * 17, 8.5); p.gradFill(q, C, mul(C, [0.8, 0.66, 0.7]), DEF_LIGHT); p.poly([...q, q[0]], null, 7); } });
/** mata menatap ke atas, muka jaim (datar, ditahan), dan muka tanpa mulut KHUSUS saat ada benda di bibir */
Object.assign(FACE, { tatapAtas: { eye: ["atas", "atas"], brow: [-1, 4], mouth: "dash" }, jaim: { eye: ["lid", "lid"], brow: [4, 4], mouth: "dash" }, bendaDiBibir: { eye: ["slit", "slit"], brow: [8, 8], mouth: "tanpa" } });
/** setetes air mata kecil yang lolos. o.pj 0..1 */
HOOK.airDikit = (p, x, hc, o) => { const k = o.pj || 0; if (k <= 0) return; const X = x + 41, y0 = hc + 50 + (o.nd || 0), y = y0 + 44 * k, r = 4 + 3.4 * Math.min(1, k * 3); p.stroke([[X - 1, y0], [X, y - r]], 4, "rgba(190,226,255,.55)"); p.poly([[X, y - r * 2.1], ...ellPts(X, y, r, r * 1.15, -20, 200)], "#bfe4ff", 4); p.ell(X - r * 0.3, y - r * 0.1, r * 0.28, r * 0.4, "#ffffff", 0); };

KATALOG.BAWAAN = { HOOK: { ...HOOK }, RB: { ...RB } }; // sebelum gambar milik film: dipakai character.py untuk membedakan buatan sendiri dari pustaka
// ===== main-character.js =====
// Tokoh original dari ciri foto pemilik film; bukan salinan tokoh pustaka.
export const PROFIL = { nama: 'Nanda', prompt: 'Tokoh baru referensi foto asli saya: rambut belah tengah cokelat gelap, wajah muda, kaus putih, kalung tipis, celana jeans hitam lebar, jam tangan, sepatu putih. Tetap rokok.', sifat: 'Tenang di luar, menyimpan sedih.', ciri: ['rambut belah tengah cokelat gelap', 'kaus putih dan kalung tipis polos tanpa liontin', 'jeans hitam lebar', 'jam tangan hitam', 'sepatu putih'] };

RB.NANDA = { c: '#3a241c', kx: 0.94, ky: 0.99,
  depan: (f) => ({ d: [[...curve([-120, 34], [-152, -50], [-110, -118], 12), ...curve([-110, -118], [-58, -168], [4, -156], 12), ...curve([4, -156], [82, -170], [114, -114], 12), ...curve([114, -114], [154, -50], [120, 34], 12), [106, 28], ...curve([104, -12], [94, -68], [6, -132], 14), ...curve([-2, -132], [-96, -66], [-106, -12], 14), [-106, 28]]],
    l: [lok(-18, -140, -146, 18, 28, 64), lok(28, -140, 146, 14, 28, -64), lok(-4, -144, -124, 42, 29, 76), lok(16, -144, 124, 40, 29, -76), lok(2, -142, -104 + f, 16, 28, 58), lok(12, -142, 106 + f, 12, 28, -58), lok(4, -140, -78 + f, -22, 24, 38), lok(12, -140, 82 + f, -26, 24, -38), lok(-2, -152, -42, -174, 15, 8), lok(18, -152, 56, -172, 15, -8)] }),
  blk: () => ({ d: [[...curve([-114, 48], [-154, -50], [-110, -118], 12), ...curve([-110, -118], [-64, -166], [4, -166], 12), ...curve([4, -166], [80, -166], [114, -114], 12), ...curve([114, -114], [154, -50], [114, 48], 12), ...curve([100, 94], [0, 120], [-100, 94], 14)]],
    l: [lok(-72, 12, -90, 114, 24, 8), lok(72, 12, 90, 114, 24, -8), lok(-36, 22, -44, 128, 25, 6), lok(36, 22, 44, 128, 25, -6), lok(0, 26, 2, 132, 24, 4), lok(-28, -140, -148, 24, 28, 56), lok(36, -140, 148, 24, 28, -56), lok(-14, -148, -104, 62, 31, 52), lok(22, -148, 104, 62, 31, -52), lok(4, -152, 0, 86, 31, 12)] }) };

HOOK.kaosNanda = (p, x, o) => {
  const shade = mul(o.cloth, [0.82, 0.84, 0.9]);
  krah(p, x, o, shade);
  p.stroke([[x - 88, 548], [x - 76, 742]], 5, shade);
  p.stroke([[x + 88, 548], [x + 76, 742]], 5, shade);
  p.poly(rrect(x - 104, 742, x + 104, 768, 5), shade, 6);
  if (!o.back) {
    p.stroke(curve([x - 48, 512], [x, 574], [x + 48, 512], 18), 5, '#8b929e');
  }
  p.stroke([[x + 94, 690], [x + 102, 694]], 4, '#20242c');
};

export const UTAMA = { cloth: '#f4f1e8', pant: '#20242c', skin: '#e2a878', hair: '#3a241c', hat: 'none', h1: 'rambut', hb: 'rambutB', rb: 'NANDA', bx: 'kaosNanda', mid: 'jeansLebarNanda', ks: ['#ffffff', '#eef1f4', '#20242c'] };


/** Jeans hitam lebar + sepatu putih, mengikuti langkah m()/rig() */
HOOK.jeansLebarNanda = (p, x, o) => {
  const gl = mul(o.pant, [0.72, 0.7, 0.8]);
  for (const s of [-1, 1]) {
    let u, v;
    if (o.jln !== undefined) { const f = o.jln + (s > 0 ? Math.PI : 0), lat = o.lat || 0; u = x + s * 42 * (1 - 0.72 * Math.abs(lat)) + lat * -62 * Math.cos(f); v = 966 - Math.max(0, Math.sin(f)) * 40; }
    else if (o.fL || o.fR) { const F = (s < 0 ? o.fL : o.fR) || [s * 48, 0]; u = x + F[0]; v = 966 + F[1]; }
    else { const up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54; u = x + s * 44; v = 966 - up; }
    const hip = x + s * 34, top = 738 + (o.cr || 0);
    p.poly([[hip - 34, top], [hip + 34, top], [u + 50, v - 48], [u + 52, v - 18], [u - 52, v - 18], [u - 50, v - 48]], o.pant, 10);
    p.stroke([[u - 46, v - 34], [u + 46, v - 34]], 5, gl);
    p.stroke(curve([hip + s * 18, top + 34], [u + s * 24, (top + v) / 2], [u + s * 30, v - 52], 10), 4, gl);
    // sepatu putih lebar
    p.poly([[u - 42, v - 20], [u + 30, v - 20], ...curve([u + 58, v - 12], [u + 62, v + 8], [u + 48, v + 14], 8), [u - 46, v + 14], ...curve([u - 54, v], [u - 50, v - 16], [u - 42, v - 20], 6)], '#ffffff', 9);
    p.poly(rrect(u - 50, v + 8, u + 54, v + 22, 7), '#eef1f4', 8);
  }
  if (!o.back) for (const s of [-1, 1]) p.stroke(curve([x + s * 62, 762], [x + s * 52, 788], [x + s * 34, 794], 6), 5, gl);
};
HOOK.jeansLebarNanda.duduk = (p, x, o) => { for (const s of [-1, 1]) { const u = x + s * 52; p.poly([[x + s * 20, 770], [x + s * 78, 790], [u + 50, 918], [u - 50, 918]], o.pant, 10); p.poly(rrect(u - 48, 912, u + 52, 946, 12), '#ffffff', 9); } };


/** Jam tangan hitam mengikuti lengan kiri */
LENGAN.kaosNanda = (p, Q) => { const q = Q[Math.max(0, Q.length - 4)]; if (q[0] < 500) return; p.ell(q[0], q[1], 25, 25, '#20242c', 8); p.ell(q[0], q[1], 16, 16, '#d9e6ee', 0); p.stroke([[q[0], q[1]], [q[0], q[1] - 10]], 4, '#20242c'); p.stroke([[q[0], q[1]], [q[0] + 8, q[1] + 4]], 4, '#20242c'); };

// ===== cast.js milik film ini =====
// Properti original film hujan malam.
HOOK.rokok = (p,x,y,s,o) => { p.stroke([[x,y],[x+s*92,y-14]],12,'#f5f0e6'); p.stroke([[x+s*72,y-11],[x+s*94,y-15]],12,'#ff8a2a'); p.ell(x+s*96,y-15,6,6,'#ffd23a',0); for(let i=0;i<3;i++) p.stroke(curve([x+s*(68+i*7),y-22-i*10],[x+s*(92+i*12),y-82-i*30],[x+s*(66+i*20),y-142-i*38],12),6-i,'rgba(220,230,245,.5)'); };
HOOK.korek = (p,x,y,s,o) => { p.poly(rrect(x-20,y-4,x+20,y+66,8),'#202b3d',8); p.poly(rrect(x-20,y-18,x+20,y+2,5),'#8a94a4',6); p.poly([[x,y-76],[x+24,y-24],[x,y-8],[x-24,y-24]],'#ffb02e',6); p.poly([[x,y-50],[x+11,y-22],[x,y-10],[x-11,y-22]],'#fff0a0',0); for(let i=0;i<7;i++) p.stroke([[x,y-24],[x+(i-3)*13,y-58-Math.abs(i-3)*5]],3,'#ffd23a'); };
// Liontin hati love utuh emas-merah dengan retakan patah; bentuk ❤ harus terbaca seketika.
export const liontinPatah = (p,o={}) => { const y=o.y||620;
  const heart=(cx,cy,w,h)=>[
    ...curve([cx,cy-h*.32],[cx-w*.08,cy-h*.54],[cx-w*.27,cy-h*.56],18),
    ...curve([cx-w*.27,cy-h*.56],[cx-w*.50,cy-h*.54],[cx-w*.52,cy-h*.22],18),
    ...curve([cx-w*.52,cy-h*.24],[cx-w*.49,cy+h*.12],[cx,cy+h*.50],22),
    ...curve([cx,cy+h*.50],[cx+w*.49,cy+h*.12],[cx+w*.52,cy-h*.24],22),
    ...curve([cx+w*.52,cy-h*.22],[cx+w*.50,cy-h*.54],[cx+w*.27,cy-h*.56],18),
    ...curve([cx+w*.27,cy-h*.56],[cx+w*.08,cy-h*.54],[cx,cy-h*.32],18)];
  // rantai V dua sisi menyambung ke ring tepat di lekuk atas hati
  p.stroke([[300,y-360],[500,y-198]],8,'#8a5a10'); p.stroke([[700,y-360],[500,y-198]],8,'#8a5a10');
  for(const side of [-1,1]) for(let i=0;i<10;i++){ const t=i/9, x=500+side*(200-200*t), yy=(y-360)+t*162; p.ell(x,yy,13,18,'rgba(255,205,82,.55)',5); }
  p.ell(500,y-198,30,30,'rgba(255,205,82,.18)',10);
  p.poly([[500,y-170],[468,y-128],[532,y-128]],'#d99a22',8);
  const outer=heart(500,y,478,510), inner=heart(500,y+4,406,438);
  p.poly(outer.map(([x,yy])=>[x+16,yy+20]),'rgba(0,0,0,.42)',0);
  p.gradFill(outer,'#ffe98f','#a96d0d',DEF_LIGHT); p.poly(outer,null,12);
  p.gradFill(inner,'#ff5b72','#8f0f2d',DEF_LIGHT); p.poly(inner,null,7);
  // retakan patah zig-zag dari lekuk atas ke ujung bawah, tanpa menghilangkan siluet love
  const crack=[[500,y-142],[466,y-82],[526,y-38],[470,y+28],[524,y+82],[488,y+142],[500,y+218]];
  p.stroke(crack,17,'rgba(45,8,18,.88)'); p.stroke(crack,6,'#ffd977');
  p.stroke(curve([350,y-190],[292,y-105],[330,y+8],16),15,'rgba(255,255,255,.48)');
  p.ell(358,y-184,48,20,'rgba(255,255,255,.62)',0);
  p.stroke(curve([650,y-190],[708,y-105],[670,y+8],16),10,'rgba(255,190,205,.34)');
};
export const hpChat = (p,o={}) => { p.poly(rrect(270,70,730,930,52),'#0b0f18',15); p.gradFill(rrect(294,96,706,904,40),'#101827','#070b14',DEF_LIGHT);
  p.g.fillStyle='#e8eef8'; p.g.font='600 34px Fredoka'; p.g.textAlign='left'; p.g.fillText('23.47',330,150);
  // foto profil seperti referensi: avatar lingkaran merah muda, siluet putih, hati merah, online
  p.ell(382,196,58,58,'#e75480',6);
  p.g.save(); p.g.beginPath(); p.g.arc(382,196,54,0,Math.PI*2); p.g.clip();
  p.g.fillStyle='#fff'; p.g.beginPath(); p.g.arc(382,181,25,0,Math.PI*2); p.g.fill();
  p.g.beginPath(); p.g.ellipse(382,245,43,34,0,Math.PI,Math.PI*2); p.g.fill(); p.g.restore();
  p.g.fillStyle='#ff2445'; p.g.font='700 54px Fredoka'; p.g.textAlign='left'; p.g.fillText('❤',455,205);
  p.g.fillStyle='#dbe7f5'; p.g.font='600 27px Fredoka'; p.g.fillText('online',458,240);
  const bubble=(t,y,right,c)=>{ const x=right?392:322,w=right?286:330; p.poly(rrect(x,y,x+w,y+104,28),c,5); p.g.fillStyle='#fff'; p.g.font='600 30px Fredoka'; p.g.textAlign='left'; t.split('\n').forEach((l,i)=>p.g.fillText(l,x+24,y+44+i*38)); };
  bubble('Aku sudah\nberangkat.',300,true,'#2f7fe0'); bubble('Maaf... aku nggak\nbisa lanjut lagi.',452,false,'#26344a'); bubble('Hubungan kita nggak\ndirestui ayahku.',604,false,'#26344a');
  p.poly(rrect(330,800,590,862,31),'#1a2436',4); p.g.fillStyle='#8fa0b8'; p.g.font='500 28px Fredoka'; p.g.fillText('Tulis pesan',356,842); p.ell(652,831,27,27,'#2f7fe0',4); };
export const engineStart = (p,o={}) => {
  p.gradFill(rrect(30,20,970,980,58),'#232a36','#070a11',DEF_LIGHT);
  p.ell(500,478,252,252,'rgba(90,190,255,.14)',0); p.ell(500,478,205,205,'#05080f',10); p.ell(500,478,184,184,'#111927',4);
  p.arc(500,478,184,184,0,360,13,'rgba(205,242,255,.98)'); p.arc(500,478,202,202,0,360,34,'rgba(95,195,255,.20)');
  p.g.fillStyle='#f4fbff'; p.g.font='700 58px Fredoka'; p.g.textAlign='center'; p.g.fillText('ENGINE',500,462); p.g.fillText('START',500,532);
  // satu jari telunjuk ramping dari kanan bawah; ujungnya benar-benar menekan cincin tombol
  const finger=[...curve([1010,900],[900,790],[790,690],18),...curve([790,690],[705,612],[650,592],14),...curve([650,592],[612,582],[606,624],12),...curve([606,624],[618,672],[680,706],12),...curve([700,724],[820,800],[930,1010],18)];
  p.poly(finger.map(([x,y])=>[x-10,y+14]),'rgba(0,0,0,.35)',0);
  p.gradFill(finger,'#f0bd93','#c98255',DEF_LIGHT); p.poly(finger,null,10);
  p.g.save(); p.g.translate(654,626); p.g.rotate(-.72); p.g.beginPath(); p.g.ellipse(0,0,42,30,0,0,Math.PI*2); p.g.fillStyle='#f7d7bd'; p.g.fill(); p.g.lineWidth=7; p.g.strokeStyle='#33241f'; p.g.stroke(); p.g.restore();
  p.stroke(curve([800,724],[842,762],[888,790],10),6,'rgba(122,72,42,.42)');
  p.arc(500,478,196,196,18,64,14,'rgba(225,248,255,.72)');
};
export const riakLiontin = (p,o={}) => { for(let i=0;i<5;i++) p.arc(500,560,62+i*54,(62+i*54)*.30,0,360,6,'rgba(190,225,255,.72)');
  for(let i=0;i<18;i++){ const a=i/18*6.28, r=54+(i%4)*22; p.ell(500+Math.cos(a)*r,548+Math.sin(a)*r*.28-Math.abs(Math.sin(a))*34,5,9,'rgba(230,245,255,.9)',0); }
  p.ell(500,550,58,17,'rgba(255,255,255,.82)',0); };
FACE.sedihMalam = { eye:['lid','lid'], brow:[5,5], mouth:'wave' };

export const rokokBibir=(p,o={})=>{
  // filter cokelat masuk di sudut bibir, batang putih hampir horizontal miring turun sedikit
  p.stroke([[408,496],[790,566]],42,'#241a16');
  p.stroke([[420,498],[548,522]],30,'#d98a3d');
  p.stroke([[548,522],[748,559]],30,'#f8f3e9');
  p.stroke([[716,553],[772,564]],30,'#ff7a26');
  p.ell(786,567,24,24,'rgba(255,140,40,.38)',0); p.ell(786,567,13,13,'#ffd23a',0);
  p.ell(438,501,25,13,'#b85c68',5); p.stroke(curve([398,498],[430,512],[466,506],10),7,'#6e3038');
  for(let i=0;i<2;i++) p.stroke(curve([790+i*16,548-i*14],[852+i*22,448-i*34],[820+i*34,330-i*30],14),13-i*4,'rgba(214,226,240,.13)');
};
export const korekBesar=(p,o={})=>{
  // lengan kaus putih menyambung ke tangan, bukan tangan melayang
  p.poly([[300,1000],[360,790],[470,700],[610,730],[700,850],[720,1000]],'#eef2f8',11);
  p.poly([[360,790],[470,700],[610,730],[650,800],[520,850],[410,850]],'#dbe4f2',0);
  // tangan menggenggam badan korek; ibu jari di roda, empat jari melilit sisi depan
  p.poly(curve([360,980],[350,800],[430,700],16).concat(curve([430,700],[520,650],[620,700],14),curve([620,700],[700,770],[690,980],16)),'#dfa273',11);
  p.poly(rrect(438,650,562,940,24),'#17202e',12); p.poly(rrect(438,610,562,664,14),'#9aa5b5',9);
  p.ell(500,628,34,18,'#596579',6); p.poly(rrect(462,730,538,790,8),'rgba(122,199,79,.62)',0);
  for(let i=0;i<4;i++){ const y=716+i*58; p.poly(curve([424,y],[500,y-28],[584,y+4],12).concat(curve([584,y+4],[592,y+38],[520,y+48],10),curve([520,y+48],[452,y+50],[424,y+28],10)),i%2?'#e8ad7d':'#f0bd93',8); }
  p.poly(curve([610,690],[560,610],[492,590],14).concat(curve([492,590],[452,592],[452,632],10),curve([452,632],[510,680],[580,730],12)),'#f0bd93',9);
  p.poly(curve([500,420],[552,508],[524,578],12).concat(curve([524,578],[500,600],[476,578],8),curve([476,578],[448,508],[500,420],12)),'rgba(255,150,40,.94)',0);
  p.poly(curve([500,488],[530,532],[516,570],10).concat(curve([516,570],[500,582],[484,570],8),curve([484,570],[470,532],[500,488],10)),'rgba(255,240,175,.96)',0);
  p.ell(500,574,13,20,'rgba(120,190,255,.80)',0);
};

// jeans bercelah: dua kaki terbaca terpisah, tidak seperti rok (override film)
HOOK.jeansLebarNanda = (p, x, o) => {
  const gl = mul(o.pant, [0.78, 0.76, 0.88]);
  for (const s of [-1, 1]) {
    let u, v;
    if (o.jln !== undefined) { const f = o.jln + (s > 0 ? Math.PI : 0), lat = o.lat || 0; u = x + s * 52 * (1 - 0.72 * Math.abs(lat)) + lat * -62 * Math.cos(f); v = 966 - Math.max(0, Math.sin(f)) * 40; }
    else if (o.fL || o.fR) { const F = (s < 0 ? o.fL : o.fR) || [s * 54, 0]; u = x + F[0]; v = 966 + F[1]; }
    else { const up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54; u = x + s * 54; v = 966 - up; }
    const hip = x + s * 40, top = 738 + (o.cr || 0);
    p.poly([[hip - 30, top], [hip + 30, top], [u + 46, v - 48], [u + 48, v - 18], [u - 44, v - 18], [u - 42, v - 48]], o.pant, 10);
    p.stroke([[u - 42, v - 34], [u + 44, v - 34]], 5, gl);
    p.stroke(curve([hip + s * 16, top + 36], [u + s * 22, (top + v) / 2], [u + s * 28, v - 54], 10), 4, gl);
    p.poly([[u - 42, v - 20], [u + 30, v - 20], ...curve([u + 58, v - 12], [u + 62, v + 8], [u + 48, v + 14], 8), [u - 46, v + 14], ...curve([u - 54, v], [u - 50, v - 16], [u - 42, v - 20], 6)], '#ffffff', 9);
    p.poly(rrect(u - 50, v + 8, u + 54, v + 22, 7), '#eef1f4', 8);
  }
  if (!o.back) for (const s of [-1, 1]) p.stroke(curve([x + s * 62, 762], [x + s * 52, 788], [x + s * 34, 794], 6), 5, gl);
};
