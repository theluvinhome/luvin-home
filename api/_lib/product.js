const string = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const list = (value, maxItems = 20) => Array.isArray(value) ? value.map((item) => string(item, 180)).filter(Boolean).slice(0, maxItems) : []

const PRODUCT_STATUSES = ['draft', 'active', 'soldOut', 'comingSoon', 'archived']
const STOCK_STATUSES = ['inStock', 'lowStock', 'preOrder', 'madeToOrder', 'soldOut']
const IMAGE_URL_MAX = 500
const TABLE_SIZE_KEYS = ['length', 'width', 'height']
const SOFA_SIZE_KEYS = ['width', 'depth', 'height']
const SOFA_KINDS = ['sofa', 'armchair']
const SIZE_MAX_CM = 500
const MATERIAL_NOTES_MAX = 4

const isBlank = (value) => value === null || value === undefined || String(value).trim() === ''

/**
 * A size in centimetres, for the drawing and the room check on the product page.
 * All three numbers or none: half a size would draw a wrong piece.
 */
function sizeFrom(value, keys, label, errors) {
  if (!value || keys.every((key) => isBlank(value[key]))) return null
  const size = Object.fromEntries(keys.map((key) => [key, isBlank(value[key]) ? NaN : Number(value[key])]))
  if (keys.some((key) => !(size[key] >= 1 && size[key] <= SIZE_MAX_CM))) {
    errors.push(`${label} needs ${keys[0]}, ${keys[1]} and ${keys[2]}, each from 1 to ${SIZE_MAX_CM} cm. Leave all three empty to hide it.`)
    return null
  }
  return size
}

function sofaSizeFrom(value, errors) {
  const size = sizeFrom(value, SOFA_SIZE_KEYS, 'Sofa size', errors)
  return size && {kind: SOFA_KINDS.includes(value.kind) ? value.kind : SOFA_KINDS[0], ...size}
}

function materialNotesFrom(value, errors) {
  const notes = (Array.isArray(value) ? value : [])
    .map((note) => ({title: string(note?.title, 80), text: string(note?.text, 400)}))
    .filter((note) => note.title || note.text)
  if (notes.length > MATERIAL_NOTES_MAX) errors.push(`Use at most ${MATERIAL_NOTES_MAX} material notes.`)
  if (notes.some((note) => !note.title || !note.text)) errors.push('Every material note needs both a title and a description.')
  return notes
}

/**
 * Pure product validation. The route resolves the collection and writes the row.
 * @param {Record<string, any>} input
 */
export function validateProductInput(input) {
  const status = PRODUCT_STATUSES.includes(input.status) ? input.status : 'draft'
  const name = string(input.name, 120)
  const slug = string(input.slug?.current || input.slug, 96).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/(^-|-$)/g, '')
  const materials = list(input.materials)
  const benefits = list(input.benefits)
  const collectionId = string(input.collection?.id || input.collection?._id || input.collection?._ref, 128)
  const mainImageUrl = string(input.mainImage?.url || input.mainImage?.image?.asset?.url, IMAGE_URL_MAX)
  const mainImageVariants = Array.isArray(input.mainImage?.variants)
    ? input.mainImage.variants
        .filter((variant) => Number.isFinite(Number(variant?.width)) && typeof variant?.url === 'string')
        .map((variant) => ({width: Number(variant.width), url: variant.url}))
    : []

  const errors = []
  if (!name) errors.push('Product name is required.')
  if (!slug) errors.push('Slug is required.')
  if (status === 'active') {
    if (!string(input.sku, 80)) errors.push('SKU is required for active products.')
    if (!collectionId) errors.push('Category is required for active products.')
    if (!mainImageUrl) errors.push('Main image is required for active products.')
    if (!materials.length && !benefits.length) errors.push('Add at least one material or benefit for active products.')
  }
  const tableSize = sizeFrom(input.tableSize, TABLE_SIZE_KEYS, 'Table size', errors)
  const sofaSize = sofaSizeFrom(input.sofaSize, errors)
  if (tableSize && sofaSize) errors.push('Fill in either the table size or the sofa size, not both.')
  const materialNotes = materialNotesFrom(input.materialNotes, errors)
  if (errors.length) return {errors}

  const product = {
    name,
    slug,
    sku: string(input.sku, 80),
    status,
    featured: Boolean(input.featured),
    displayOrder: Math.max(0, Math.trunc(Number(input.displayOrder) || 0)),
    shortDescription: string(input.shortDescription, 280),
    productStory: string(input.productStory, 1000),
    colors: list(input.colors),
    dimensions: string(input.dimensions, 120),
    weight: string(input.weight, 40),
    materials,
    benefits,
    stockStatus: STOCK_STATUSES.includes(input.stockStatus) ? input.stockStatus : 'inStock',
    madeToOrder: Boolean(input.madeToOrder),
    leadTime: string(input.leadTime, 180),
    // Optional product-page details: each part of the page shows only when its field is filled.
    tableSize,
    sofaSize,
    seats: string(input.seats, 40),
    materialNotes,
    deliveryNotes: string(input.deliveryNotes, 300),
    assemblyInformation: string(input.assemblyInformation, 300),
    warranty: string(input.warranty, 300),
    whatsAppMessage: string(input.whatsAppMessage, 300),
    collection: collectionId ? {id: collectionId} : null,
    mainImage: mainImageUrl
      ? {
          url: mainImageUrl,
          ...(mainImageVariants.length ? {variants: mainImageVariants} : {}),
          altText: string(input.mainImage?.altText, 160) || name,
          ...(string(input.mainImage?.caption, 180) ? {caption: string(input.mainImage.caption, 180)} : {}),
          // Which colour the photo shows (a colour label of the product); kept so saving in /admin does not drop it.
          ...(string(input.mainImage?.colour, 80) ? {colour: string(input.mainImage.colour, 80)} : {}),
        }
      : null,
  }
  return {product, collectionId}
}
