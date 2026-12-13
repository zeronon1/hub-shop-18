export function normalizeSalePrice(price: number, salePrice?: number | null) {
  if (salePrice == null) return null;
  if (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= price) return null;
  return Math.round(salePrice);
}

export function validateSalePrice(price: number, salePrice?: number | null) {
  if (salePrice == null) return null;
  if (!Number.isFinite(price) || price < 0) return "ราคาไม่ถูกต้อง";
  if (!Number.isFinite(salePrice) || salePrice <= 0) return "ราคาลดต้องมากกว่า 0";
  if (salePrice >= price) return "ราคาลดต้องน้อยกว่าราคาปกติ";
  return null;
}

export function isProductOnSale(price: number, salePrice?: number | null) {
  return price > 0 && salePrice != null && salePrice > 0 && salePrice < price;
}

export function getProductEffectivePrice(price: number, salePrice?: number | null) {
  return isProductOnSale(price, salePrice) ? (salePrice as number) : price;
}
