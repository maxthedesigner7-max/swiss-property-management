import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://maxthedesigner@localhost:5432/swiss_property_db?schema=public",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Clean up
  await prisma.document.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  // Users
  // CHANGE BEFORE PRODUCTION — set SEED_ADMIN_PASSWORD env var to override the default password
  const hashedPassword = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD ?? "CHANGE_ME_IN_PRODUCTION", // CHANGE BEFORE PRODUCTION
    12
  );
  await prisma.user.create({
    data: {
      email: "admin@swissproperties.net",
      name: "Admin User",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.create({
    data: {
      email: "manager@swissproperties.net",
      name: "Maria Al Hamdan",
      // CHANGE BEFORE PRODUCTION — set SEED_ADMIN_PASSWORD env var or replace this password
      password: await bcrypt.hash(
        process.env.SEED_ADMIN_PASSWORD ?? "CHANGE_ME_IN_PRODUCTION", // CHANGE BEFORE PRODUCTION
        12
      ),
      role: "MANAGER",
    },
  });

  console.log("✅ Created users");

  // Properties
  const property1 = await prisma.property.create({
    data: {
      name: "Al Hamidiya Residences",
      street: "Al Hamidiya 1, Street 5",
      city: "Ajman",
      emirate: "Ajman",
      zip: "00000",
      country: "United Arab Emirates",
      type: "APARTMENT",
      description: "Premium residential building in the heart of Ajman city centre.",
    },
  });

  const property2 = await prisma.property.create({
    data: {
      name: "Business Bay Tower",
      street: "Business Bay, Al Abraj Street",
      city: "Dubai",
      emirate: "Dubai",
      zip: "00000",
      country: "United Arab Emirates",
      type: "MIXED_USE",
      description: "Mixed-use tower with retail ground floor and residential upper floors.",
    },
  });

  const property3 = await prisma.property.create({
    data: {
      name: "Corniche Villa Complex",
      street: "Corniche Road, Al Bustan",
      city: "Ajman",
      emirate: "Ajman",
      zip: "00000",
      country: "United Arab Emirates",
      type: "VILLA",
    },
  });

  console.log("✅ Created properties");

  // Units for property 1
  const units1 = await Promise.all([
    prisma.unit.create({
      data: { propertyId: property1.id, unitNumber: "1A", floor: 1, type: "TWO_BR", sizeSqm: 85, rentAmount: 2800, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property1.id, unitNumber: "1B", floor: 1, type: "ONE_BR", sizeSqm: 55, rentAmount: 1950, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property1.id, unitNumber: "2A", floor: 2, type: "THREE_BR", sizeSqm: 110, rentAmount: 3600, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property1.id, unitNumber: "2B", floor: 2, type: "TWO_BR", sizeSqm: 80, rentAmount: 2600, status: "VACANT" },
    }),
    prisma.unit.create({
      data: { propertyId: property1.id, unitNumber: "3A", floor: 3, type: "FOUR_BR_PLUS", sizeSqm: 145, rentAmount: 4500, status: "OCCUPIED" },
    }),
  ]);

  // Units for property 2
  const units2 = await Promise.all([
    prisma.unit.create({
      data: { propertyId: property2.id, unitNumber: "G1", floor: 0, type: "RETAIL", sizeSqm: 120, rentAmount: 5500, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property2.id, unitNumber: "1A", floor: 1, type: "STUDIO", sizeSqm: 38, rentAmount: 1600, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property2.id, unitNumber: "1B", floor: 1, type: "TWO_BR", sizeSqm: 72, rentAmount: 2900, status: "MAINTENANCE" },
    }),
    prisma.unit.create({
      data: { propertyId: property2.id, unitNumber: "2A", floor: 2, type: "TWO_BR", sizeSqm: 75, rentAmount: 3100, status: "VACANT" },
    }),
  ]);

  // Units for property 3
  const units3 = await Promise.all([
    prisma.unit.create({
      data: { propertyId: property3.id, unitNumber: "A1", floor: 1, type: "ONE_BR", sizeSqm: 48, rentAmount: 1450, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property3.id, unitNumber: "A2", floor: 1, type: "TWO_BR", sizeSqm: 68, rentAmount: 1850, status: "OCCUPIED" },
    }),
    prisma.unit.create({
      data: { propertyId: property3.id, unitNumber: "B1", floor: 2, type: "STUDIO", sizeSqm: 32, rentAmount: 1200, status: "VACANT" },
    }),
  ]);

  console.log("✅ Created units");

  // Tenants
  const tenants = await Promise.all([
    prisma.tenant.create({
      data: {
        firstName: "Ahmed", lastName: "Al Mansouri",
        email: "ahmed.almansouri@gmail.com", phone: "+971 50 123 4567",
        nationalId: "784-1234-5678901-1",
        emergencyContact: "Fatima Al Mansouri +971 50 987 6543",
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "Sara", lastName: "Al Hashimi",
        email: "sara.alhashimi@outlook.com", phone: "+971 55 234 5678",
        dateOfBirth: new Date("1990-03-15"),
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "Mohammed", lastName: "Al Rashidi",
        email: "mohammed.alrashidi@gmail.com", phone: "+971 56 345 6789",
        nationalId: "784-9876-5432101-2",
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "Layla", lastName: "Al Farsi",
        email: "layla.alfarsi@hotmail.com", phone: "+971 50 456 7890",
        dateOfBirth: new Date("1985-07-22"),
        emergencyContact: "Khalid Al Farsi +971 50 111 2233",
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "James", lastName: "Wilson",
        email: "j.wilson@medicclinic.ae", phone: "+971 4 567 8901",
        notes: "Commercial tenant — medical clinic",
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "Noor", lastName: "Al Zaabi",
        email: "noor.alzaabi@gmail.com", phone: "+971 55 678 9012",
        dateOfBirth: new Date("1995-11-30"),
      },
    }),
    prisma.tenant.create({
      data: {
        firstName: "David", lastName: "Chen",
        email: "david.chen@email.com", phone: "+971 52 789 0123",
      },
    }),
  ]);

  console.log("✅ Created tenants");

  // Leases
  const today = new Date();
  const lease1 = await prisma.lease.create({
    data: {
      tenantId: tenants[0].id, unitId: units1[0].id,
      startDate: new Date("2023-01-01"), endDate: new Date("2025-12-31"),
      rentAmount: 2800, depositAmount: 5600, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease2 = await prisma.lease.create({
    data: {
      tenantId: tenants[1].id, unitId: units1[1].id,
      startDate: new Date("2023-06-01"),
      rentAmount: 1950, depositAmount: 3900, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease3 = await prisma.lease.create({
    data: {
      tenantId: tenants[2].id, unitId: units1[2].id,
      startDate: new Date("2022-09-01"), endDate: new Date("2026-08-31"),
      rentAmount: 3600, depositAmount: 7200, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease4 = await prisma.lease.create({
    data: {
      tenantId: tenants[3].id, unitId: units1[4].id,
      startDate: new Date("2024-01-01"),
      rentAmount: 4500, depositAmount: 9000, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease5 = await prisma.lease.create({
    data: {
      tenantId: tenants[4].id, unitId: units2[0].id,
      startDate: new Date("2022-01-01"), endDate: new Date("2027-12-31"),
      rentAmount: 5500, depositAmount: 11000, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease6 = await prisma.lease.create({
    data: {
      tenantId: tenants[5].id, unitId: units2[1].id,
      startDate: new Date("2024-03-01"),
      rentAmount: 1600, depositAmount: 3200, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease7 = await prisma.lease.create({
    data: {
      tenantId: tenants[6].id, unitId: units3[0].id,
      startDate: new Date("2023-11-01"),
      rentAmount: 1450, depositAmount: 2900, depositPaid: true, status: "ACTIVE",
    },
  });
  const lease8 = await prisma.lease.create({
    data: {
      tenantId: tenants[0].id, unitId: units3[1].id,
      startDate: new Date("2021-01-01"), endDate: new Date("2023-12-31"),
      rentAmount: 1650, depositAmount: 3300, depositPaid: true, status: "EXPIRED",
    },
  });

  console.log("✅ Created leases");

  // Payments — last 4 months for active leases
  const activeLeases = [lease1, lease2, lease3, lease4, lease5, lease6, lease7];
  for (const lease of activeLeases) {
    for (let i = 3; i >= 0; i--) {
      const dueDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const isPaid = i > 0;
      await prisma.payment.create({
        data: {
          leaseId: lease.id,
          amount: lease.rentAmount,
          dueDate,
          paidDate: isPaid ? new Date(dueDate.getFullYear(), dueDate.getMonth(), Math.floor(Math.random() * 5) + 1) : null,
          status: i === 0 ? (Math.random() > 0.3 ? "PAID" : "OVERDUE") : "PAID",
          method: isPaid ? (["BANK_TRANSFER", "BANK_TRANSFER", "BANK_TRANSFER", "CASH"][Math.floor(Math.random() * 4)] as "BANK_TRANSFER" | "CASH") : null,
        },
      });
    }
  }

  // One overdue payment
  await prisma.payment.create({
    data: {
      leaseId: lease8.id,
      amount: 1650,
      dueDate: new Date("2023-12-01"),
      status: "OVERDUE",
    },
  });

  console.log("✅ Created payments");

  // Maintenance Requests
  await Promise.all([
    prisma.maintenanceRequest.create({
      data: {
        unitId: units1[0].id, title: "Broken dishwasher",
        description: "Dishwasher not draining properly. Water pools at the bottom after cycle.",
        priority: "MEDIUM", status: "IN_PROGRESS", category: "APPLIANCE",
        assignedTo: "Gulf Appliance Services LLC",
      },
    }),
    prisma.maintenanceRequest.create({
      data: {
        unitId: units1[2].id, title: "Heating not working in bedroom",
        description: "The radiator in the master bedroom is cold even when heating is on.",
        priority: "HIGH", status: "OPEN", category: "HVAC",
      },
    }),
    prisma.maintenanceRequest.create({
      data: {
        unitId: units2[2].id, title: "Water leak in bathroom",
        description: "Pipe under bathroom sink is leaking. Needs urgent attention.",
        priority: "URGENT", status: "IN_PROGRESS", category: "PLUMBING",
        assignedTo: "Emirates Plumbing Solutions",
      },
    }),
    prisma.maintenanceRequest.create({
      data: {
        unitId: units3[0].id, title: "Flickering lights in kitchen",
        description: "Kitchen ceiling light flickers intermittently.",
        priority: "LOW", status: "OPEN", category: "ELECTRICAL",
      },
    }),
    prisma.maintenanceRequest.create({
      data: {
        unitId: units2[0].id, title: "Front door lock sticky",
        description: "Commercial unit front door lock is difficult to operate. Key gets stuck.",
        priority: "MEDIUM", status: "RESOLVED", category: "STRUCTURAL",
        assignedTo: "Ajman Locksmith Services",
        resolvedDate: new Date("2025-04-10"),
      },
    }),
    prisma.maintenanceRequest.create({
      data: {
        unitId: units1[4].id, title: "Balcony door doesn't close properly",
        description: "The balcony sliding door doesn't seal when closed, causing draft.",
        priority: "MEDIUM", status: "CLOSED", category: "STRUCTURAL",
        resolvedDate: new Date("2025-03-15"),
        notes: "Replaced weatherstrip. Problem resolved.",
      },
    }),
  ]);

  console.log("✅ Created maintenance requests");
  console.log("\n🎉 Seed complete!");
  console.log("\n📋 Demo credentials:");
  console.log("   Admin: admin@swissproperties.net / [password set via SEED_ADMIN_PASSWORD or CHANGE_ME_IN_PRODUCTION]");
  console.log("   Manager: manager@swissproperties.net / [password set via SEED_ADMIN_PASSWORD or CHANGE_ME_IN_PRODUCTION]");
  console.log("\n⚠️  CHANGE BEFORE PRODUCTION — set SEED_ADMIN_PASSWORD env var before seeding.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
