"use strict";
const canvas = document.getElementById('tableCanvas');
const ctx = canvas.getContext('2d');
const mathEl = document.getElementById('math');
const calcEl = document.getElementById('calc');
const legendEl = document.getElementById('currentLegend');
const n = 15;
const cellSize = 36;
const offsetX = 60;
const offsetY = 60;
canvas.width = offsetX * 3 + n * cellSize;
canvas.height = offsetY * 3 + n * cellSize;
let hoverRow = -1;
let hoverCol = -1;
let highlights = [];
let selectedIdentity = 'subtable';
const identities = {
    subtable: {
        name: 'Sub-table = [n(n+1)/2]²',
        color: 'rgba(255,165,0,0.5)',
        tex: '\\left( \\sum_{k=1}^{n} k \\right)^2 = \\left( \\frac{n(n+1)}{2} \\right)^2',
        calc: (r, c) => {
            const edge = Math.max(r, c);
            const tri = edge * (edge + 1) / 2;
            return `\\left( \\frac{${edge}(${edge} + 1)}{2} \\right)^2 = ${tri}^2 = ${tri * tri}`;
        }
    },
    rowcol: {
        name: 'Row + Col = n³',
        color: 'rgba(0,100,255,0.5)',
        tex: '2n \\frac{n(n+1)}{2} - n^2 = n^3',
        calc: (r, c) => {
            const edge = Math.max(r, c);
            return ` 2 \\cdot ${edge} \\cdot\\frac{${edge}(${edge} + 1)}{2}  - ${edge}^2 = ${edge}^3 = ${edge * edge * edge}`;
        }
    },
    diagonal: {
        name: 'Diagonal = 1² + 2² + … + n²',
        color: 'rgba(255,0,0,0.6)',
        tex: '\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}',
        calc: (r, c) => {
            const edge = Math.max(r, c);
            const sum = edge * (edge + 1) * (2 * edge + 1) / 6;
            return ` \\frac{${edge}(${edge} + 1)(2\\cdot${edge} + 1)}{6}  = ${sum}`;
        }
    },
    antidiagonal: {
        name: 'Anti-diagonal = n(n+1)(n+2)/6',
        color: 'rgba(0,200,0,0.5)',
        tex: '\\sum_{k=1}^{n} k(n+1-k) = \\frac{n(n+1)(n+2)}{6}',
        calc: (r, c) => {
            const edge = r + c - 1;
            const tetr = edge * (edge + 1) * (edge + 2) / 6;
            return ` \\frac{${edge}(${edge} + 1)(${edge} + 2)}{6}  = ${tetr}`;
        }
    }
};
// === Update UI ===
function updateUI() {
    const id = identities[selectedIdentity];
    legendEl.innerHTML = `<div><span style="background:${id.color};"></span> <strong>${id.name}</strong></div>`;
    mathEl.innerHTML = `$$${id.tex}$$`;
    MathJax.typesetPromise([mathEl]); // Re-render
}
// === Draw Table ===
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= n; j++) {
            const x = offsetX + j * cellSize;
            const y = offsetY + i * cellSize;
            const h = highlights.find(h => h.row === i && h.col === j);
            if (h) {
                ctx.fillStyle = identities[selectedIdentity].color;
                ctx.fillRect(x, y, cellSize, cellSize);
            }
            if (i > 0 && j > 0) {
                ctx.strokeStyle = '#000';
                ctx.strokeRect(x, y, cellSize, cellSize);
                ctx.fillStyle = '#000';
                ctx.fillText((i * j).toString(), x + cellSize / 2, y + cellSize / 2);
            }
            if (i === 0 && j > 0) {
                ctx.fillStyle = '#555';
                ctx.fillText(j.toString(), x + cellSize / 2, y + cellSize / 2);
            }
            if (j === 0 && i > 0) {
                ctx.fillStyle = '#555';
                ctx.fillText(i.toString(), x + cellSize / 2, y + cellSize / 2);
            }
        }
    }
}
function updateHighlights(r, c) {
    highlights = [];
    if (r < 1 || c < 1 || r > n || c > n)
        return;
    let edge = Math.max(r, c);
    switch (selectedIdentity) {
        case 'subtable':
            for (let i = 1; i <= edge; i++)
                for (let j = 1; j <= edge; j++)
                    highlights.push({ row: i, col: j });
            break;
        case 'rowcol':
            for (let i = 1; i <= edge; i++) {
                highlights.push({ row: edge, col: i });
            }
            for (let i = 1; i <= edge - 1; i++) {
                highlights.push({ row: i, col: edge });
            }
            break;
        case 'diagonal':
            for (let i = 1; i <= edge; i++) {
                highlights.push({ row: i, col: i });
            }
            break;
        case 'antidiagonal':
            const k = r + c; // An anti‑diagonal is defined by row + col = k                   
            for (let i = 1; i <= n; i++) {
                const j = k - i;
                if (j >= 1 && j <= n) {
                    highlights.push({ row: i, col: j });
                }
            }
            break;
    }
}
function drawArrows(r, c) {
    if (selectedIdentity === 'antidiagonal' && r + c > n + 1 && r <= n && c <= n) {
        ctx.fillStyle = identities[selectedIdentity].color;
        ctx.font = 'bold 36px Arial';
        ctx.strokeStyle = '#1d3557';
        ctx.fillText('↗', offsetX + (n + 1.5) * cellSize, offsetY + (r + c - n - 0.5) * cellSize);
        ctx.fillText('↙', offsetX + (r + c - n - 0.5) * cellSize, offsetY + (n + 1.5) * cellSize);
    }
}
function updateCalc(r, c) {
    if (r < 1 || c < 1 || r > n || c > n) {
        calcEl.innerHTML = '';
        MathJax.typesetPromise([calcEl]);
        return;
    }
    calcEl.innerHTML = `$${identities[selectedIdentity].calc(r, c)}$`;
    MathJax.typesetPromise([calcEl]);
}
// === Mouse Events ===
canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor((x - offsetX) / cellSize) + 1;
    const row = Math.floor((y - offsetY) / cellSize) + 1;
    console.log(`Mouse at (${x}, ${y}) => Cell (${row}, ${col})`);
    if (row !== hoverRow || col !== hoverCol) {
        hoverRow = row;
        hoverCol = col;
        updateHighlights(row - 1, col - 1);
        updateCalc(row - 1, col - 1);
        draw();
        drawArrows(row - 1, col - 1);
    }
});
canvas.addEventListener('mouseout', () => {
    hoverRow = -1;
    hoverCol = -1;
    highlights = [];
    draw();
});
// === Radio Buttons ===
document.querySelectorAll('input[name="identity"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        selectedIdentity = e.target.value;
        updateUI();
        highlights = [];
        draw();
    });
});
// === Init ===
updateUI();
draw();
//# sourceMappingURL=script.js.map