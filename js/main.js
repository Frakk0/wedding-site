import { supabaseClient } from './supabase.js'

console.log('Supabase connected:', supabaseClient)
console.log('URL:', import.meta.env.VITE_SUPABASE_URL)

import { initLanguage, setLanguage } from './i18n.js'
import { initBee } from './bee.js'
import { initSideBanner } from './parallax.js'
import { initDebug } from './debug.js'

import storyHtml from '../story.html?raw'
import scheduleHtml from '../schedule.html?raw'
import faqHtml from '../faq.html?raw'
import giftsHtml from '../gifts.html?raw'

document.querySelector('#story').innerHTML = storyHtml
document.querySelector('#schedule').innerHTML = scheduleHtml
document.querySelector('#faq').innerHTML = faqHtml
document.querySelector('#gifts').innerHTML = giftsHtml

initDebug()

await initLanguage()

initBee()
initSideBanner()

document
  .querySelector('#language-selector')
  .addEventListener('change', event => {
    setLanguage(event.target.value)
  })

const navLinks = document.querySelectorAll('nav a[href^="#"]')

const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        return
      }

      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        )
      })
    })
  },
  { rootMargin: '-50% 0px -50% 0px' }
)

document
  .querySelectorAll('main section[id]')
  .forEach(section => sectionObserver.observe(section))

const countdownTarget = new Date(2027, 6, 16, 15, 30, 0).getTime()

const countdownDays = document.querySelector('#countdown-days')
const countdownHours = document.querySelector('#countdown-hours')
const countdownMinutes = document.querySelector('#countdown-minutes')
const countdownSeconds = document.querySelector('#countdown-seconds')

if (countdownDays && countdownHours && countdownMinutes && countdownSeconds) {
  const updateCountdown = () => {
    const remaining = Math.max(countdownTarget - Date.now(), 0)

    const days = Math.floor(remaining / 86400000)
    const hours = Math.floor((remaining % 86400000) / 3600000)
    const minutes = Math.floor((remaining % 3600000) / 60000)
    const seconds = Math.floor((remaining % 60000) / 1000)

    countdownDays.textContent = String(days)
    countdownHours.textContent = String(hours).padStart(2, '0')
    countdownMinutes.textContent = String(minutes).padStart(2, '0')
    countdownSeconds.textContent = String(seconds).padStart(2, '0')
  }

  updateCountdown()
  setInterval(updateCountdown, 1000)
}