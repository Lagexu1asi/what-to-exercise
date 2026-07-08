/**
 * generate-icons.js —— 生成 PWA 图标(哑铃发光特效)
 * 用 sharp 将 SVG 渲染为 192/512/180 三种尺寸 PNG
 * 运行: node scripts/generate-icons.js
 */
import sharp from 'sharp'
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = resolve(__dirname, '../public')

/**
 * buildIconSvg —— 构建哑铃发光图标 SVG
 * @param {number} size - 画布尺寸
 * @returns {string} SVG 字符串
 */
function buildIconSvg(size) {
  const s = size
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 512 512">
  <defs>
    <!-- 背景渐变:深绿到深青,营造能量感 -->
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f3d2e"/>
      <stop offset="55%" stop-color="#1b5e3f"/>
      <stop offset="100%" stop-color="#0a2a1f"/>
    </linearGradient>
    <!-- 哑铃金属渐变 -->
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f4f7f5"/>
      <stop offset="45%" stop-color="#d8e0db"/>
      <stop offset="100%" stop-color="#8a9990"/>
    </linearGradient>
    <!-- 配重块渐变 -->
    <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#52a37e"/>
      <stop offset="100%" stop-color="#2d6a4f"/>
    </linearGradient>
    <!-- 发光滤镜:强光晕 -->
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" result="blur1"/>
      <feGaussianBlur stdDeviation="6" result="blur2" in="SourceGraphic"/>
      <feMerge>
        <feMergeNode in="blur1"/>
        <feMergeNode in="blur1"/>
        <feMergeNode in="blur2"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <!-- 中心强光辐射 -->
    <radialGradient id="aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7ce0a8" stop-opacity="0.55"/>
      <stop offset="45%" stop-color="#2d6a4f" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#0a2a1f" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- 圆角背景 -->
  <rect width="512" height="512" rx="112" ry="112" fill="url(#bg)"/>

  <!-- 中心能量光晕 -->
  <circle cx="256" cy="256" r="240" fill="url(#aura)"/>

  <!-- 哑铃(带发光滤镜) -->
  <g filter="url(#glow)">
    <!-- 横杠 -->
    <rect x="150" y="240" width="212" height="32" rx="16" fill="url(#metal)"/>
    <!-- 左侧配重:两块叠加 -->
    <rect x="96"  y="180" width="48" height="152" rx="14" fill="url(#plate)"/>
    <rect x="148" y="200" width="34" height="112" rx="10" fill="url(#plate)"/>
    <!-- 右侧配重:两块叠加 -->
    <rect x="368" y="180" width="48" height="152" rx="14" fill="url(#plate)"/>
    <rect x="330" y="200" width="34" height="112" rx="10" fill="url(#plate)"/>
    <!-- 杠铃高光条 -->
    <rect x="160" y="248" width="192" height="6" rx="3" fill="#ffffff" opacity="0.6"/>
  </g>

  <!-- 能量火花:四角小光点 -->
  <circle cx="110" cy="120" r="6" fill="#7ce0a8" opacity="0.9"/>
  <circle cx="402" cy="120" r="5" fill="#7ce0a8" opacity="0.8"/>
  <circle cx="120" cy="396" r="4" fill="#a8e8c4" opacity="0.85"/>
  <circle cx="396" cy="392" r="7" fill="#7ce0a8" opacity="0.9"/>
  <circle cx="256" cy="96"  r="3" fill="#ffffff" opacity="0.7"/>
  <circle cx="256" cy="416" r="3" fill="#ffffff" opacity="0.6"/>
</svg>`
}

/**
 * renderIcon —— 用 sharp 将 SVG 渲染为目标尺寸 PNG
 * @param {string} svg - SVG 字符串
 * @param {number} size - 输出尺寸
 * @param {string} filename - 输出文件名
 */
async function renderIcon(svg, size, filename) {
  const outPath = resolve(publicDir, filename)
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(outPath)
  console.log(`✓ ${filename} (${size}x${size})`)
}

// 生成三种尺寸
const svg = buildIconSvg(512)
await renderIcon(svg, 192, 'icon-192.png')
await renderIcon(svg, 512, 'icon-512.png')
await renderIcon(svg, 180, 'apple-touch-icon.png')
console.log('图标生成完成')
