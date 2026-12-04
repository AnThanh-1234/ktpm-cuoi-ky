/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import {
  FieldErrorMapper,
  extractErrorMessage,
  handleUnprocessableErrors,
} from '@/shared/error-handler'
import { Role, TypeDialog } from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IProduct } from '@/shared/interfaces/product.interface'
import {
  IOptionValue,
  ISearchParamConfig,
} from '@/shared/interfaces/share.interface'
import { useCategories } from '@/shared/hooks/use-categories'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import {
  IProductFormState,
  ISellerProductForm,
  ProductFormErrors,
  ProductFormField,
  ProductFormTextField,
} from './_interface'
import { useProductImages } from './_use-product-images'
import { useProductVariants } from './_use-product-variants'
import {
  reconstructFromProduct,
  validateProductForm,
  variantComboKey,
} from './_variant-matrix'

export { variantComboKey }

const PAGE_SIZE = 10

const INITIAL_FORM: ISellerProductForm = { page: 1, keyword: '' }

const URL_PARAMS: ISearchParamConfig<ISellerProductForm>[] = [
  { key: 'page', type: 'number' },
  { key: 'keyword', type: 'string' },
]

const EMPTY_FORM: IProductFormState = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  stock: '0',
  imageUrls: [],
  optionGroups: [],
  skuMap: {},
}

/**
 * Hook điều phối chính của trang Quản lý sản phẩm Seller (`/seller/products`):
 * - Chặn truy cập bằng `useRequireRole([Role.SELLER])`, tải danh sách phân trang + tìm kiếm có debounce 400ms.
 * - Kết hợp 2 sub-hook `useProductImages` và `useProductVariants` cho modal Tạo/Sửa sản phẩm.
 * - Khi sửa sản phẩm: tách rõ việc cập nhật thông tin ở Catalog và chỉ gọi endpoint chỉnh tồn kho
 *   (`PUT /products/{id}/stock` hoặc `PUT /products/{id}/stock/batch`) cho những dòng thực sự thay đổi số lượng,
 *   rồi cập nhật thẳng state bảng từ response để tránh gọi thừa `GET /seller/products`.
 */
