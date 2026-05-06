import { useState, useEffect, useRef } from 'react'
import { blink, type Category, type Product } from '../lib/blink'
import { ProductCard } from './ProductCard'

const CATEGORY_ICONS: Record<string, string> = {
  cat_milkshake: '🥤',
  cat_slush: '🧊',
  cat_juice: '🍊',
  cat_hot: '☕',
  cat_mojito: '🍹',
  cat_burger: '🍔',
  cat_baguette: '🥖',
  cat_sandwich: '🥪',
  cat_meals: '🍽️',
  cat_pasta: '🍝',
}

export function MenuSection() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const tabsRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function load() {
      try {
        const [cats, prods] = await Promise.all([
          blink.db.categories.list({ orderBy: { sortOrder: 'asc' } }) as Promise<Category[]>,
          blink.db.products.list({
            where: { isActive: '1' },
            orderBy: { sortOrder: 'asc' }
          }) as Promise<Product[]>,
        ])
        setCategories(cats)
        setProducts(prods)
        if (cats.length > 0) setActiveCategory(cats[0].id)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const filteredProducts = products.filter(p => p.categoryId === activeCategory)

  function scrollTabIntoView(catId: string) {
    const tab = tabsRef.current?.querySelector(`[data-cat="${catId}"]`)
    tab?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  function handleCategorySelect(catId: string) {
    setActiveCategory(catId)
    scrollTabIntoView(catId)
  }

  if (isLoading) {
    return (
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-muted" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4 mr-auto" />
                <div className="h-4 bg-muted rounded w-1/3 mr-auto" />
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section ref={sectionRef} id="menu" className="pb-20 px-4">
      {/* Section Header */}
      <div className="text-center mb-10">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-2">قائمة الطعام</h2>
        <p className="gold-text text-lg font-semibold">Our Menu</p>
        <div className="flex items-center justify-center gap-3 mt-4">
          <div className="w-12 h-px bg-gradient-to-r from-transparent to-amber-400/50" />
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <div className="w-12 h-px bg-gradient-to-l from-transparent to-amber-400/50" />
        </div>
      </div>

      {/* Category Tabs */}
      <div
        ref={tabsRef}
        className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <div className="flex gap-2 mx-auto px-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              data-cat={cat.id}
              onClick={() => handleCategorySelect(cat.id)}
              className={`
                flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full
                text-sm font-semibold whitespace-nowrap
                transition-all duration-200
                ${activeCategory === cat.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/30'
                  : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border'
                }
              `}
            >
              <span>{CATEGORY_ICONS[cat.id] ?? '•'}</span>
              <span>{cat.nameAr}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-6xl mx-auto">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            لا توجد منتجات في هذا القسم
          </div>
        ) : (
          <div
            key={activeCategory}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 animate-fade-in"
          >
            {filteredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
