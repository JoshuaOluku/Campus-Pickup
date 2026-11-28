import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase/client'
import { useCart } from '../cart/CartContext'
import { ArrowLeft, Plus, ShoppingCart, Clock, Check, Home } from 'lucide-react'

interface Category { id: string; name: string }
interface Product { id: string; name: string; description: string; price: number; category_id: string; image_url: string | null }
interface Vendor { id: string; name: string; description: string; avg_prep_time_minutes?: number }

const foodPhotos:Record<string,string> = {
  'hello rice':'https://www.calabardelicacy.com.ng/src/assets/img/photos/pizza.png',
  'rice and stew':'https://www.calabardelicacy.com.ng/src/assets/img/photos/pizza.png',
  'fried rice & chicken':'https://glovo.dhmedia.io/image/stores-glovo/stores/9f4f2ef666c59e161788adfb874aba3e1e3c14fb73c9619ee584920dc9d70750?t=W3siYXV0byI6eyJxIjoibG93In19LHsicmVzaXplIjp7Im1vZGUiOiJmaXQiLCJ3aWR0aCI6MTI4MCwiaGVpZ2h0IjoxMjB9fV0%3D',
  'jollof rice & beef':'https://mama-t.de/cdn/shop/files/Jolloff-Rice_1-1_v2-min.jpg?v=1695461210',
  'pounded yam & egusi':'https://primary.jwwb.nl/public/j/w/n/temp-qwphjddvlwejcxdsfxpj/image-high.png',
  'chin chin':'https://images.squarespace-cdn.com/content/v1/6446c38b8d45c913ff83d504/1682373134979-0RQ74EI45CWX5AJBMPYL/Chin_Chin.jpeg?format=2500w',
  'meat pie':'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/nigerian_meat_pie.jpg',
  'indomie carton':'https://cdn.rexolia.com/media/afronellys/product_images/indomie_chicken-4.jpg',
  'biscuits pack':'https://www.supermart.ng/cdn/shop/files/SPNY307.jpg?v=1688699027',
  'chicken & chips':'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=900&auto=format&fit=crop&q=85',
  'chips':'https://hips.hearstapps.com/hmg-prod/images/tasty-french-fries-on-plate-on-wooden-table-royalty-free-image-523488914-1551911192.jpg?crop=0.625xw%3A0.938xh%3B0.375xw%2C0.0259xh&resize=1200%3A%2A',
  'doughnut':'https://tb-static.uber.com/prod/image-proc/processed_images/903b8fbd926fad861a3d81d9391bd14b/30be7d11a3ed6f6183354d1933fbb6c7.jpeg',
  'muffin':'https://europortal.europastry.com/catalog_images/images/21570.jpg',
  'sandwich':'https://d1w7312wesee68.cloudfront.net/Qgg_YBbvsoYs_xDhYh7NZy-s6ZgBkydvG4LCTEplkeo/resize%3Afit%3A720%3A720/plain/s3%3A/toasttab/restaurants/restaurant-285696000000000000/menu/items/2/item-1400000004172368362_1771613427.jpg',
  'bread loaf':'https://www.bakersdelight.com.au/cdn/shop/collections/1039.webp?v=1762684225&width=3840',
  'milo':'https://store.mba101badminton.com/cdn/shop/files/MBA-Retail-Beverages-Nestle-Milo-ActiveGo.png?v=1752991380&width=1445',
  'tea':'https://semeiniy.kz/wa-data/public/shop/products/91/53/125391/images/68388/68388.970.jpg',
  'malt drink':'https://static.wixstatic.com/media/667e45_8b47ea44df524cb6a078ff336db69eee~mv2.png/v1/fill/w_980%2Ch_980%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/667e45_8b47ea44df524cb6a078ff336db69eee~mv2.png',
  'bottled water':'https://thegridfoodmarket.com/cdn/shop/products/Water_8cd439b9-8e5b-4551-9b18-1eb4f712963c.jpg?v=1637819273',
  'water 50cl':'https://thegridfoodmarket.com/cdn/shop/products/Water_8cd439b9-8e5b-4551-9b18-1eb4f712963c.jpg?v=1637819273',
  'coke 50cl':'https://noreco.fr/wp-content/uploads/2020/11/coca-50-cl.jpeg',
  'energy drink':'https://signalytics.ai/wp-content/uploads/2025/05/amazon-product-image-main.png',
  'iced coffee':'https://images.deliveryhero.io/image/global-menu-service/TB_OM/vendor/761467/product/d0e401eb-0270-47a7-a1ef-2647a45ef274.jpg',
  'hot latte':'https://www.latifebelgrad.com/images/items/latte.jpg'
}
function imageFor(product: Product) {
  if (product.image_url) return product.image_url
  const name = product.name.trim().toLowerCase()
  if (foodPhotos[name]) return foodPhotos[name]
  if (/burger/.test(name)) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=720&auto=format&fit=crop&q=85'
  if (/pizza/.test(name)) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=720&auto=format&fit=crop&q=85'
  if (/chicken|grill|roast|suya/.test(name)) return foodPhotos['chicken & chips']
  if (/noodle|indomie/.test(name)) return foodPhotos['indomie carton']
  if (/coffee/.test(name)) return foodPhotos['iced coffee']
  if (/tea/.test(name)) return foodPhotos.tea
  if (/drink|juice|smoothie|water|malt|soda/.test(name)) return foodPhotos['malt drink']
  return foodPhotos['rice and stew']
}

