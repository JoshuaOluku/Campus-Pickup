import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase/client'
import { useCart } from '../cart/CartContext'
import { ArrowLeft, Plus, ShoppingCart, Clock, Check, Home } from 'lucide-react'

interface Category { id: string; name: string }
interface Product { id: string; name: string; description: string; price: number; category_id: string; image_url: string | null }
interface Vendor { id: string; name: string; description: string; avg_prep_time_minutes?: number }

const foodPhotos = {
  meal: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=720&auto=format&fit=crop&q=85',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=720&auto=format&fit=crop&q=85',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=720&auto=format&fit=crop&q=85',
  chicken: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=720&auto=format&fit=crop&q=85',
  pasta: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=720&auto=format&fit=crop&q=85',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=720&auto=format&fit=crop&q=85',
  sandwich: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=720&auto=format&fit=crop&q=85',
  drink: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=720&auto=format&fit=crop&q=85',
  dessert: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=720&auto=format&fit=crop&q=85'
}
function imageFor(product: Product) {
  if (product.image_url) return product.image_url
  const name = product.name.toLowerCase()
  if (/burger|beef|cheese/.test(name)) return foodPhotos.burger
  if (/pizza/.test(name)) return foodPhotos.pizza
  if (/chicken|grill|roast|suya/.test(name)) return foodPhotos.chicken
  if (/pasta|noodle|spaghetti|macaroni/.test(name)) return foodPhotos.pasta
  if (/salad|vegetable|fruit/.test(name)) return foodPhotos.salad
  if (/sandwich|shawarma|wrap|snack|toast/.test(name)) return foodPhotos.sandwich
  if (/drink|juice|smoothie|coffee|tea|water|malt|soda/.test(name)) return foodPhotos.drink
  if (/cake|dessert|pastry|doughnut|donut|pancake/.test(name)) return foodPhotos.dessert
  return foodPhotos.meal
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