export function useSellerProducts() {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const guard = useRequireRole([Role.SELLER])
  const categories = useCategories(false)

  const list = usePaginatedList<IProduct, ISellerProductForm>({
    url: PathApi.sellerProducts,
    take: PAGE_SIZE,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })

  // Ô tìm kiếm dùng debounce 400ms để tránh gửi request liên tục khi Seller đang gõ.
  const [keywordInput, setKeywordInput] = useState(list.form.keyword)
  const debouncedKeyword = useDebouncedValue(keywordInput.trim(), 400)
  const { setFilters } = list
  useEffect(() => {
    if (debouncedKeyword !== list.form.keyword)
      setFilters({ keyword: debouncedKeyword })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword])
  useEffect(() => {
    if (list.form.keyword !== keywordInput.trim())
      setKeywordInput(list.form.keyword)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.form.keyword])

  // ---- Trạng thái hộp thoại Tạo mới / Chỉnh sửa sản phẩm ----
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<IProduct | null>(null)
  const [form, setForm] = useState<IProductFormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  const images = useProductImages(form.imageUrls, setForm, setErrors)
  const variants = useProductVariants(form, setForm, setErrors)

  /** Cập nhật 1 trường văn bản/số trong form và xóa lỗi cũ của trường đó. */
  const setField = (field: ProductFormTextField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  /** Mở hộp thoại tạo sản phẩm mới với form trống. */
  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    variants.resetBulk()
    setErrors({})
    setOpen(true)
  }

  /** Mở hộp thoại sửa sản phẩm có sẵn, đồng thời dựng lại nhóm tùy chọn và ma trận SKU từ `p.variants`. */
  const openEdit = (p: IProduct) => {
    setEditing(p)
    const imageUrls =
      p.imageUrls && p.imageUrls.length > 0
        ? p.imageUrls
        : p.imageUrl
          ? [p.imageUrl]
          : []
    const { optionGroups, skuMap } = reconstructFromProduct(p)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      categoryId: p.categoryId,
      stock: String(p.stock),
      imageUrls,
      optionGroups,
      skuMap,
    })
    variants.resetBulk()
    setErrors({})
    setOpen(true)
  }

  const close = () => setOpen(false)

  const category: IOptionValue | undefined = categories.options.find(
    (o) => o.value === form.categoryId,
  )
  const setCategory = (o: IOptionValue) =>
    setField('categoryId', String(o.value))

  /**
   * Gửi form tạo mới hoặc cập nhật sản phẩm:
   * 1. Validate nhanh phía client.
   * 2. Gọi `POST /seller/products` hoặc `PUT /seller/products/{id}`.
   * 3. Nếu đang sửa và có thay đổi tồn kho thực tế -> gọi thêm API Inventory (`/stock` hoặc `/stock/batch`).
   * 4. Ánh xạ lỗi 422 từ BE về đúng từng field trên form nếu có.
   */
  const submit = async () => {
    const validationErrors = validateProductForm(form, variants.skuRows)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const variantPayloads = variants.skuRows.map((row) => {
      const priceStr = row.cell.price.trim()
      return {
        ...(row.cell.id ? { id: row.cell.id } : {}),
        sku: row.cell.sku.trim() || null,
        price: priceStr === '' ? null : Number(priceStr),
        stock: Number(row.cell.stock || 0),
        imageUrl: row.cell.imageUrl.trim() || null,
        attributes: row.attributes,
      }
    })

    const hasVariants = variantPayloads.length > 0
    const computedStock = hasVariants
      ? variantPayloads.reduce((sum, v) => sum + v.stock, 0)
      : Number(form.stock || 0)

    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: form.categoryId,
      imageUrl: form.imageUrls[0] ?? null,
      imageUrls: form.imageUrls,
      variants: variantPayloads,
      stock: computedStock,
    }

    dispatch(showLoading())
    try {
      const res = editing
        ? await apiClient.put<IProduct, IBaseResponse<IProduct>>(
            PathApi.sellerProduct(editing.id),
            body,
          )
        : await apiClient.post<IProduct, IBaseResponse<IProduct>>(
            PathApi.sellerProducts,
            body,
          )

      let updatedProduct = res?.data ?? null

      // Tồn kho thực tế do Inventory quản lý; chỉ gọi endpoint tồn kho cho sản phẩm/biến thể cũ
      // có số lượng thay đổi tường minh (dùng 1 batch request duy nhất cho nhiều biến thể).
      if (editing) {
        if (!hasVariants && body.stock !== editing.stock) {
          await apiClient.put(PathApi.productStock(editing.id), {
            quantity: body.stock,
          })
          if (updatedProduct) {
            updatedProduct = { ...updatedProduct, stock: body.stock }
          }
        } else if (hasVariants) {
          const prevStockByVariantId = new Map(
            (editing.variants ?? []).map((v) => [v.id, v.stock]),
          )
          const changedExisting = variantPayloads.filter(
            (v): v is typeof v & { id: string } =>
              Boolean(v.id) && prevStockByVariantId.get(v.id!) !== v.stock,
          )
          if (changedExisting.length > 0) {
            await apiClient.put(PathApi.productStockBatch(editing.id), {
              items: changedExisting.map((v) => ({
                variantId: v.id,
                quantity: v.stock,
              })),
            })
            if (updatedProduct) {
              const adjustedMap = new Map(
                changedExisting.map((v) => [v.id, v.stock]),
              )
              const nextVariants = (updatedProduct.variants ?? []).map((v) =>
                adjustedMap.has(v.id)
                  ? { ...v, stock: adjustedMap.get(v.id)! }
                  : v,
              )
              updatedProduct = {
                ...updatedProduct,
                variants: nextVariants,
                stock: nextVariants.reduce((sum, v) => sum + v.stock, 0),
              }
            }
          }
        }
      }

      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      setOpen(false)

      // Khi sửa sản phẩm: cập nhật trực tiếp hàng trong state từ response (bỏ hẳn GET /seller/products thừa).
      if (editing && updatedProduct) {
        const saved = updatedProduct
        list.updateItem(
          (item) => item.id === editing.id,
          () => saved,
        )
      } else {
        list.reload()
      }
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const set = (field: ProductFormField) => (message: string) =>
          setErrors((prev) => ({ ...prev, [field]: message }))
        const fieldMap: FieldErrorMapper = {
          name: {
            setter: set('name'),
            labels: [trans(Lang.seller_products.f_name)],
          },
          description: {
            setter: set('description'),
            labels: [trans(Lang.seller_products.f_description)],
          },
          price: {
            setter: set('price'),
            labels: [trans(Lang.seller_products.f_price)],
          },
          categoryId: {
            setter: set('categoryId'),
            labels: [trans(Lang.seller_products.f_category)],
          },
          stock: {
            setter: set('stock'),
            labels: [trans(Lang.seller_products.f_stock)],
          },
          imageUrls: {
            setter: set('imageUrls'),
            labels: [trans(Lang.seller_products.f_images)],
          },
          variants: {
            setter: set('variants'),
            labels: [trans(Lang.seller_products.f_variants)],
          },
        }
        await handleUnprocessableErrors(e, fieldMap, dispatch)
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  // ---- delete ----
  const remove = async (p: IProduct) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.delete<unknown, IBaseResponse>(
        PathApi.sellerProduct(p.id),
      )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      list.reload()
    } catch (e) {
      if (axios.isAxiosError(e)) {
        dispatch(
          showDialog({
            description: extractErrorMessage(e),
            type: TypeDialog.ERROR,
          }),
        )
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  const confirmRemove = (p: IProduct) => {
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(Lang.seller_products.confirm_delete, [p.name]),
        textLeft: trans(Lang.seller_products.delete),
        textRight: trans(Lang.common.cancel),
        onLeft: () => remove(p),
      }),
    )
  }

  return {
    data: list.data,
    locale,
    guard,
    keyword: keywordInput,
    setKeyword: setKeywordInput,
    setPage: list.setPage,
    categoryOptions: categories.options,
    // form
    open,
    editing,
    form,
    errors,
    category,
    setField,
    setCategory,
    openCreate,
    openEdit,
    close,
    submit,
    confirmRemove,
    // images & variants sub-hooks
    ...images,
    ...variants,
  }
}