export default function VendorMenuPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addToCart, items, itemCount } = useCart()
  const [vendor, setVendor] = useState<Vendor | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [addedId, setAddedId] = useState('')

  useEffect(() => {
    async function fetchMenu() {
      if (!slug) return
      const { data: vendorData } = await supabase.from('vendors')
        .select('id, name, description, avg_prep_time_minutes').eq('slug', slug).single()
      if (vendorData) {
        setVendor(vendorData)
        const { data: catData } = await supabase.from('categories')
          .select('id, name').eq('vendor_id', vendorData.id).eq('is_active', true).order('sort_order')
        if (catData) setCategories(catData)
        const { data: prodData } = await supabase.from('products')
          .select('id, name, description, price, category_id, image_url')
          .eq('vendor_id', vendorData.id).eq('is_available', true).order('name')
        if (prodData) setProducts(prodData)
      }
      setLoading(false)
    }
    fetchMenu()
  }, [slug])

  const vendorItems = useMemo(() => items.filter(item => item.vendor_id === vendor?.id), [items, vendor?.id])
  const vendorCount = vendorItems.reduce((sum,item)=>sum+item.quantity,0)
  const vendorTotal = vendorItems.reduce((sum,item)=>sum+item.price*item.quantity,0)
  const formatPrice = (price: number) => `₦${(price / 100).toLocaleString()}`

  if (loading) return <div className="min-h-screen bg-[#f7f8fa] p-4"><div className="mx-auto max-w-3xl space-y-4">{[1,2,3].map(i=><div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200"/>)}</div></div>

  return (
    <main className="min-h-screen bg-[#f7f8fa] pb-32">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1"><button onClick={()=>navigate(-1)} aria-label="Go back" className="rounded-xl p-2 text-[#4c12a8] hover:bg-slate-100"><ArrowLeft size={21}/></button><button onClick={()=>navigate('/')} aria-label="Go home" className="rounded-xl p-2 text-[#4c12a8] hover:bg-slate-100"><Home size={20}/></button></div>
          <div className="min-w-0 flex-1 px-3 text-center"><h1 className="truncate font-extrabold text-[#4c12a8]">{vendor?.name}</h1><p className="text-xs text-slate-500">Menu · Order ahead, collect when ready</p></div>
          <Link to="/cart" aria-label="View cart" className="relative rounded-xl p-2 text-[#4c12a8] hover:bg-slate-100"><ShoppingCart size={21}/>{itemCount>0&&<span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">{itemCount}</span>}</Link>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-7 rounded-3xl bg-[#4c12a8] p-6 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-200">Made for campus life</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">What would you like today?</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">{vendor?.description || 'Choose your favourites and place an order for pickup.'}</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-blue-100"><Clock size={14}/> Typical preparation: {vendor?.avg_prep_time_minutes || 15} minutes</div>
        </div>
        {categories.length===0 ? <p className="py-16 text-center text-slate-500">No menu items available yet.</p> : categories.map(category=>{
          const categoryProducts=products.filter(p=>p.category_id===category.id)
          if(!categoryProducts.length)return null
          return <section key={category.id} className="mb-8"><div className="mb-4 flex items-end justify-between"><h3 className="text-xl font-extrabold text-[#4c12a8]">{category.name}</h3><span className="text-xs text-slate-400">{categoryProducts.length} items</span></div>
            <div className="grid gap-4 sm:grid-cols-2">{categoryProducts.map(product=><article key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="relative h-40 overflow-hidden bg-slate-100"><img src={imageFor(product)} alt={product.name} loading="lazy" className="h-full w-full object-cover" onError={e=>{e.currentTarget.src=foodPhotos.meal}}/><span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-600">Illustrative image</span></div>
              <div className="flex items-start justify-between gap-3 p-4"><div className="min-w-0 flex-1"><h4 className="font-bold text-slate-900">{product.name}</h4><p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{product.description || 'Freshly prepared and ready for pickup.'}</p><p className="mt-3 font-extrabold text-[#4c12a8]">{formatPrice(product.price)}</p></div>
                <button onClick={()=>{addToCart({id:product.id,vendor_id:vendor!.id,name:product.name,price:product.price,image_url:product.image_url||imageFor(product)});setAddedId(product.id);window.setTimeout(()=>setAddedId(''),900)}} aria-label={`Add ${product.name} to cart`} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-500 text-white transition hover:bg-orange-600">{addedId===product.id?<Check size={19}/>:<Plus size={19}/>}</button>
              </div>
            </article>)}</div>
          </section>
        })}
      </section>
      {vendorCount>0&&<div className="fixed inset-x-0 bottom-4 z-30 px-4"><div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-[#4c12a8] p-3 text-white shadow-2xl ring-1 ring-white/15"><div className="flex min-w-0 items-center gap-3"><div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white/10"><img src={vendorItems[0]?.image_url || foodPhotos.meal} alt="" className="h-full w-full object-cover"/><span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[10px] font-bold">{vendorCount}</span></div><div className="min-w-0"><p className="text-sm font-bold">{vendorItems[0]?.name || 'Your selection'}{vendorItems.length>1 ? ' +' + (vendorItems.length-1) + ' more' : ''}</p><p className="truncate text-xs text-blue-100">{formatPrice(vendorTotal)} · {vendor?.name}</p><p className="text-[10px] text-blue-200">Mini cart preview</p></div></div><Link to="/cart" className="flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white hover:bg-orange-600">View cart <ArrowLeft className="rotate-180" size={16}/></Link></div></div>}
    </main>
  )
}
