const recipePage = 'https://picnic.app/nl/recepten/'
const imageBase = 'https://storefront-prod.nl.picnicinternational.com/static/images/recipes'

export function recipeNameKey(name) {
  return name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase()
}

export function readRecipes(html) {
  // Picnic sends the recipe grid in its Next.js page data.
  const chunks = Array.from(html.matchAll(/<script>self\.__next_f\.push\((.*?)\)<\/script>/gs), ([, raw]) => JSON.parse(raw))
  const payload = chunks.filter(([type]) => type === 1).map(([, chunk]) => chunk).join('')
  const field = /"recipes"\s*:\s*(?=\[)/.exec(payload)
  if (!field) throw new Error('Picnic-receptenlijst ontbreekt')

  const start = field.index + field[0].length
  const tokens = /"(?:\\.|[^"\\])*"|[\[\]]/gs
  tokens.lastIndex = start
  let depth = 0
  for (let token; (token = tokens.exec(payload));) {
    if (token[0] === '[') depth++
    if (token[0] === ']') {
      depth--
      if (depth === 0) return JSON.parse(payload.slice(start, tokens.lastIndex))
    }
  }
  throw new Error('Picnic-receptenlijst is onvolledig')
}

export async function fetchPicnicRecipes(limit = 21, fetchPage = fetch) {
  const recipes = []
  const ids = new Set()
  const names = new Set()
  // The second page includes the first twelve recipes in the same order.
  for (let page = 2; page <= 10; page++) {
    const response = await fetchPage(`${recipePage}?page=${page}`, { signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error(`Picnic gaf HTTP ${response.status}`)
    const html = await response.text()
    for (const recipe of readRecipes(html)) {
      const { id, name, imageId } = recipe ?? {}
      if (typeof id !== 'string' || !id || typeof name !== 'string') continue
      if (typeof imageId !== 'string' || !/^[a-f0-9]{64}$/.test(imageId)) continue
      const key = recipeNameKey(name)
      if (!key || ids.has(id) || names.has(key)) continue
      ids.add(id)
      names.add(key)
      recipes.push({ id, name, image: `${imageBase}/${imageId}/filled-600x600.webp` })
      if (recipes.length === limit) return recipes
    }
    if (!html.includes(`href="?page=${page + 1}"`)) break
  }
  return recipes
}
