import { initLanguage, setLanguage } from './i18n.js'
import { initBee } from './bee.js'
import { initSideBanner } from './parallax.js'

await initLanguage()

initBee()
initSideBanner()

document
  .querySelector('#language-selector')
  .addEventListener('change', event => {
    setLanguage(event.target.value)
  })
