// Behind the build: live numbers from the shop, plus the LinkedIn button
import '../cart.js';
import { getProducts, getCategories } from '../api.js';

const linkedin = document.querySelector('#linkedin');
if (linkedin && linkedin.getAttribute('href') !== '#') linkedin.hidden = false;

const set = (name, value) => {
  const node = document.querySelector(`[data-stat="${name}"]`);
  if (node) node.textContent = String(value);
};

try {
  const [products, categories] = await Promise.all([getProducts({ forShop: true }), getCategories()]);
  const countries = new Set(
    products.map((p) => (p.origin || '').split(',').pop().trim()).filter(Boolean)
  );
  set('pieces', products.filter((p) => p.status === 'available').length);
  set('countries', countries.size);
  set('categories', categories.length);
} catch (error) {
  console.error(error); // the page still reads fine without the numbers
}
