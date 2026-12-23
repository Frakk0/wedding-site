const STORAGE_KEY = 'debug-colors'

// Each picker drives one or more theme variables from css/styles.css
const PICKERS = [
  { id: 'background', label: 'Background', vars: ['--color-background'] },
  {
    id: 'text',
    label: 'Font',
    vars: ['--color-text', '--color-heading', '--color-muted'],
  },
  { id: 'card', label: 'Text boxes', vars: ['--color-card'], alpha: true },
]

const PANEL_CSS = `
  .debug-colors {
    position: fixed;
    right: 12px;
    bottom: 12px;
    z-index: 10000;
    width: 220px;
    box-sizing: border-box;
    padding: 10px 12px;
    border-radius: 8px;
    background: #fff;
    color: #222;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
    font: 13px/1.4 system-ui, sans-serif;
  }
  .debug-colors summary { cursor: pointer; font-weight: 600; }
  .debug-colors label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
  }
  .debug-colors output { margin-left: auto; font-family: monospace; }
  .debug-colors input { padding: 0; }
  .debug-colors input[type='color'] {
    width: 36px;
    height: 26px;
    border: 1px solid #999;
    cursor: pointer;
  }
  .debug-colors input[type='range'] { width: 80px; }
  .debug-colors-actions { display: flex; gap: 8px; margin-top: 10px; }
  .debug-colors button {
    flex: 1;
    padding: 6px;
    background: #333;
    color: #fff;
    font: inherit;
  }
`

const root = document.documentElement

// Resolve a theme variable to { hex, alpha }, whatever format it is written in
function readColor(variable) {
  const probe = document.createElement('span')
  probe.style.color = `var(${variable})`
  document.body.appendChild(probe)
  const [r, g, b, alpha = 1] = getComputedStyle(probe)
    .color.match(/[\d.]+/g)
    .map(Number)
  probe.remove()

  const hex = [r, g, b]
    .map(channel => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')

  return { hex: `#${hex}`, alpha }
}

function toCss({ hex, alpha }) {
  if (alpha === 1) {
    return hex
  }

  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${channels.join(', ')}, ${alpha})`
}

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export function initColorPanel() {
  const changed = loadSaved()

  const style = document.createElement('style')
  style.textContent = PANEL_CSS
  document.head.appendChild(style)

  const panel = document.createElement('details')
  panel.className = 'debug-colors'
  panel.open = true
  panel.innerHTML = `
    <summary>Debug colours</summary>
    ${PICKERS.map(({ id, label, alpha }) => `
      <label>${label}
        <output data-value="${id}"></output>
        <input type="color" data-color="${id}">
      </label>
      ${alpha ? `
        <label>Opacity
          <output data-opacity="${id}"></output>
          <input type="range" min="0" max="100" data-alpha="${id}">
        </label>` : ''}
    `).join('')}
    <div class="debug-colors-actions">
      <button type="button" data-action="copy">Copy CSS</button>
      <button type="button" data-action="reset">Reset</button>
    </div>
  `
  document.body.appendChild(panel)

  const find = (name, id) => panel.querySelector(`[data-${name}="${id}"]`)

  function apply(picker) {
    picker.vars.forEach(variable => {
      if (changed[picker.id]) {
        root.style.setProperty(variable, toCss(changed[picker.id]))
      } else {
        root.style.removeProperty(variable)
      }
    })
  }

  function showValues(picker) {
    const { hex, alpha } = readColor(picker.vars[0])
    find('color', picker.id).value = hex
    find('value', picker.id).textContent = hex

    if (picker.alpha) {
      const percent = Math.round(alpha * 100)
      find('alpha', picker.id).value = percent
      find('opacity', picker.id).textContent = `${percent}%`
    }
  }

  PICKERS.forEach(picker => {
    const color = find('color', picker.id)
    const alpha = find('alpha', picker.id)

    const update = () => {
      changed[picker.id] = {
        hex: color.value,
        alpha: alpha ? Number(alpha.value) / 100 : 1,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(changed))
      apply(picker)
      showValues(picker)
    }

    color.addEventListener('input', update)
    alpha?.addEventListener('input', update)

    apply(picker)
    showValues(picker)
  })

  find('action', 'reset').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY)
    PICKERS.forEach(picker => {
      delete changed[picker.id]
      apply(picker)
      showValues(picker)
    })
  })

  const copyButton = find('action', 'copy')
  copyButton.addEventListener('click', async () => {
    const css = PICKERS.flatMap(({ vars }) =>
      vars.map(variable => `${variable}: ${toCss(readColor(variable))};`)
    ).join('\n')

    try {
      await navigator.clipboard.writeText(css)
      copyButton.textContent = 'Copied!'
      setTimeout(() => {
        copyButton.textContent = 'Copy CSS'
      }, 1500)
    } catch {
      // Clipboard access needs https or localhost
      window.prompt('Copy the CSS:', css)
    }
  })
}
