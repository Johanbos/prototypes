import { recipeNameKey } from './picnic.mjs'

const days = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag']
const app = document.querySelector('#app')
const publishedRecipes = 'https://raw.githubusercontent.com/Johanbos/prototypes/picnic-data/recipes.json'

function weekStorageKey() {
  const localDate = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date())
  const monday = new Date(localDate)
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return `watetenwe:${monday.toISOString().slice(0, 10)}`
}

const storageKey = weekStorageKey()
let choices = readChoices()
let day = 0
let done = false
let visit = newVisit()

function readChoices() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved) && saved.length === days.length) return saved
  } catch {
    // The menu still works when browser storage is unavailable.
  }
  return days.map(() => null)
}

function saveChoices() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(choices))
  } catch {
    // Keep this visit's choices in memory.
  }
}

function newVisit() {
  return { saved: choices.slice(), states: days.map(() => null), opening: null }
}

async function fetchRecipes(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000), cache: 'no-cache' })
  if (!response.ok) throw new Error('Receptenlijst niet beschikbaar')
  const recipes = await response.json()
  if (!Array.isArray(recipes) || !recipes.length) throw new Error('Receptenlijst ontbreekt')
  return recipes
}

async function buildWeek(saved) {
  let recipes
  try {
    recipes = await fetchRecipes(publishedRecipes)
  } catch {
    recipes = await fetchRecipes('./recipes.json')
  }
  const previous = saved.filter(Boolean)
  const takenIds = new Set(previous.map(recipe => recipe.id))
  const takenNames = new Set(previous.map(recipe => recipeNameKey(recipe.name)))
  const available = recipes.filter(recipe => !takenIds.has(recipe.id) && !takenNames.has(recipeNameKey(recipe.name)))
  let offset = 0
  return saved.map(choice => {
    const end = offset + (choice ? 2 : 3)
    const options = available.slice(offset, end)
    offset = end
    return choice ? [choice, ...options] : options
  })
}

async function loadDay(index) {
  const current = visit
  current.states[index] = { loading: true }
  render()
  current.opening ??= buildWeek(current.saved)
  const opening = current.opening
  try {
    const week = await opening
    current.states[index] = { recipes: week[index] }
  } catch {
    current.states[index] = { error: true }
    if (current.opening === opening) current.opening = null
  } finally {
    if (current === visit && day === index && !done) render()
  }
}

function go(index) {
  day = index
  done = false
  if (visit.states[index]) render()
  else loadDay(index)
}

function next() {
  if (day < days.length - 1) go(day + 1)
  else {
    const missing = choices.indexOf(null)
    if (missing >= 0) go(missing)
    else {
      done = true
      render()
    }
  }
}

function addPhoto(element, recipe, className = '') {
  if (!/^https:\/\/storefront-prod\.nl\.picnicinternational\.com\/static\/images\/recipes\/[a-f0-9]{64}\/filled-600x600\.webp$/.test(recipe.image)) return
  const image = document.createElement('img')
  image.alt = ''
  image.className = className
  image.addEventListener('error', () => image.remove(), { once: true })
  image.src = recipe.image
  element.prepend(image)
}

function render() {
  const count = choices.filter(Boolean).length
  app.innerHTML = `
    <div class="progress"><span>Jouw weekmenu</span><strong>${count} van 7 gekozen</strong></div>
    <div class="track" role="progressbar" aria-label="Voortgang weekmenu" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="7"><div class="fill" style="width:${count / 7 * 100}%"></div></div>
    <nav class="days" aria-label="Dagen">${days.map((name, index) => `
      <button class="${choices[index] ? 'chosen ' : ''}${day === index && !done ? 'current' : ''}" data-day="${index}" aria-label="${name}" ${day === index && !done ? 'aria-current="step"' : ''}>
        ${name.slice(0, 2)} ${choices[index] ? '✓' : ''}
      </button>`).join('')}</nav>`
  if (done) renderSummary()
  else renderDay()
}

