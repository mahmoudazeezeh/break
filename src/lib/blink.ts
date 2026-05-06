import { createClient } from '@blinkdotnew/sdk'

export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID,
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY,
  auth: { mode: 'managed' },
})

export type Category = {
  id: string
  nameAr: string
  nameEn: string
  sortOrder: number
  createdAt: string
}

export type Product = {
  id: string
  categoryId: string
  nameAr: string
  price: string
  imageUrl: string | null
  sortOrder: number
  isActive: string | number
  createdAt: string
  updatedAt: string
}
