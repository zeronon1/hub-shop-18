import { db } from "@/lib/db";
import { playerIdError, toPlayerIdField } from "@/lib/id-field";
import { getProductEffectivePrice } from "@/lib/pricing";

export const ORDER_STATUSES = ["pending", "paid", "failed", "cancelled", "shipped"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "รอชำระเงิน",
  paid: "สำเร็จ",
  failed: "ไม่สำเร็จ",
  cancelled: "ยกเลิก",
  shipped: "เติมแล้ว",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export type OrderLine = {
  productId: string;
  gameName: string;
  name: string;
  image: string;
  priceBaht: number;
  quantity: number;
  playerName: string;
  openId: string;
  idFieldLabel: string;
};

export type Order = {
  orderNo: string;
  status: OrderStatus;
  totalBaht: number;
  playerName: string;
  openId: string;
  idFieldLabel: string;
  note?: string;
  createdAt: string;
  paidAt?: string;
  items: OrderLine[];
};

type OrderRow = {
  orderNo: string;
  status: string;
  totalBaht: number;
  playerName: string;
  openId: string;
  idFieldLabel: string;
  note: string | null;
  paidAt: Date | null;
  createdAt: Date;
  items: OrderLine[];
};

function mapOrder(row: OrderRow): Order {
  return {
    orderNo: row.orderNo,
    status: isOrderStatus(row.status) ? row.status : "paid",
    totalBaht: row.totalBaht,
    playerName: row.playerName,
    openId: row.openId,
    idFieldLabel: row.idFieldLabel,
    note: row.note ?? undefined,
    createdAt: row.createdAt.toISOString(),
    paidAt: row.paidAt?.toISOString(),
    items: row.items.map((item) => ({
      productId: item.productId,
      gameName: item.gameName,
      name: item.name,
      image: item.image,
      priceBaht: item.priceBaht,
      quantity: item.quantity,
      playerName: item.playerName,
      openId: item.openId,
      idFieldLabel: item.idFieldLabel,
    })),
  };
}

const orderInclude = { items: true } as const;

export async function listOrders(status?: OrderStatus): Promise<Order[]> {
  const rows = await db.order.findMany({
    where: status ? { status } : undefined,
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapOrder);
}

export async function getOrder(orderNo: string): Promise<Order | undefined> {
  const row = await db.order.findUnique({
    where: { orderNo },
    include: orderInclude,
  });
  return row ? mapOrder(row) : undefined;
}

export async function updateOrderStatus(orderNo: string, status: OrderStatus): Promise<Order | undefined> {
  const existing = await db.order.findUnique({ where: { orderNo }, select: { id: true } });
  if (!existing) return undefined;

  const updated = await db.order.update({
    where: { orderNo },
    data: {
      status,
      paidAt: status === "paid" ? new Date() : undefined,
    },
    include: orderInclude,
  });
  return mapOrder(updated);
}

export type CheckoutLine = {
  productId: string;
  quantity: number;
  playerName: string;
  openId: string;
};

function orderNumber() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("");
  const suffix = Math.floor(Math.random() * 900 + 100);
  return `IT${stamp}${suffix}`;
}

export async function createTestOrder(lines: CheckoutLine[]): Promise<Order> {
  if (!lines.length) throw new Error("ไม่มีสินค้าในตะกร้า");

  const normalized = lines.map((line) => ({
    productId: String(line.productId ?? "").trim(),
    quantity: Math.floor(Number(line.quantity)),
    playerName: String(line.playerName ?? "").trim(),
    openId: String(line.openId ?? "").trim(),
  }));

  for (const line of normalized) {
    if (!line.productId) throw new Error("ไม่พบสินค้าในรายการ");
    if (!Number.isFinite(line.quantity) || line.quantity < 1 || line.quantity > 99) {
      throw new Error("จำนวนสินค้าไม่ถูกต้อง");
    }
    if (line.playerName.length < 2) throw new Error("กรอกชื่อผู้เล่นอย่างน้อย 2 ตัวอักษร");
  }

  const products = await db.product.findMany({
    where: { id: { in: normalized.map((line) => line.productId) }, isActive: true },
    include: { category: { include: { idField: true } } },
  });
  const byId = new Map(products.map((product) => [product.id, product]));

  const items = normalized.map((line) => {
    const product = byId.get(line.productId);
    if (!product) throw new Error("มีสินค้าที่ปิดขายหรือไม่พบในระบบ");
    if (product.stock < line.quantity) throw new Error(`${product.name} คงเหลือไม่พอ`);
    const field = toPlayerIdField(product.category.idField);
    if (field) {
      const problem = playerIdError(line.openId, field);
      if (problem) throw new Error(problem);
    }
    return {
      product,
      quantity: line.quantity,
      playerName: line.playerName,
      openId: field ? line.openId : "",
      idFieldLabel: field?.label ?? "",
      priceBaht: getProductEffectivePrice(product.price, product.salePrice),
    };
  });

  const totalBaht = items.reduce((sum, item) => sum + item.priceBaht * item.quantity, 0);
  const uniquePlayers = [...new Set(items.map((item) => item.playerName))];
  const filledIds = items.filter((item) => item.openId);
  const uniqueIds = [...new Set(filledIds.map((item) => item.openId))];
  const uniqueLabels = [...new Set(filledIds.map((item) => item.idFieldLabel))];
  const paidAt = new Date();

  const created = await db.$transaction(async (tx) => {
    for (const item of items) {
      const updated = await tx.product.updateMany({
        where: { id: item.product.id, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (updated.count !== 1) throw new Error(`${item.product.name} คงเหลือไม่พอ`);
    }

    return tx.order.create({
      data: {
        orderNo: orderNumber(),
        status: "paid",
        totalBaht,
        playerName: uniquePlayers.length === 1 ? uniquePlayers[0] : "หลายบัญชี",
        openId: uniqueIds.length === 1 ? uniqueIds[0] : "",
        idFieldLabel: uniqueIds.length === 1 && uniqueLabels.length === 1 ? uniqueLabels[0] : "",
        note: "สร้างจากระบบทดสอบ ยังไม่ผ่านเกตเวย์ชำระเงิน",
        paidAt,
        items: {
          create: items.map((item) => ({
            productId: item.product.id,
            gameName: item.product.category.label,
            name: item.product.name,
            image: item.product.image,
            priceBaht: item.priceBaht,
            quantity: item.quantity,
            playerName: item.playerName,
            openId: item.openId,
            idFieldLabel: item.idFieldLabel,
          })),
        },
      },
      include: orderInclude,
    });
  });

  return mapOrder(created);
}
