import { prisma } from "./prisma";

async function getSettings() {
  let settings = await prisma.businessSettings.findUnique({ where: { id: "default" } });
  if (!settings) {
    settings = await prisma.businessSettings.create({ data: { id: "default" } });
  }
  return settings;
}

function pad(n: number, width = 4): string {
  return String(n).padStart(width, "0");
}

function extractTrailingNumber(value: string | null | undefined): number {
  if (!value) return 0;
  const match = value.match(/(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Generates the next formatted order number without looping over remote DB calls.
 */
export async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const settings = await getSettings();
  const prefix = `${settings.orderPrefix}-${year}-`;
  const latest = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });
  const maxExisting = extractTrailingNumber(latest?.orderNumber);
  const seq = Math.max(settings.lastOrderSeq, maxExisting) + 1;

  await prisma.businessSettings.update({
    where: { id: "default" },
    data: { lastOrderSeq: seq },
  });
  return `${prefix}${pad(seq)}`;
}

export async function nextBillNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const settings = await getSettings();
  const prefix = `${settings.billPrefix}-${year}-`;
  const latest = await prisma.order.findFirst({
    where: { billNumber: { startsWith: prefix } },
    orderBy: { billNumber: "desc" },
    select: { billNumber: true },
  });
  const maxExisting = extractTrailingNumber(latest?.billNumber);
  const seq = Math.max(settings.lastBillSeq, maxExisting) + 1;

  await prisma.businessSettings.update({
    where: { id: "default" },
    data: { lastBillSeq: seq },
  });
  return `${prefix}${pad(seq)}`;
}

export async function nextStaffCode(): Promise<string> {
  const [settings, latest] = await Promise.all([
    getSettings(),
    prisma.staff.findFirst({
      orderBy: { staffCode: "desc" },
      select: { staffCode: true },
    }),
  ]);
  const maxExisting = extractTrailingNumber(latest?.staffCode);
  const seq = Math.max(settings.lastStaffSeq, maxExisting) + 1;

  await prisma.businessSettings.update({
    where: { id: "default" },
    data: { lastStaffSeq: seq },
  });
  return `${settings.staffPrefix}-${pad(seq)}`;
}

export async function nextCustomerCode(): Promise<string> {
  const [settings, latest] = await Promise.all([
    getSettings(),
    prisma.customer.findFirst({
      orderBy: { customerCode: "desc" },
      select: { customerCode: true },
    }),
  ]);
  const maxExisting = extractTrailingNumber(latest?.customerCode);
  const seq = Math.max(settings.lastCustomerSeq, maxExisting) + 1;

  await prisma.businessSettings.update({
    where: { id: "default" },
    data: { lastCustomerSeq: seq },
  });
  return `${settings.customerPrefix}-${pad(seq)}`;
}
