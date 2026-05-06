import { useState } from 'react'
import type { Product } from '../lib/blink'

// Placeholder images by category
const CATEGORY_PLACEHOLDERS: Record<string, string> = {
  cat_milkshake: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80',
  cat_slush: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  cat_juice: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80',
  cat_hot: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80',
  cat_mojito: 'https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&q=80',
  cat_burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
  cat_baguette: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
  cat_sandwich: 'https://images.unsplash.com/photo-1621852004158-f3bc188ace2d?w=400&q=80',
  cat_meals: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
  cat_pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80',
}

const DEFAULT_PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'

interface ProductCardProps {
  product: Product
  index?: number
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [imgError, setImgError] = useState(false)
  const imageUrl = !imgError && product.imageUrl
    ? product.imageUrl
    : (CATEGORY_PLACEHOLDERS[product.categoryId] ?? DEFAULT_PLACEHOLDER)

  const delay = Math.min(index * 60, 500)

  return (
    <div
      className="menu-card group bg-card rounded-2xl overflow-hidden cursor-default"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={imageUrl}
          alt={product.nameAr}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        {/* Gradient overlay on image */}
        <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-foreground font-semibold text-base leading-snug mb-2 text-right">
          {product.nameAr}
        </h3>
        <div className="flex items-center justify-end">
          <span className="gold-text font-bold text-lg">
            {product.price}
          </span>
        </div>
      </div>
    </div>
  )
}
