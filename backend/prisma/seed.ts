import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { subDays, startOfMonth, endOfMonth } from "date-fns";

const prisma = new PrismaClient();

// All records below are DEMO DATA for local development only.
async function main() {
  console.log("Seeding demo data (development only)...");

  await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "Tarique Abbas Boutique",
      address: "MG Road, Kozhikode, Kerala",
      phone: "+91 90000 00000",
      email: "hello@tariqueabbas.example",
      currency: "INR",
    },
  });

  const passwordHash = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@boutique.local" },
    update: {},
    create: { name: "Admin", email: "admin@boutique.local", passwordHash, role: "ADMIN" },
  });

  // ---- Customers ----------------------------------------------------------
  const customerSeeds = [
    { name: "Anjali Menon", phone: "9847012345", gender: "FEMALE" as const },
    { name: "Fathima Rashid", phone: "9847023456", gender: "FEMALE" as const },
    { name: "Rahul Nair", phone: "9847034567", gender: "MALE" as const },
    { name: "Asha Pillai", phone: "9847045678", gender: "FEMALE" as const },
    { name: "Vendor - Sree Textiles", phone: "9847099999", gender: "MALE" as const, customerType: "VENDOR" as const },
  ];
  const customers = [];
  let cSeq = 0;
  for (const c of customerSeeds) {
    cSeq++;
    customers.push(
      await prisma.customer.create({
        data: {
          customerCode: `CUST-${String(cSeq).padStart(4, "0")}`,
          name: c.name,
          phone: c.phone,
          gender: c.gender,
          customerType: c.customerType ?? "CLIENT",
        },
      })
    );
  }

  // ---- Staff ----------------------------------------------------------------
  const itemRates: Record<string, number> = { Blouse: 150, "Saree Fall": 50, Lining: 40, Pad: 30 };

  const asha = await prisma.staff.create({
    data: {
      staffCode: "STAFF-0001",
      name: "Asha",
      phone: "9895011111",
      payType: "PIECE_RATE",
      rates: { create: Object.entries(itemRates).map(([itemName, rate]) => ({ itemName, rate })) },
    },
  });
  const fathimaStaff = await prisma.staff.create({
    data: {
      staffCode: "STAFF-0002",
      name: "Fathima",
      phone: "9895022222",
      payType: "PIECE_RATE",
      rates: { create: Object.entries(itemRates).map(([itemName, rate]) => ({ itemName, rate })) },
    },
  });
  const rasiya = await prisma.staff.create({
    data: {
      staffCode: "STAFF-0003",
      name: "Rasiya",
      phone: "9895033333",
      payType: "MONTHLY_SALARY",
      monthlySalary: 18000,
    },
  });

  // ---- Production entries (last 20 days) ------------------------------------
  const pieceStaff = [asha, fathimaStaff];
  const items = Object.keys(itemRates);
  for (let d = 20; d >= 1; d--) {
    const date = subDays(new Date(), d);
    for (const staff of pieceStaff) {
      const itemName = items[Math.floor(Math.random() * items.length)];
      const quantity = Math.floor(Math.random() * 8) + 1;
      const rate = itemRates[itemName];
      await prisma.productionEntry.create({
        data: {
          entryDate: date,
          staffId: staff.id,
          itemName,
          pieceRate: rate,
          quantity,
          earning: rate * quantity,
          status: "CONFIRMED",
          signedAt: date,
        },
      });
    }
    // Attendance for the monthly-salary worker
    await prisma.attendance.create({
      data: { staffId: rasiya.id, attendanceDate: date, present: Math.random() > 0.15 },
    });
  }

  // ---- Orders with items + payments ------------------------------------------
  const jobCatalog = [
    { itemName: "Blouse", rate: 1200 },
    { itemName: "Saree Fall", rate: 200 },
    { itemName: "Lining", rate: 300 },
    { itemName: "Pad", rate: 150 },
  ];
  const statuses: Array<"PENDING" | "IN_PROGRESS" | "READY" | "DELIVERED"> = [
    "PENDING",
    "IN_PROGRESS",
    "READY",
    "DELIVERED",
  ];

  let orderSeq = 0;
  let billSeq = 0;
  for (let i = 0; i < 24; i++) {
    orderSeq++;
    const customer = customers[i % (customers.length - 1)]; // skip the vendor
    const numItems = 1 + Math.floor(Math.random() * 2);
    const chosenItems = Array.from({ length: numItems }, () => {
      const job = jobCatalog[Math.floor(Math.random() * jobCatalog.length)];
      const quantity = 1 + Math.floor(Math.random() * 2);
      return { itemName: job.itemName, quantity, rate: job.rate, amount: job.rate * quantity };
    });
    const billAmount = chosenItems.reduce((s, it) => s + it.amount, 0);
    const orderDate = subDays(new Date(), Math.floor(Math.random() * 45));
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    billSeq++;

    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-2026-${String(orderSeq).padStart(4, "0")}`,
        billNumber: `BILL-2026-${String(billSeq).padStart(4, "0")}`,
        orderDate,
        customerId: customer.id,
        gender: customer.gender ?? undefined,
        status,
        trialDate: subDays(orderDate, -3),
        deliveryDate: subDays(orderDate, -10),
        billAmount,
        items: { create: chosenItems },
      },
    });

    // Random partial/full payment
    const paidPortion = [0.5, 1, 0.3, 1][i % 4];
    const paymentAmount = Math.round(billAmount * paidPortion);
    if (paymentAmount > 0) {
      await prisma.payment.create({
        data: {
          orderId: order.id,
          amount: paymentAmount,
          mode: (["CASH", "UPI", "BANK_TRANSFER"] as const)[i % 3],
          paymentDate: orderDate,
        },
      });
    }

    // Occasional order-linked material expense
    if (i % 3 === 0) {
      const expense = await prisma.expense.create({
        data: {
          expenseDate: orderDate,
          expenseType: "ORDER_EXPENSE",
          category: "MATERIAL",
          description: "Fabric & lining purchase",
          amount: 300 + Math.floor(Math.random() * 500),
          mode: "CASH",
          orderExpense: { create: { orderId: order.id } },
        },
      });
    }
  }

  // ---- Shop expenses ------------------------------------------------------
  const shopExpenses = [
    { category: "RENT" as const, description: "Monthly shop rent", amount: 25000 },
    { category: "UTILITIES" as const, description: "Electricity bill", amount: 4500 },
    { category: "THREAD" as const, description: "Thread & notions stock", amount: 2000 },
    { category: "OTHER" as const, description: "Shop maintenance", amount: 1200 },
  ];
  for (const e of shopExpenses) {
    await prisma.expense.create({
      data: {
        expenseDate: startOfMonth(new Date()),
        expenseType: "SHOP_EXPENSE",
        category: e.category,
        description: e.description,
        amount: e.amount,
        mode: "BANK_TRANSFER",
      },
    });
  }

  // ---- Staff advances -------------------------------------------------------
  await prisma.staffAdvance.create({
    data: { staffId: asha.id, amount: 1000, mode: "CASH", advanceDate: subDays(new Date(), 5) },
  });
  await prisma.staffAdvance.create({
    data: { staffId: fathimaStaff.id, amount: 500, mode: "UPI", advanceDate: subDays(new Date(), 3) },
  });

  // Update sequence counters in BusinessSettings to match seeded records
  await prisma.businessSettings.update({
    where: { id: "default" },
    data: {
      lastOrderSeq: orderSeq,
      lastBillSeq: billSeq,
      lastCustomerSeq: cSeq,
      lastStaffSeq: 2,
    },
  });

  console.log("Seed complete. Admin login: admin@boutique.local / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
