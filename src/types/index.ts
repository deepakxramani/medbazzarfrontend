export interface ApiResponse<T = unknown> {
  ok: boolean;
  status: boolean;
  data: T;
  message: string;
  error?: string;
}

export interface Category {
  categoryid: number | string;
  categoryname: string;
  picture: string;
}

export interface SubCategory {
  subcategoryid: number | string;
  categoryid: number | string;
  categoryname?: string;
  subcategoryname: string;
  picture: string;
}

export interface Brand {
  brandid: number | string;
  brandname: string;
  brandicon: string;
}

export interface Concern {
  concernid: number | string;
  concernname: string;
  picture: string;
}

export interface Banner {
  bannerid?: number | string;
  bannertype: string;
  brandid?: number | string;
  picture: string;
}

export interface Product {
  productid: number | string;
  categoryid: number | string;
  categoryname?: string;
  subcategoryid: number | string;
  subcategoryname?: string;
  brandid: number | string;
  brandname?: string;
  productname: string;
  description: string;
  picture: string;
}

export interface ProductDetail {
  productdetailid: number | string;
  categoryid?: number | string;
  categoryname?: string;
  subcategoryid?: number | string;
  subcategoryname?: string;
  brandid?: number | string;
  brandname?: string;
  productid?: number | string;
  productname: string;
  productsubname?: string;
  concernid?: number | string;
  concernname?: string;
  description?: string;
  pd_description?: string;
  weight?: string | number;
  weighttype?: string;
  type?: string;
  packaging?: string;
  qty?: number | string;
  price: number | string;
  offerprice: number | string;
  offertype?: string;
  picture: string;
  product_picture?: string;
  multi_picture?: string;
}

export interface CartItem extends ProductDetail {
  cartQty: number;
}

export interface UserProfile {
  userid?: number | string;
  username?: string;
  mobileno?: string;
  emailid?: string;
  address?: string;
  picture?: string;
  orderdate?: string;
}

export interface UserAddress {
  addressid?: number | string;
  mobileno?: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AdminUser {
  adminid?: number | string;
  adminname?: string;
  emailid?: string;
  mobileno?: string;
  picture?: string;
  token?: string;
}

export type SortOption =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "discount_desc"
  | "name_asc";

export interface FilterState {
  search: string;
  categoryIds: string[];
  subCategoryIds: string[];
  brandIds: string[];
  concernIds: string[];
  offerTypes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  onlyDiscounted: boolean;
  sortBy: SortOption;
}
