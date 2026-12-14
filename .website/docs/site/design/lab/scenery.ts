// Original vector landscapes. A shared source keeps thumbnails, the canvas and PNG exports in sync.
const palettes = [
    ["#84c8c8", "#ffedc0", "#fffae7", "#9bbfb5", "#64a09c", "#387f7d", "#155656", "#063637", "#9ad9ca"],
    ["#edab84", "#ffe4ac", "#fff6cd", "#dea485", "#c3735d", "#92545b", "#593c51", "#302936", "#ecb397"],
    ["#172f60", "#938bba", "#fff9df", "#747fae", "#505f92", "#3a4773", "#20385e", "#101b38", "#8196cf"],
    ["#96c1eb", "#f0faff", "#ffffff", "#b7cddd", "#809abb", "#537aa2", "#31597a", "#172f4e", "#a9d4ed"],
] as const;

function landscape(index: number) {
    const colors = palettes[index]!;
    let seed = 928 + 711 * index;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sun = [712, 358, 685, 426][index]!;
    const sky = 154 + 15 * index;
    let content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 630" width="1080" height="630">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".6" stop-color="${colors[1]}"/></linearGradient>
    <linearGradient id="lake" x2="0" y2="1"><stop stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[8]}"/></linearGradient>
    <radialGradient id="light"><stop stop-color="${colors[2]}" stop-opacity=".72"/><stop offset="1" stop-color="${colors[2]}" stop-opacity="0"/></radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".53" numOctaves="3" stitchTiles="stitch"/></filter>
    <path id="fir" d="M0 0-3 14-1 13-6 23-3 22-9 35-4 33-12 47-5 45-15 58-2 55-1 63H1L2 55 15 58 5 44 12 47 4 33 9 35 3 22 6 23 1 13 3 14Z"/>
    </defs><path fill="url(#sky)" d="M0 0H1080V630H0z"/>
    <circle cx="${sun}" cy="${sky}" r="245" fill="url(#light)"/>
    <circle cx="${sun}" cy="${sky}" r="${index === 2 ? 41 : 57}" fill="${colors[2]}"/>`;
    for (let i = 0; i < 16; i++) {
        content += `<ellipse cx="${Math.floor(random() * 1080)}" cy="${Math.floor(95 + random() * 202)}" rx="${Math.floor(35 + random() * 140)}" ry="${1 + random() * 3}" opacity=".22" fill="${colors[2]}"/>`;
    }
    function ridge(points: number[], color: string, trees: number, shore = 660) {
        let path = "M-5 " + shore;
        for (let x = 0; x <= 1080; x += 3) {
            const pos = x / 1080 * (points.length - 1);
            const k = Math.min(Math.floor(pos), points.length - 2);
            const y = Math.round(points[k]! + (points[k + 1]! - points[k]!) * (pos - k)
                + 5 * Math.sin(x * .054 + index) + 3 * Math.cos(x * .13) + random() * 4);
            path += "L" + x + " " + Math.min(y, shore);
            if (trees && y < shore && x % 6 === 0) {
                const size = (.13 + random() ** 3 * trees) * (1 + .25 * Math.cos(x * .04));
                content += `<use href="#fir" transform="translate(${x} ${Math.round(y - size * 48)}) scale(${size.toFixed(2)})" fill="${color}"/>`;
            }
        }
        content += `<path d="${path}L1085 ${shore}Z" fill="${color}"/>`;
    }
    const peaks = (p: number[]) => index % 2 ? p.reverse() : p;
    ridge(peaks([251, 195, 231, 157, 205, 235, 271, 219, 258, 209, 250, 185, 201, 139]), colors[3], 0);
    ridge(peaks([185, 214, 260, 289, 278, 302, 320, 303, 270, 274, 231, 190]), colors[4], 0);
    ridge(peaks([250, 276, 288, 328, 369, 372, 345, 323, 280, 284, 232]), colors[5], .23);
    content += '<path d="M0 390H1080V630H0z" fill="url(#lake)"/>';
    for (let j = 0; j < 140; j++) {
        const x = j < 40 ? sun + (random() - .5) * 150 : random() * 1080;
        content += `<path d="M${Math.floor(x)} ${Math.floor(390 + random() * 240)}h${Math.floor(random() * 80)}" stroke="${colors[2]}" stroke-width="2" opacity=".5"/>`;
    }
    ridge(peaks([295, 326, 339, 379, 397, 419, 457, 485, 452, 412, 384, 357, 331]), colors[6], .65, 436);
    ridge(peaks([375, 405, 436, 465, 495, 525, 552, 560, 550, 502, 475, 424]), colors[7], 1.1, 505);
    ridge(peaks([428, 481, 511, 559, 600, 636, 660, 675, 610, 570, 535, 473]), colors[7], 1.48);
    for (const [x, y, size] of [[426,151,1], [465,126,.73], [494,148,.52], [389,127,.52]]) {
        content += `<path d="M-14-5Q-5-6 0 0Q5-7 15-7Q6-5 0 4Q-8-4-14-5Z" fill="${colors[7]}" transform="translate(${x} ${y}) scale(${size})"/>`;
    }
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(content + '<path filter="url(#grain)" opacity=".12" d="M0 0H1080V630H0z"/></svg>');
}

export const scenes = palettes.map((_, index) => landscape(index));
export const locations = ["青岚湖畔", "日落山谷", "星夜松林", "远山初雪"];
