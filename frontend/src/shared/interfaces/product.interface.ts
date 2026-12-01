export interface IProductVariant {
  id: string
  sku: string | null
  price: number
  stock: number
  imageUrl?: string | null
  attributes: Record<string, string>
}

export interface IProductVariantRequest {
  id?: string
  sku?: string | null
  price?: number | null
  stock: number
  imageUrl?: string | null
  attributes: Record<string, string>
}

/** Public shop summary returned on `GET /products/{id}`. */
export interface IProductShop {
  sellerId: string
  name: string
  productCount: number
  joinedAt: string
}

/** Product returned by BE `GET /products`, `/seller/products`, `/admin/products` (ProductResponse). */
export interface IProduct {
  id: string
  sellerId: string
  categoryId: string
  categoryName: string | null
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  imageUrls: string[]
  variants: IProductVariant[]
  isHidden: boolean
  stock: number
  createdAt: string
  shop?: IProductShop | null
}

/** Node of `GET /categories` (productCount covers the whole branch). */
export interface ICategory {
  id: string
  parentId: string | null
  name: string
  productCount: number
  children: ICategory[]
}

/** Body of `POST/PUT /seller/products`. */
export interface IProductRequest {
  name: string
  description: string
  price: number
  categoryId: string
  imageUrl?: string | null
  imageUrls: string[]
  variants?: IProductVariantRequest[]
  stock: number
}
