import {useEffect, useState} from 'react'
import {Trash2} from 'lucide-react'
import {adminRequest} from './adminApi'
import {isListed} from '../lib/homeProducts'
import {MAX_HERO_TAGS, tagPosition} from '../lib/roomPhoto'

/** Puts product names on the "Room" hero photo: choose a product, then click its place on the photo. */
export function HeroTagsEditor({image, tags, onChange}) {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    adminRequest('/api/admin/products')
      .then((data) => setProducts(data.products))
      .catch((requestError) => setError(requestError.message))
  }, [])

  const productName = (id) => products.find((product) => product._id === id)?.name || (products.length ? 'Product not found' : 'Loading…')
  const isLive = (id) => products.some((product) => product._id === id && isListed(product) && !product.hasDraft)
  const available = products.filter((product) => isListed(product) && !product.hasDraft && !tags.some((tag) => tag.productId === product._id))
  const change = (index, value) => onChange(tags.map((tag, i) => i === index ? {...tag, ...value} : tag))

  const place = (event) => {
    // A keyboard press on the photo has no position; the number fields do that job.
    if (!event.detail || !tags[active]) return
    change(active, tagPosition({x: event.clientX, y: event.clientY}, event.currentTarget.getBoundingClientRect()))
  }

  return <section className="admin-panel admin-form-section"><div><p className="admin-eyebrow">ROOM PHOTO</p><h2>Products on the photo</h2></div>
    {error && <div className="admin-alert admin-alert-error">{error}</div>}
    {!image?.url
      ? <p className="admin-muted">Upload a hero image first. Then you can name the products on it.</p>
      : <>
        <p className="admin-muted">Choose a product, then click its place on the photo. Name only pieces that are really in the photo. Phones show part of the photo, centred on product 1.</p>
        <button type="button" className="admin-hero-photo" aria-label="Photo: click to place the selected product" onClick={place}>
          <img src={image.url} alt=""/>
          {tags.map((tag, index) => <span key={tag.productId} className={`admin-hero-dot ${index === active ? 'is-active' : ''}`} style={{left: `${tag.x}%`, top: `${tag.y}%`}}>{index + 1}</span>)}
        </button>
        <div className="admin-mission-list">
          {tags.map((tag, index) => <div key={tag.productId} className={`admin-hero-tag ${index === active ? 'is-active' : ''}`}>
            <strong>{index + 1}</strong>
            <span className="admin-hero-name">{productName(tag.productId)}{products.length > 0 && !isLive(tag.productId) && ' (not on the website, so not shown)'}</span>
            {['x', 'y'].map((axis) => <input key={axis} type="number" min="0" max="100" step="0.1" aria-label={`Product ${index + 1}, ${axis === 'x' ? 'from the left' : 'from the top'} in percent`} value={tag[axis]} onChange={(event) => change(index, {[axis]: Math.min(100, Math.max(0, Number(event.target.value) || 0))})}/>)}
            <button type="button" className="admin-secondary-button" aria-pressed={index === active} onClick={() => setActive(index)}>{index === active ? 'Placing' : 'Move'}</button>
            <button type="button" className="admin-icon-button" aria-label={`Remove product ${index + 1} from the photo`} onClick={() => { onChange(tags.filter((_, i) => i !== index)); setActive(0) }}><Trash2 size={15}/></button>
          </div>)}
        </div>
        {tags.length < MAX_HERO_TAGS && <label className="admin-field"><span>Add a product</span>
          <select value="" onChange={(event) => { onChange([...tags, {productId: event.target.value, x: 50, y: 50}]); setActive(tags.length) }}>
            <option value="">Choose a product</option>
            {available.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}
          </select>
        </label>}
      </>}
  </section>
}
