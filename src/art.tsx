import { useEffect, useRef } from 'react'

const palettes = [
  ['#d4e4e6', '#fff0d4', '#a3bbc1', '#72929d', '#476f7e', '#214454'],
  ['#f9dfae', '#fff0cf', '#ecb574', '#ce8959', '#a36649', '#663e37'],
  ['#dedcef', '#ffe4d5', '#bcb0cb', '#9488ad', '#6d6388', '#433e60'],
  ['#e5e9c2', '#fff1ca', '#c8c891', '#94a974', '#607e50', '#324c3a'],
  ['#f7d8ca', '#ffe7cd', '#dca28d', '#c78078', '#985c62', '#623c4a'],
  ['#ccded0', '#fff3d4', '#9ebda3', '#698e79', '#436c5b', '#254332'],
]
const nights = [
  ['#09182c', '#586e91', '#354e70', '#263f5a', '#192f48', '#102538', '#081d29'],
  ['#211c38', '#a16e79', '#654666', '#493651', '#332a45', '#231f37'],
  ['#111831', '#8678af', '#524e82', '#37395f', '#222845', '#121931'],
  ['#0a2029', '#568883', '#306061', '#244951', '#143541', '#0a2531'],
]
function paint(canvas: HTMLCanvasElement, index: number, night: boolean) {
  const hero = index < 0
  const w = hero ? 1440 : 400,
    h = hero ? 610 : 260
  canvas.width = w * 1.5
  canvas.height = h * 1.5
  const c = canvas.getContext('2d')!
  c.scale(1.5, 1.5)
  let seed = 341 + index
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const colors = night
    ? nights[hero ? 0 : index % nights.length]
    : hero
      ? [
          '#faf8f0',
          '#ffe9bd',
          '#d0caab',
          '#a8b098',
          '#788f7c',
          '#406450',
          '#213f34',
        ]
      : palettes[index % 6]
  function gradient(y: number, end: number, ...stops: string[]) {
    const g = c.createLinearGradient(0, y, 0, end)
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
    return g
  }
  function disk(x: number, y: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = gradient(
    0,
    h * 0.74,
    colors[0],
    night ? (hero ? '#192e50' : colors[2]) : hero ? '#fff5de' : colors[1],
    colors[1],
  )
  c.fillRect(0, 0, w, h)
  if (night) {
    // Keep the terrain seed identical at dusk and in daylight.
    const terrainSeed = seed
    for (let i = 0; i < (hero ? 460 : 80); i++) {
      const x = rand() * w,
        y = rand() * h * 0.69
      const size = 0.55 + rand() ** 5 * (hero ? 1.55 : 1)
      c.globalAlpha = (0.4 + rand() * 0.6) * (1 - y / h)
      disk(x, y, size, i % 5 ? '#e4f3ff' : '#ffe6ad')
      if (size > 1.85) {
        c.fillRect(x - 0.55, y - 5, 1.1, 10)
        c.fillRect(x - 4, y - 0.55, 8, 1.1)
      }
    }
    c.globalAlpha = 1
    seed = terrainSeed
  }
  if (!night || !hero) {
    const sx = hero ? 219 : 290,
      sy = night ? 88 : hero ? 210 : 116
    const glow = c.createRadialGradient(sx, sy, 0, sx, sy, hero ? 210 : 90)
    glow.addColorStop(0, night ? '#e4edff66' : '#ffcf78bb')
    glow.addColorStop(1, night ? '#b7d4ff00' : '#ffdd9000')
    c.fillStyle = glow
    c.fillRect(0, 0, w, h)
    disk(
      sx,
      sy,
      night ? 21 : hero ? 58 : 33,
      night ? '#fff5d8' : index === 1 ? '#fff9d9' : '#ffce79',
    )
  }
  // Wisps of light above the ridges
  for (let i = 0; i < 42; i++) {
    const x = rand() * w,
      y = (0.21 + rand() * 0.45) * h
    for (let j = 0; j < 20; j++) {
      c.fillStyle = night ? '#b1caff06' : '#fffcf01a'
      c.beginPath()
      c.ellipse(
        x + rand() * w * 0.13,
        y + rand() * 11,
        rand() * w * 0.066,
        rand() * 5,
        0,
        0,
        7,
      )
      c.fill()
    }
  }
  function pine(x: number, y: number, size: number, color: string) {
    c.fillStyle = color
    c.fillRect(x - size * 0.014, y - size, size * 0.028, size)
    for (let j = 0; j < 17; j++) {
      const t = (j + 1) / 18,
        b = y - size + t * size * 0.85
      for (const sign of [-1, 1]) {
        const span = sign * (0.04 + rand() * 0.15) * size * t
        c.beginPath()
        c.moveTo(x, b - size * 0.14)
        for (let k = 1; k < 7; k++)
          c.lineTo(
            x + (span * k) / 6,
            b + rand() * 0.08 * size - (6 - k) * 0.012 * size,
          )
        c.lineTo(x, b + 0.02 * size)
        c.fill()
      }
    }
  }
  const lake = hero || index % 3 === 0
  const horizon = h * (hero ? 0.755 : 0.69)
  function ridge(layer: number) {
    const color = colors[layer + 2]
    const phase = rand() * 20
    let jitter = 0
    const points: number[] = []
    for (let x = 0; x <= w; x++) {
      const t = x / w,
        edge = Math.abs(2 * t - 1)
      const roll =
        Math.sin(t * 11 + phase) * 0.045 +
        Math.sin(t * 23 + phase) * 0.022 +
        Math.cos(t * 38 + layer) * 0.012
      jitter = jitter * 0.9 + rand() * 2 - 1
      let y = hero
        ? 0.76 +
          layer * 0.046 -
          edge * (0.49 - layer * 0.045) +
          roll * (edge + 0.24)
        : 0.49 + layer * 0.135 + roll * 1.5 + Math.sin(t * 5 + phase) * 0.065
      if (!hero && index === 2)
        y = 0.79 + layer * 0.07 - Math.abs(t - 0.45) * 0.15 + roll * 0.3
      points.push(y * h + jitter + rand() * 2)
    }
    c.beginPath()
    points.forEach((y, x) => c.lineTo(x, y))
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.closePath()
    c.fillStyle = gradient(
      Math.min(...points),
      h,
      color,
      layer < 2 ? colors[1] : colors[layer + 1],
    )
    c.fill()
    if (layer > 0 && index !== 2) {
      for (let x = 0; x < w; x += 1 + Math.floor(rand() * 3)) {
        const size = rand() ** 3 * (hero ? layer * layer * 4 : layer * 7) + 3
        if (points[x] < h + size) pine(x, points[x] + 2, size, color)
      }
    }
  }
  ridge(0)
  ridge(1)
  if (lake || index === 2) {
    c.fillStyle = gradient(horizon, h, colors[1], colors[3])
    c.fillRect(0, horizon, w, h - horizon)
    for (let i = 0; i < 1200; i++) {
      c.fillStyle =
        rand() < 0.5
          ? night
            ? '#c1e1ff38'
            : '#ffffff66'
          : night
            ? '#12274740'
            : '#75694f16'
      c.fillRect(
        rand() * w,
        horizon + rand() * (h - horizon),
        rand() * w * 0.047,
        rand() * 1.8,
      )
    }
  }
  ridge(2)
  ridge(3)
  if (hero) {
    ridge(4)
    for (let i = 0; i < 34; i++) {
      const d = rand() ** 2
      pine(
        i % 2 ? d * 240 : w - d * 240,
        h + 15,
        (1 - d) * rand() * 180 + 80,
        rand() > 0.5
          ? night
            ? '#071723'
            : '#294b39'
          : night
            ? '#102737'
            : '#375741',
      )
    }
  }
  if (!night) {
    // Distant birds
    c.strokeStyle = hero ? '#665e45' : colors[5]
    const bx = hero ? 1155 : 223,
      by = hero ? 147 : 102
    for (const [x, y, r] of [
      [0, 0, 12],
      [39, -27, 9],
      [68, 9, 7],
      [-38, 26, 6],
    ]) {
      c.lineWidth = r * 0.16
      c.beginPath()
      c.moveTo(bx + x - r, by + y - r * 0.43)
      c.quadraticCurveTo(bx + x - r * 0.3, by + y - r * 0.4, bx + x, by + y)
      c.quadraticCurveTo(
        bx + x + r * 0.15,
        by + y - r * 0.5,
        bx + x + r,
        by + y - r * 0.68,
      )
      c.stroke()
    }
  }
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const noise = (rand() - 0.5) * (night ? 10 : hero ? 15 : 23)
    for (let j = 0; j < 3; j++) pixels.data[i + j] += noise
  }
  c.putImageData(pixels, 0, 0)
}
export function Art({ index = -1, night }: { index?: number; night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    paint(ref.current!, index, night)
  }, [index, night])
  return <canvas aria-hidden="true" ref={ref} />
}
