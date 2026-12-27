import ages from './ages.js'
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function frame(t) {
  if (t > 540)
    return t > 4400 ? 'p0' : t > 3000 ? 'p1' : t > 1200 ? 'p2' : t > 720 ? 'p3' : t > 635 ? 'p4' : 'p5'
  return ages.reduce((a, b) => (Math.abs(t - b) < Math.abs(t - a) ? b : a))
}
const cache = new Map()
function texture(key) {
  if (cache.has(key)) return cache.get(key)
  const img = new Image()
  img.src = 'maps/' + key + (key === 0 ? '.jpg' : '.webp')
  const data = img.decode().then(() => {
    const c = document.createElement('canvas'),
      w = (c.width = key === 0 ? 3072 : img.width),
      h = (c.height = w / 2)
    const ctx = c.getContext('2d')
    ctx.drawImage(img, 0, 0, w, h)
    return ctx.getImageData(0, 0, w, h)
  })
  if (cache.size >= 7) cache.delete(cache.keys().next().value)
  cache.set(key, data)
  return data
}
const pi = Math.PI
export class Planet {
  constructor(canvas, select) {
    this.c = canvas
    this.select = select
    this.ctx = canvas.getContext('2d')
    this.reset()
    new ResizeObserver(() => this.draw()).observe(canvas)
    const touches = new Map()
    const distance = () => {
      let [a, b] = touches.values()
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    let moved = false,
      start
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      touches.set(e.pointerId, e)
      moved = touches.size > 1
      start = e
    }
    canvas.onpointermove = (e) => {
      const a = touches.get(e.pointerId)
      if (!a) return
      let d = touches.size > 1 ? distance() : 0
      touches.set(e.pointerId, e)
      if (d) {
        this.zoom(distance() / d)
        return
      }
      if (Math.hypot(start.x - e.x, start.y - e.y) > 4) moved = true
      if (!moved) return
      this.rotate(((a.x - e.x) * 3) / canvas.clientWidth, ((e.y - a.y) * 3) / canvas.clientHeight)
    }
    canvas.onpointercancel = (e) => touches.delete(e.pointerId)
    canvas.onpointerup = (e) => {
      touches.delete(e.pointerId)
      if (!moved) this.pick(e.offsetX, e.offsetY)
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      this.zoom(Math.exp(-e.deltaY * 0.0015))
    }
    canvas.onkeydown = (e) => {
      const dir = {
        ArrowUp: [0, 0.16],
        ArrowDown: [0, -0.16],
        ArrowLeft: [-0.16, 0],
        ArrowRight: [0.16, 0],
      }[e.key]
      if (dir) {
        e.preventDefault()
        this.rotate(...dir)
      }
      if (e.key === 'Enter') this.pick(canvas.clientWidth / 2, canvas.clientHeight / 2)
    }
  }
  reset() {
    this.lat = 0.33
    this.lon = 0.18
    this.z = 1
    this.draw()
  }
  rotate(x, y) {
    this.lon += x / this.z
    this.lat = clamp(this.lat + y / this.z, -pi / 2, pi / 2)
    this.draw()
  }
  zoom(f) {
    this.z = clamp(this.z * f, 1, 5)
    this.draw()
  }
  async set(t) {
    const k = frame(t)
    if (this.key === k) return
    this.key = k
    const [map, sky] = await Promise.all([texture(k), texture('sky')])
    if (this.key !== k) return
    if (this.map && this.c.clientWidth && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const old = this.c.cloneNode(false)
      old.removeAttribute('id')
      old.removeAttribute('tabindex')
      old.setAttribute('aria-hidden', 'true')
      old.style.cssText = 'position:absolute;inset:0;pointer-events:none;box-shadow:none'
      old.getContext('2d').drawImage(this.c, 0, 0)
      this.c.after(old)
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).finished.then(() => old.remove())
    }
    this.map = map
    this.sky = sky
    this.draw()
  }
  pick(x, y) {
    const a = this.point((x / this.c.clientWidth) * 2 - 1, (y / this.c.clientHeight) * 2 - 1)
    if (!a) return
    const [lon, lat] = a
    let surface = ''
    if (this.map && typeof this.key === 'number' && this.key > 0) {
      const { width, height, data } = this.map
      const u = lon / (2 * pi) + 0.5,
        v = clamp(0.5 - lat / pi, 0, 0.99999)
      const i = 4 * (Math.floor((u - Math.floor(u)) * width) + Math.floor(v * height) * width)
      surface =
        data[i + 2] > data[i] + 24
          ? 'Oceano provável|Likely ocean'
          : 'Terra emersa provável|Likely land'
    }
    this.select(lon, lat, surface)
  }
  point(x, y) {
    x /= this.z
    y /= this.z
    if (this.flat)
      return [
        ((((x * pi + this.lon + pi * 9) % (2 * pi)) + 2 * pi) % (2 * pi)) - pi,
        clamp((-y * pi) / 2 + this.lat * (1 - 1 / this.z), -pi / 2, pi / 2),
      ]
    const r = 1 - x * x - y * y
    if (r < 0) return
    const d = Math.sqrt(r),
      s = Math.sin(this.lat),
      c = Math.cos(this.lat)
    return [Math.atan2(x, d * c + y * s) + this.lon, Math.asin(d * s - y * c)]
  }
  draw() {
    if (!this.map || this.pending) return
    this.pending = true
    requestAnimationFrame(() => {
      this.pending = false
      this.render()
    })
  }
  render() {
    const c = this.c
    if (!c.clientWidth) return
    const w = Math.min(1200, Math.round(c.clientWidth * Math.min(devicePixelRatio, 1.5))),
      h = Math.round(w * (this.flat ? 0.5 : 1))
    if (w !== c.width || h !== c.height) {
      c.width = w
      c.height = h
    }
    const pic = this.ctx.createImageData(w, h),
      out = pic.data,
      m = this.map,
      sky = this.sky
    const cs = Math.cos(this.lat),
      sn = Math.sin(this.lat)
    for (let j = 0, i = 0; j < h; j++) {
      const y = ((2 * j) / h - 1) / this.z
      for (let l = 0; l < w; l++, i += 4) {
        const x = ((2 * l) / w - 1) / this.z,
          r = x * x + y * y
        if (!this.flat && r > 1) continue
        const d = this.flat ? 1 : Math.sqrt(1 - r)
        const u =
          (this.flat ? x * 0.5 : Math.atan2(x, d * cs + y * sn) / (2 * pi)) + this.lon / (2 * pi) + 0.5
        const v = clamp(
          0.5 -
            (this.flat
              ? -y * 0.5 + (this.lat / pi) * (1 - 1 / this.z)
              : Math.asin(d * sn - y * cs) / pi),
          0,
          0.99999,
        )
        const f = u - Math.floor(u),
          a = 4 * (((v * m.height) | 0) * m.width + ((f * m.width) | 0))
        const b = 4 * (((v * sky.height) | 0) * sky.width + ((f * sky.width) | 0))
        const cloud = this.flat || this.key === 'p0' ? 0 : sky.data[b] / (this.key === 0 ? 238 : 640)
        const light = this.flat ? 1 : clamp(0.49 + 0.78 * d - 0.52 * x - 0.46 * y, 0.07, 1.24)
        const edge = this.flat ? 0 : Math.pow(1 - d, 3) * Math.min(1, light + 0.15)
        for (let k = 0; k < 3; k++) {
          const color = m.data[a + k] * (1 - cloud) + cloud * 249
          out[i + k] =
            color * light +
            edge * (k === 0 ? 83 : k === 1 ? 190 : 300) +
            (this.flat ? 0 : k * k * 5 * light)
        }
        out[i + 3] = 255
      }
    }
    this.ctx.putImageData(pic, 0, 0)
  }
}
export function stars() {
  const c = document.querySelector('#stars'),
    ctx = c.getContext('2d')
  const w = (c.width = innerWidth),
    h = (c.height = innerHeight)
  let seed = 137,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < (w * h) / 290; i++) {
    const x = rand() * w,
      y = rand() * h,
      r = rand() ** 6 * 1.22 + 0.24
    ctx.fillStyle = 'rgba(205,230,255,' + (rand() * 0.63 + 0.06) + ')'
    if (r > 1.29) {
      ctx.shadowBlur = 6
      ctx.shadowColor = '#8aceff'
    }
    ctx.beginPath()
    ctx.arc(x, y, r * 0.74, 0, pi * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
}
