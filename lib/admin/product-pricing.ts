import { NextResponse } from "next/server";
import { normalizeSalePrice, validateSalePrice } from "@/lib/pricing";

export function resolveProductPricing(price: number, salePrice?: number | null) {
  const saleError = validateSalePrice(price, salePrice ?? null);
  if (saleError) {
    return {
      error: NextResponse.json({ error: saleError }, { status: 400 }),
    } as const;
  }

  return {
    price: Math.round(price),
    salePrice: normalizeSalePrice(price, salePrice ?? null),
  } as const;
}