function renderDay() {
  const state = visit.states[day]
  const choice = choices[day]
  app.insertAdjacentHTML('beforeend', `
    <h2>${days[day]}</h2><p>Waar heb jij zin in? 😋</p>
    <div class="meal-status" role="status">${state.loading ? '<span class="spinner" aria-hidden="true"></span>Gerechten laden…' : ''}</div>
    <div class="meals" aria-busy="${Boolean(state.loading)}"></div>
    <p class="feedback"></p>
    <div class="nav">
      <button class="secondary" data-action="back" ${day === 0 ? 'disabled' : ''}>‹ Terug</button>
      <button data-action="next" ${choice ? '' : 'disabled'}>${day === days.length - 1 ? 'Bekijk mijn weekmenu' : 'Volgende dag'} ›</button>
    </div>`)
  const status = app.querySelector('.meal-status')
  if (state.error) {
    status.innerHTML = '<p>De Picnic-gerechten konden niet worden geladen.</p><button class="secondary" data-action="retry">Opnieuw proberen</button>'
  } else if (state.recipes?.length === 0) {
    status.textContent = 'Voor deze dag zijn geen Picnic-gerechten beschikbaar.'
  } else if (!state.loading) {
    status.hidden = true
  }
  const recipes = state.recipes ?? (choice ? [choice] : [])
  const meals = app.querySelector('.meals')
  for (const recipe of recipes) {
    const selected = choice?.id === recipe.id
    const button = document.createElement('button')
    button.className = selected ? 'meal selected' : 'meal'
    button.setAttribute('aria-pressed', selected)
    button.innerHTML = '<span class="photo" aria-hidden="true">🍽️</span><span class="name"></span><span class="pick"></span>'
    button.querySelector('.name').textContent = recipe.name
    button.querySelector('.pick').textContent = selected ? '✓ Gekozen' : 'Kies mij!'
    addPhoto(button.querySelector('.photo'), recipe)
    button.addEventListener('click', () => {
      choices[day] = recipe
      saveChoices()
      render()
      app.querySelector('.meal.selected')?.focus()
    })
    meals.append(button)
  }
  if (choice) app.querySelector('.feedback').textContent = `Lekker! ${choice.name}!`
}

function renderSummary() {
  app.insertAdjacentHTML('beforeend', `
    <h2>🎉 Goed gedaan!</h2><p>Dit is jouw favoriete weekmenu.</p>
    <div class="summary">${days.map((name, index) => `
      <div class="entry"><span aria-hidden="true">🍽️</span><div><small>${name}</small><strong></strong></div>
        <button class="secondary" data-day="${index}" aria-label="Wijzig ${name}">✎</button></div>`).join('')}</div>
    <p>Laat jouw wensenlijst aan papa of mama zien!</p>
    <div class="actions"><button class="secondary" data-action="copy">Kopieer mijn weekmenu</button>
      <button data-action="reset">Volgende gezinslid mag kiezen</button></div>`)
  app.querySelectorAll('.entry').forEach((entry, index) => {
    entry.querySelector('strong').textContent = choices[index].name
    const placeholder = entry.querySelector('span')
    addPhoto(placeholder, choices[index], 'thumbnail')
    if (placeholder.querySelector('img')) {
      placeholder.lastChild.remove()
      placeholder.querySelector('img').addEventListener('error', () => {
        placeholder.textContent = '🍽️'
      }, { once: true })
    }
  })
}

async function copyMenu() {
  const text = days.map((name, index) => `${name}: ${choices[index].name}`).join('\n')
  try {
    await navigator.clipboard.writeText(text)
    alert('Weekmenu gekopieerd!')
  } catch {
    prompt('Kopieer jouw weekmenu:', text)
  }
}

app.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.dataset.day !== undefined) go(Number(button.dataset.day))
  switch (button.dataset.action) {
    case 'back': go(day - 1); break
    case 'next': next(); break
    case 'retry': loadDay(day); break
    case 'copy': copyMenu(); break
    case 'reset':
      choices = days.map(() => null)
      saveChoices()
      visit = newVisit()
      go(0)
      break
  }
})

go(0)
