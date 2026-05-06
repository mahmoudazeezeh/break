import { useState, useEffect, useRef } from 'react'
import { blink, type Category, type Product } from '../lib/blink'

const ADMIN_EMAIL = 'aaazeezeh@gmail.com'
const ADMIN_PASSWORD = 'BreakCorner@2025'

interface AdminPanelProps {
  onClose: () => void
}

type View = 'login' | 'dashboard'

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [view, setView] = useState<View>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({ nameAr: '', price: '', categoryId: '', imageUrl: '' })
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setView('dashboard')
      loadData()
    } else {
      setLoginError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
    }
  }

  async function loadData() {
    setIsLoading(true)
    try {
      const [cats, prods] = await Promise.all([
        blink.db.categories.list({ orderBy: { sortOrder: 'asc' } }) as Promise<Category[]>,
        blink.db.products.list({ orderBy: { sortOrder: 'asc' } }) as Promise<Product[]>,
      ])
      setCategories(cats)
      setProducts(prods)
      if (cats.length > 0 && !activeCategory) setActiveCategory(cats[0].id)
    } finally {
      setIsLoading(false)
    }
  }

  function openAddForm() {
    setFormData({ nameAr: '', price: '', categoryId: activeCategory, imageUrl: '' })
    setEditingProduct(null)
    setShowAddForm(true)
  }

  function openEditForm(product: Product) {
    setFormData({
      nameAr: product.nameAr,
      price: product.price,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl ?? '',
    })
    setEditingProduct(product)
    setShowAddForm(true)
  }

  async function handleImageUpload(file: File) {
    setUploading(true)
    setUploadProgress(0)
    try {
      const ext = file.name.split('.').pop() ?? 'jpg'
      const { publicUrl } = await blink.storage.upload(
        file,
        `products/${Date.now()}.${ext}`,
        { onProgress: (p) => setUploadProgress(p) }
      )
      setFormData(prev => ({ ...prev, imageUrl: publicUrl }))
    } catch (err) {
      console.error('Upload failed', err)
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingProduct) {
        await blink.db.products.update(editingProduct.id, {
          nameAr: formData.nameAr,
          price: formData.price,
          categoryId: formData.categoryId,
          imageUrl: formData.imageUrl || null,
          updatedAt: new Date().toISOString(),
        })
      } else {
        const id = `p_${Date.now()}`
        const maxOrder = products.filter(p => p.categoryId === formData.categoryId).length
        await blink.db.products.create({
          id,
          categoryId: formData.categoryId,
          nameAr: formData.nameAr,
          price: formData.price,
          imageUrl: formData.imageUrl || null,
          sortOrder: maxOrder + 1,
          isActive: 1,
        })
      }
      setSuccessMsg('تم الحفظ بنجاح')
      setTimeout(() => setSuccessMsg(''), 3000)
      setShowAddForm(false)
      await loadData()
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(productId: string) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return
    try {
      await blink.db.products.delete(productId)
      await loadData()
    } catch (err) {
      console.error(err)
    }
  }

  async function handleToggleActive(product: Product) {
    const newActive = Number(product.isActive) > 0 ? 0 : 1
    await blink.db.products.update(product.id, { isActive: newActive })
    await loadData()
  }

  const filteredProducts = products.filter(p => p.categoryId === activeCategory)

  // Login screen
  if (view === 'login') {
    return (
      <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl border border-border p-8 w-full max-w-sm shadow-2xl">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-foreground mb-1">لوحة الإدارة</h2>
            <p className="text-muted-foreground text-sm">Admin Panel</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4" dir="rtl">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                required
              />
            </div>
            {loginError && (
              <p className="text-destructive text-sm text-center">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full bg-primary text-white rounded-lg py-2.5 font-semibold transition-all hover:bg-primary/90 active:scale-95"
            >
              دخول
            </button>
          </form>
          <button
            onClick={onClose}
            className="w-full mt-3 text-muted-foreground text-sm hover:text-foreground transition-colors"
          >
            إلغاء
          </button>
        </div>
      </div>
    )
  }

  // Dashboard
  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto" dir="rtl">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-foreground text-lg">لوحة الإدارة</h2>
          <p className="text-muted-foreground text-xs">Break Corner</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openAddForm}
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            + إضافة منتج
          </button>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm px-3 py-2 rounded-lg border border-border transition-colors"
          >
            خروج
          </button>
        </div>
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="mx-4 mt-4 bg-green-500/20 border border-green-500/40 text-green-400 rounded-lg px-4 py-3 text-sm text-center">
          {successMsg}
        </div>
      )}

      <div className="p-4">
        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4" style={{ scrollbarWidth: 'none' }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat.id
                  ? 'bg-primary text-white'
                  : 'bg-card text-muted-foreground border border-border hover:bg-muted'
              }`}
            >
              {cat.nameAr}
            </button>
          ))}
        </div>

        {/* Products List */}
        {isLoading ? (
          <div className="text-center text-muted-foreground py-10">جاري التحميل...</div>
        ) : (
          <div className="space-y-2">
            {filteredProducts.length === 0 ? (
              <div className="text-center text-muted-foreground py-10">لا توجد منتجات</div>
            ) : (
              filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 bg-card rounded-xl border border-border p-3"
                >
                  {/* Image */}
                  <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.nameAr} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">
                        🍽️
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm truncate">{product.nameAr}</p>
                    <p className="text-amber-400 text-sm font-medium">{product.price}</p>
                  </div>

                  {/* Active toggle */}
                  <button
                    onClick={() => handleToggleActive(product)}
                    className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                      Number(product.isActive) > 0
                        ? 'border-green-500/40 text-green-400 bg-green-500/10'
                        : 'border-border text-muted-foreground'
                    }`}
                  >
                    {Number(product.isActive) > 0 ? 'مفعّل' : 'مخفي'}
                  </button>

                  {/* Actions */}
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEditForm(product)}
                      className="p-2 rounded-lg bg-muted hover:bg-border text-foreground transition-colors text-sm"
                    >
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors text-sm"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-60 bg-black/70 flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-foreground mb-4">
              {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">القسم</label>
                <select
                  value={formData.categoryId}
                  onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                >
                  <option value="">اختر القسم</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nameAr}</option>
                  ))}
                </select>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">اسم المنتج (عربي)</label>
                <input
                  type="text"
                  value={formData.nameAr}
                  onChange={e => setFormData(prev => ({ ...prev, nameAr: e.target.value }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">السعر</label>
                <input
                  type="text"
                  value={formData.price}
                  onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="مثال: 15₪"
                  className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                />
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">صورة المنتج</label>
                <div className="space-y-2">
                  {formData.imageUrl && (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                      <img src={formData.imageUrl} alt="preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                        className="absolute top-2 left-2 bg-black/70 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-full py-3 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors text-sm"
                  >
                    {uploading
                      ? `جاري الرفع... ${uploadProgress}%`
                      : 'اضغط لرفع صورة من الجهاز'
                    }
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (file) handleImageUpload(file)
                    }}
                  />
                  <p className="text-muted-foreground text-xs text-center">أو أدخل رابط الصورة</p>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={e => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-muted border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-primary text-white rounded-lg py-2.5 font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {saving ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-muted text-foreground rounded-lg py-2.5 font-semibold hover:bg-border transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
