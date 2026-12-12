import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { disconnectDatabase, prisma } from "../src/config/database";

const SALT_ROUNDS = 10;

async function main(): Promise<void> {
  const adminPasswordHash = await bcrypt.hash("Admin@123", SALT_ROUNDS);
  const userPasswordHash = await bcrypt.hash("User@123", SALT_ROUNDS);

  await prisma.user.upsert({
    where: { email: "admin@eventhub.com" },
    update: { name: "System Admin", role: Role.ADMIN },
    create: {
      name: "System Admin",
      email: "admin@eventhub.com",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "user@eventhub.com" },
    update: { name: "Demo Customer", role: Role.USER },
    create: {
      name: "Demo Customer",
      email: "user@eventhub.com",
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const sampleEvents = [
    {
      eventCode: "EVT-CON-001",
      name: "Midnight Synthwave Live",
      venue: "Blue Note Arena, Bengaluru",
      category: "concert",
      dateTime: new Date(now + 7 * dayMs),
      ticketPrice: 1499.0,
      seatsAvailable: 120,
    },
    {
      eventCode: "EVT-CNF-002",
      name: "Full-Stack Craftsmanship Summit 2027",
      venue: "HICC Convention Centre, Hyderabad",
      category: "conference",
      dateTime: new Date(now + 14 * dayMs),
      ticketPrice: 2999.0,
      seatsAvailable: 250,
    },
    {
      eventCode: "EVT-SPT-003",
      name: "Premier City Derby Finals",
      venue: "Chinnaswamy Stadium, Bengaluru",
      category: "sports",
      dateTime: new Date(now + 21 * dayMs),
      ticketPrice: 899.0,
      seatsAvailable: 80,
    },
    {
      eventCode: "EVT-THT-004",
      name: "The Glass Menagerie",
      venue: "Prithvi Theatre, Mumbai",
      category: "theatre",
      dateTime: new Date(now + 10 * dayMs),
      ticketPrice: 650.0,
      seatsAvailable: 45,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
