import { API_BASE_URL } from './config';

export const normalizeMenuItem = (dish) => ({
  id: dish._id,
  name: dish.name,
  type: dish.category,
  category: dish.category,
  description: dish.description,
  price: `₹${dish.price}`,
  priceValue: dish.price,
  rating: String(dish.rating ?? 0),
  image: dish.imageUrl,
  ingredients: Array.isArray(dish.ingredients) ? dish.ingredients : [],
  isVegetarian: dish.isVegetarian,
  isAvailable: dish.isAvailable,
  isFeatured: dish.isFeatured,
});

export const fetchMenuItems = async () => {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${API_BASE_URL}/api/menu`);
  if (!response.ok) {
    throw new Error(`Menu request failed (${response.status})`);
  }

  const payload = await response.json();
  if (!payload.success || !Array.isArray(payload.data)) {
    throw new Error('Invalid menu response');
  }

  return payload.data.map(normalizeMenuItem);
};

export const fetchMenuItem = async (id) => {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${API_BASE_URL}/api/menu/${id}`);
  if (!response.ok) {
    throw new Error(`Dish request failed (${response.status})`);
  }

  const payload = await response.json();
  if (!payload.success || !payload.data) {
    throw new Error('Invalid dish response');
  }

  return normalizeMenuItem(payload.data);
};
