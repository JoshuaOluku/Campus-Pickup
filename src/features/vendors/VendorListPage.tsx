import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { Store, Clock, ShoppingBag, Search, MapPin, ArrowRight, Utensils, ShoppingBasket, CupSoda, Grid2X2, Home, ClipboardList, ShoppingCart } from 'lucide-react'

interface Vendor {
  id: string
  name: string
  slug: string
  description: string
  category: string
  avg_prep_time_minutes: number
}

const quickCategories = [
  { label: 'Food', icon: Utensils, match: 'food', tone: 'bg-orange-50 text-orange-600' },
  { label: 'Groceries', icon: ShoppingBasket, match: 'grocer', tone: 'bg-green-50 text-green-700' },
  { label: 'Drinks', icon: CupSoda, match: 'drink', tone: 'bg-blue-50 text-blue-700' },
  { label: 'More', icon: Grid2X2, match: 'all', tone: 'bg-violet-50 text-violet-700' },
]

export default function VendorListPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    async function fetchVendors() {
      if (!profile?.campus_id) { setLoading(false); return }
      const { data, error } = await supabase
        .from('vendors')
        .select('id, name, slug, description, category, avg_prep_time_minutes')
        .eq('campus_id', profile.campus_id)
        .eq('status', 'approved')
        .eq('is_approved', true)
        .order('name')
      if (!error && data) setVendors(data)
      setLoading(false)
    }
    fetchVendors()
  }, [profile?.campus_id])

  const categories = useMemo(() => ['All', ...Array.from(new Set(vendors.map(v => v.category).filter(Boolean)))], [vendors])
  const visibleVendors = useMemo(() => vendors.filter(v =>
    (category === 'All' || v.category === category) &&
    (v.name.toLowerCase().includes(search.toLowerCase()) || v.description?.toLowerCase().includes(search.toLowerCase()) || v.category?.toLowerCase().includes(search.toLowerCase()))
  ), [vendors, category, search])

  function chooseQuickCategory(match: string) {
    if (match === 'all') { setCategory('All'); return }
    const found = categories.find(c => c.toLowerCase().includes(match))
    if (found) setCategory(found)
    else setCategory('All')
  }

  return (
    <main className="min-h-screen bg-[#f7f5fc] pb-28">
      <header className="sticky top-0 z-30 border-b border-violet-100/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-7">
          <Link to="/" aria-label="Piklo home" className="flex items-center gap-2.5">
            <img src="/piklo-mark.svg" alt="" className="h-10 w-10 rounded-xl" />
            <span className="text-[25px] font-black tracking-tight text-[#261052]">Piklo</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-800 sm:flex"><MapPin size={13}/> Your campus</span>
            <Link to="/orders" aria-label="My orders" className="relative grid h-10 w-10 place-items-center rounded-full bg-violet-50 text-violet-800 hover:bg-violet-100"><ShoppingBag size={19}/></Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-7">
        <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#5b21b6] via-[#4c12a8] to-[#32106f] p-5 text-white shadow-xl shadow-violet-900/15 sm:p-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-violet-200">Campus life, simplified</p>
            <h1 className="mt-2 text-[27px] font-extrabold leading-tight tracking-tight sm:text-4xl">Good day! What would you like today?</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-violet-100 sm:text-base">Pre-order food and more, skip the queues, and enjoy campus life.</p>
            <label className="mt-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-slate-400 shadow-lg shadow-violet-950/10">
              <Search size={19}/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search for food or vendor..." className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"/>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-violet-100">
            <span className="flex items-center gap-1.5"><span className="text-orange-300">↗</span> Order ahead</span>
            <span className="flex items-center gap-1.5"><Clock size={14}/> Skip queues</span>
            <span className="flex items-center gap-1.5"><Store size={14}/> Support vendors</span>
          </div>
        </section>

        <section className="mt-6">
          <div className="grid grid-cols-4 gap-3">
            {quickCategories.map(({label,icon:Icon,match,tone}) => (
              <button key={label} onClick={() => chooseQuickCategory(match)} className="flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3.5 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tone}`}><Icon size={22}/></span>
                <span className="text-xs font-bold text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-4 flex items-end justify-between">
            <div><h2 className="text-xl font-extrabold tracking-tight text-[#261052]">Popular vendors</h2><p className="mt-1 text-xs text-slate-500">{loading ? 'Finding vendors...' : `${visibleVendors.length} vendor${visibleVendors.length === 1 ? '' : 's'} available`}</p></div>
            <button onClick={() => {setCategory('All');setSearch('')}} className="text-xs font-bold text-violet-700">See all <ArrowRight className="ml-1 inline" size={14}/></button>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {categories.map(c => <button key={c} onClick={() => setCategory(c)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${category === c ? 'bg-[#4c12a8] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{c}</button>)}
          </div>
          {loading ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-44 animate-pulse rounded-2xl bg-violet-100"/>)}</div> :
            visibleVendors.length === 0 ? <div className="rounded-2xl border border-dashed border-violet-200 bg-white px-6 py-12 text-center"><Store className="mx-auto mb-3 text-violet-400" size={30}/><h3 className="font-bold text-slate-800">{vendors.length ? 'No matching vendors' : 'More vendors coming soon'}</h3><p className="mt-1 text-sm text-slate-500">{vendors.length ? 'Try another search or category.' : 'We are working on bringing your campus favourites online.'}</p></div> :
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleVendors.map((v,i) => <button key={v.id} onClick={() => navigate(`/vendor/${v.slug}`)} className="group overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-lg">
                <div className={`relative flex h-28 items-end overflow-hidden p-4 ${['bg-gradient-to-br from-orange-100 to-amber-200','bg-gradient-to-br from-emerald-100 to-green-200','bg-gradient-to-br from-violet-100 to-fuchsia-200'][i%3]}`}>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/80 text-violet-800 shadow-sm"><Store size={22}/></span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Available</span>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-violet-700">{v.category || 'Campus vendor'}</p>
                  <h3 className="mt-1 font-extrabold text-slate-900">{v.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{v.description || 'Explore the menu and order ahead.'}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span className="flex items-center gap-1"><Clock size={13}/> {v.avg_prep_time_minutes || 15} min prep</span><span className="font-bold text-violet-800">View menu <ArrowRight className="ml-1 inline" size={13}/></span></div>
                </div>
              </button>)}
            </div>}
        </section>
        <p className="mt-8 text-center text-[11px] text-slate-400">Piklo · Order. Collect. Enjoy.</p>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-violet-100 bg-white/95 px-5 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <Link to="/" className="flex flex-col items-center gap-1 px-4 py-1 text-violet-800"><Home size={20}/><span className="text-[10px] font-bold">Home</span></Link>
          <Link to="/orders" className="flex flex-col items-center gap-1 px-4 py-1 text-slate-400"><ClipboardList size={20}/><span className="text-[10px] font-semibold">Orders</span></Link>
          <Link to="/cart" className="flex flex-col items-center gap-1 px-4 py-1 text-slate-400"><ShoppingCart size={20}/><span className="text-[10px] font-semibold">Cart</span></Link>
        </div>
      </nav>
      <a href="https://form.typeform.com/to/HomcqhOf" target="_blank" rel="noreferrer" className="fixed bottom-24 right-4 z-30 rounded-full bg-[#4c12a8] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-900/20">Give feedback</a>
    </main>
  )
}
