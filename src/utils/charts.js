// Lightweight canvas-based charts

export function drawDonutChart(canvas, segments, opts = {}) {
    const { size = 140, lineWidth = 18, centerText = '', centerSub = '' } = opts;
    canvas.width = size * 2;
    canvas.height = size * 2;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const cx = size / 2, cy = size / 2, r = (size - lineWidth) / 2;

    const total = segments.reduce((s, seg) => s + seg.value, 0);
    let angle = -Math.PI / 2;

    for (const seg of segments) {
        const sweep = (seg.value / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, angle, angle + sweep);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
        angle += sweep + 0.04;
    }

    // Center text
    if (centerText) {
        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 22px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(centerText, cx, cy - 6);
    }
    if (centerSub) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Inter';
        ctx.fillText(centerSub, cx, cy + 12);
    }
}

export function drawBarChart(canvas, data, opts = {}) {
    const { width = 500, height = 200, barColor = '#3b82f6', labelColor = '#94a3b8' } = opts;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const max = Math.max(...data.map(d => d.value));
    const barWidth = (width - 40) / data.length - 6;
    const chartHeight = height - 30;

    data.forEach((item, i) => {
        const x = 30 + i * (barWidth + 6);
        const barHeight = (item.value / max) * (chartHeight - 10);
        const y = chartHeight - barHeight;

        // Bar
        const gradient = ctx.createLinearGradient(x, y, x, chartHeight);
        gradient.addColorStop(0, item.color || barColor);
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 4);
        ctx.fill();

        // Label
        ctx.fillStyle = labelColor;
        ctx.font = '9px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, x + barWidth / 2, height - 6);

        // Value
        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 10px Inter';
        ctx.fillText(item.value, x + barWidth / 2, y - 6);
    });
}

export function drawMiniSparkline(canvas, values, opts = {}) {
    const { width = 120, height = 40, color = '#3b82f6' } = opts;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const step = width / (values.length - 1);
    const padding = 4;

    ctx.beginPath();
    values.forEach((v, i) => {
        const x = i * step;
        const y = padding + ((max - v) / range) * (height - padding * 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Gradient fill
    const lastX = (values.length - 1) * step;
    ctx.lineTo(lastX, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color + '30');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fill();
}
