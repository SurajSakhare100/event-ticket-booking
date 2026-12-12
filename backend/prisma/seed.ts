import bcrypt from "bcryptjs";
import { BookingStatus, Role } from "@prisma/client";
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

  const demoUser = await prisma.user.upsert({
    where: { email: "user@eventhub.com" },
    update: { name: "Demo Customer", role: Role.USER },
    create: {
      name: "Demo Customer",
      email: "user@eventhub.com",
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  const now = new Date();
  const futureAt = (daysAhead: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  const sampleEvents = [
    {
      eventCode: "EVT-CON-001",
      name: "Midnight Synthwave Live",
      venue: "Blue Note Arena, Bengaluru",
      category: "concert",
      dateTime: futureAt(1, 20),
      ticketPrice: 1499.0,
      seatsAvailable: 120,
    },
    {
      eventCode: "EVT-CNF-002",
      name: "Full-Stack Craftsmanship Summit",
      venue: "HICC Convention Centre, Hyderabad",
      category: "conference",
      dateTime: futureAt(2, 10),
      ticketPrice: 2999.0,
      seatsAvailable: 250,
    },
    {
      eventCode: "EVT-SPT-003",
      name: "Premier City Derby Finals",
      venue: "Chinnaswamy Stadium, Bengaluru",
      category: "sports",
      dateTime: futureAt(3, 18),
      ticketPrice: 899.0,
      seatsAvailable: 80,
    },
    {
      eventCode: "EVT-THT-004",
      name: "The Glass Menagerie",
      venue: "Prithvi Theatre, Mumbai",
      category: "theatre",
      dateTime: futureAt(4, 19),
      ticketPrice: 650.0,
      seatsAvailable: 45,
    },
    {
      eventCode: "EVT-CON-005",
      name: "Acoustic Sunset Sessions",
      venue: "Mehboob Studio, Mumbai",
      category: "concert",
      dateTime: futureAt(5, 19),
      ticketPrice: 1250.0,
      seatsAvailable: 0,
    },
    {
      eventCode: "EVT-CNF-006",
      name: "AI Engineering & TDD Forum",
      venue: "Taj West End, Bengaluru",
      category: "conference",
      dateTime: futureAt(6, 9),
      ticketPrice: 3499.0,
      seatsAvailable: 65,
    },
    {
      eventCode: "EVT-SPT-007",
      name: "National Badminton Open",
      venue: "Kanteerava Indoor Stadium, Bengaluru",
      category: "sports",
      dateTime: futureAt(9, 16),
      ticketPrice: 550.0,
      seatsAvailable: 140,
    },
    {
      eventCode: "EVT-THT-008",
      name: "Symphony Under the Stars",
      venue: "Jawahar Kala Kendra, Jaipur",
      category: "theatre",
      dateTime: futureAt(12, 20),
      ticketPrice: 1100.0,
      seatsAvailable: 95,
    },
  ];

  const seededEvents = [];
  for (const event of sampleEvents) {
    const record = await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime,
        ticketPrice: event.ticketPrice,
        seatsAvailable: event.seatsAvailable,
      },
      create: event,
    });
    seededEvents.push(record);
  }

  const existingBookingsCount = await prisma.booking.count({
    where: { userId: demoUser.id },
  });

  if (existingBookingsCount === 0 && seededEvents.length >= 2) {
    await prisma.booking.createMany({
      data: [
        {
          userId: demoUser.id,
          eventId: seededEvents[0].id,
          tickets: 2,
          totalPrice: Number(seededEvents[0].ticketPrice) * 2,
          status: BookingStatus.CONFIRMED,
        },
        {
          userId: demoUser.id,
          eventId: seededEvents[3].id,
          tickets: 1,
          totalPrice: Number(seededEvents[3].ticketPrice),
          status: BookingStatus.CANCELLED,
        },
      ],
    });
  }

  console.log("Database seeded successfully with 8 events and demo bookings.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
