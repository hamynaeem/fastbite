export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  categoryId: string;
  categoryName: string;
  image: string;
  featured: boolean;
  bestSeller: boolean;
  available: boolean;
  rating: number;
  prepTime: string;
  createdAt: string;
}
