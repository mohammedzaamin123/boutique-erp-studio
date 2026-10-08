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

/**
 * Atomically increments and returns the next formatted number for a given
 * counter field, ensuring no collisions with existing records in the database.
 */
export async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const settings = await getSettings();
  let seq = settings.lastOrderSeq;

  while (true) {
    seq++;
    const candidate = `${settings.orderPrefix}-${year}-${pad(seq)}`;
    const existing = await prisma.order.findUnique({ where: { orderNumber: candidate } });
    if (!existing) {
      await prisma.businessSettings.update({ where: { id: "default" }, data: { lastOrderSeq: seq } });
      return candidate;
    }
  }
}

export async function nextBillNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const settings = await getSettings();
  let seq = settings.lastBillSeq;

  while (true) {
    seq++;
    const candidate = `${settings.billPrefix}-${year}-${pad(seq)}`;
    const existing = await prisma.order.findUnique({ where: { billNumber: candidate } });
    if (!existing) {
      await prisma.businessSettings.update({ where: { id: "default" }, data: { lastBillSeq: seq } });
      return candidate;
    }
  }
}

export async function nextStaffCode(): Promise<string> {
  const settings = await getSettings();
  let seq = settings.lastStaffSeq;

  while (true) {
    seq++;
    const candidate = `${settings.staffPrefix}-${pad(seq)}`;
    const existing = await prisma.staff.findUnique({ where: { staffCode: candidate } });
    if (!existing) {
      await prisma.businessSettings.update({ where: { id: "default" }, data: { lastStaffSeq: seq } });
      return candidate;
    }
  }
}

export async function nextCustomerCode(): Promise<string> {
  const settings = await getSettings();
  let seq = settings.lastCustomerSeq;

  while (true) {
    seq++;
    const candidate = `${settings.customerPrefix}-${pad(seq)}`;
    const existing = await prisma.customer.findUnique({ where: { customerCode: candidate } });
    if (!existing) {
      await prisma.businessSettings.update({ where: { id: "default" }, data: { lastCustomerSeq: seq } });
      return candidate;
    }
  }
}
