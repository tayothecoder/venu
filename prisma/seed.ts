import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("seeding database...")

  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.menuItem.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.roomCharge.deleteMany()
  await prisma.seatingSession.deleteMany()
  await prisma.guest.deleteMany()
  await prisma.table.deleteMany()
  await prisma.staff.deleteMany()
  await prisma.venue.deleteMany()
  await prisma.tenant.deleteMany()

  // Super Admin
  const superAdminHash = await bcrypt.hash("VenuAdmin2026!", 10)
  await prisma.staff.create({
    data: {
      name: "Venu Admin",
      email: "admin@venu.app",
      passwordHash: superAdminHash,
      role: "admin",
      isSuperAdmin: true,
    },
  })
  console.log("super admin: admin@venu.app")

  // Tenant 1: Quarter House
  const qh = await prisma.tenant.create({
    data: {
      name: "Quarter House",
      slug: "quarter-house",
      phone: "+44 1234 567890",
      email: "hello@quarterhouse.com",
      address: "Hilton TECA",
      city: "Aberdeen",
      postcode: "AB21 0BH",
      description: "Modern Scottish dining at Hilton TECA Aberdeen",
      isHotel: true,
      primaryColor: "#f59e0b",
      secondaryColor: "#18181b",
      serviceCharge: 10,
    },
  })

  const qhVenue = await prisma.venue.create({
    data: { name: "Quarter House", hotelId: "HILTON-TECA-ABD", type: "restaurant", tenantId: qh.id },
  })

  const hash = await bcrypt.hash("password123", 10)
  const qhStaff = []
  for (const s of [
    { name: "Sarah Mitchell", email: "host@hilton.com", role: "host" },
    { name: "James Crawford", email: "manager@hilton.com", role: "manager" },
    { name: "Victoria Palmer", email: "admin@hilton.com", role: "admin" },
  ]) {
    const created = await prisma.staff.create({ data: { ...s, passwordHash: hash, venueId: qhVenue.id, tenantId: qh.id } })
    qhStaff.push(created)
  }

  const tableConfigs = [
    { number: 1, capacity: 2, x: 5, y: 10 }, { number: 2, capacity: 2, x: 20, y: 10 },
    { number: 3, capacity: 4, x: 35, y: 10 }, { number: 4, capacity: 4, x: 50, y: 10 },
    { number: 5, capacity: 2, x: 65, y: 10 }, { number: 6, capacity: 2, x: 80, y: 10 },
    { number: 7, capacity: 4, x: 5, y: 30 }, { number: 8, capacity: 6, x: 20, y: 30 },
    { number: 9, capacity: 4, x: 40, y: 30 }, { number: 10, capacity: 4, x: 60, y: 30 },
    { number: 11, capacity: 6, x: 80, y: 30 }, { number: 12, capacity: 2, x: 5, y: 50 },
    { number: 13, capacity: 2, x: 20, y: 50 }, { number: 14, capacity: 4, x: 35, y: 50 },
    { number: 15, capacity: 4, x: 50, y: 50 }, { number: 16, capacity: 8, x: 65, y: 50 },
    { number: 17, capacity: 2, x: 5, y: 70 }, { number: 18, capacity: 2, x: 20, y: 70 },
    { number: 19, capacity: 4, x: 35, y: 70 }, { number: 20, capacity: 6, x: 50, y: 70 },
    { number: 21, capacity: 4, x: 65, y: 70 }, { number: 22, capacity: 2, x: 80, y: 70 },
    { number: 23, capacity: 8, x: 10, y: 88 }, { number: 24, capacity: 6, x: 40, y: 88 },
    { number: 25, capacity: 4, x: 70, y: 88 },
  ]
  const tables = []
  for (const t of tableConfigs) {
    const created = await prisma.table.create({
      data: { venueId: qhVenue.id, number: t.number, capacity: t.capacity, xPosition: t.x, yPosition: t.y, status: "available" },
    })
    tables.push(created)
  }

  const now = new Date()
  const dayMs = 86400000
  const guestsData = [
    { roomNumber: "101", firstName: "James", lastName: "Thompson", pkg: "dbb", vip: null, limit: 45, days: [-3, 4], notes: null, charging: true },
    { roomNumber: "102", firstName: "Emily", lastName: "Richardson", pkg: "bb", vip: null, limit: null, days: [-1, 5], notes: null, charging: true },
    { roomNumber: "105", firstName: "Oliver", lastName: "Bennett", pkg: "room_only", vip: null, limit: null, days: [-2, 3], notes: "Late checkout approved", charging: false },
    { roomNumber: "108", firstName: "Catherine", lastName: "MacLeod", pkg: "dbb", vip: null, limit: 40, days: [-1, 4], notes: null, charging: true },
    { roomNumber: "110", firstName: "Robert", lastName: "Fraser", pkg: "dbb", vip: null, limit: 50, days: [-2, 5], notes: "Allergic to shellfish", charging: true },
    { roomNumber: "201", firstName: "Maria", lastName: "Garcia", pkg: "dbb", vip: null, limit: 45, days: [-1, 6], notes: null, charging: true },
    { roomNumber: "205", firstName: "Sophia", lastName: "Martinez", pkg: "full_board", vip: null, limit: null, days: [-4, 2], notes: null, charging: true },
    { roomNumber: "208", firstName: "Daniel", lastName: "Brown", pkg: "bb", vip: null, limit: null, days: [-2, 5], notes: null, charging: true },
    { roomNumber: "210", firstName: "Charlotte", lastName: "Wilson", pkg: "room_only", vip: null, limit: null, days: [-1, 3], notes: null, charging: false },
    { roomNumber: "215", firstName: "Liam", lastName: "Taylor", pkg: "dbb", vip: null, limit: 40, days: [-3, 4], notes: "Birthday celebration - 17 Feb", charging: true },
    { roomNumber: "218", firstName: "Emma", lastName: "Williams", pkg: "bb", vip: null, limit: null, days: [-2, 6], notes: null, charging: true },
    { roomNumber: "220", firstName: "Noah", lastName: "Anderson", pkg: "full_board", vip: "Gold", limit: null, days: [-5, 3], notes: "Hilton Honors Gold member", charging: true },
    { roomNumber: "302", firstName: "Li", lastName: "Chen", pkg: "full_board", vip: "Gold", limit: null, days: [-4, 5], notes: null, charging: true },
    { roomNumber: "305", firstName: "Aisha", lastName: "Patel", pkg: "dbb", vip: null, limit: 45, days: [-2, 7], notes: "Vegetarian", charging: true },
    { roomNumber: "310", firstName: "William", lastName: "Davis", pkg: "bb", vip: null, limit: null, days: [-1, 4], notes: null, charging: true },
    { roomNumber: "315", firstName: "Isabella", lastName: "Moore", pkg: "room_only", vip: null, limit: null, days: [-3, 2], notes: null, charging: false },
    { roomNumber: "320", firstName: "Lucas", lastName: "White", pkg: "dbb", vip: null, limit: 50, days: [-2, 5], notes: null, charging: true },
    { roomNumber: "325", firstName: "Fiona", lastName: "MacDonald", pkg: "dbb", vip: null, limit: 40, days: [-1, 3], notes: "Allergic to nuts", charging: true },
    { roomNumber: "330", firstName: "Kenji", lastName: "Tanaka", pkg: "full_board", vip: "Gold", limit: null, days: [-3, 6], notes: null, charging: true },
    { roomNumber: "401", firstName: "Amelia", lastName: "Harris", pkg: "dbb", vip: null, limit: 45, days: [-1, 8], notes: null, charging: true },
    { roomNumber: "405", firstName: "Ethan", lastName: "Clark", pkg: "bb", vip: null, limit: null, days: [-4, 3], notes: null, charging: true },
    { roomNumber: "410", firstName: "Mia", lastName: "Robinson", pkg: "full_board", vip: null, limit: null, days: [-2, 5], notes: null, charging: true },
    { roomNumber: "412", firstName: "Robert", lastName: "Thompson", pkg: "dbb", vip: null, limit: 50, days: [-1, 6], notes: null, charging: true },
    { roomNumber: "415", firstName: "Sarah", lastName: "Steinberg", pkg: "dbb", vip: "Diamond", limit: 50, days: [-5, 7], notes: "Hilton Honors Diamond - priority seating", charging: true },
    { roomNumber: "420", firstName: "Alexander", lastName: "King", pkg: "bb", vip: null, limit: null, days: [-2, 4], notes: null, charging: true },
    { roomNumber: "422", firstName: "Sophie", lastName: "Dubois", pkg: "dbb", vip: null, limit: 35, days: [-3, 2], notes: null, charging: true },
    { roomNumber: "501", firstName: "Ahmed", lastName: "Al-Rashid", pkg: "full_board", vip: "VVIP", limit: null, days: [-3, 8], notes: "Priority seating. Manager notification required.", charging: true },
    { roomNumber: "505", firstName: "Victoria", lastName: "Adams", pkg: "dbb", vip: "Diamond", limit: 50, days: [-2, 6], notes: "Wedding anniversary dinner on 18 Feb", charging: true },
    { roomNumber: "510", firstName: "Benjamin", lastName: "Wright", pkg: "full_board", vip: null, limit: null, days: [-1, 5], notes: null, charging: true },
    { roomNumber: "515", firstName: "Grace", lastName: "Turner", pkg: "room_only", vip: null, limit: null, days: [-4, 3], notes: null, charging: false },
    { roomNumber: "520", firstName: "Hiroshi", lastName: "Yamamoto", pkg: "full_board", vip: "Gold", limit: null, days: [-2, 7], notes: null, charging: true },
    { roomNumber: "601", firstName: "Helen", lastName: "Foster", pkg: "dbb", vip: "Diamond", limit: 50, days: [-3, 5], notes: "Requires window table", charging: true },
    { roomNumber: "605", firstName: "Sebastian", lastName: "Mueller", pkg: "bb", vip: null, limit: null, days: [-1, 4], notes: null, charging: true },
    { roomNumber: "610", firstName: "Olivia", lastName: "Campbell", pkg: "dbb", vip: null, limit: 40, days: [-2, 6], notes: null, charging: true },
    { roomNumber: "PH1", firstName: "Rashid", lastName: "Al-Maktoum", pkg: "full_board", vip: "VVIP", limit: null, days: [-2, 10], notes: "VIP suite guest. Full privacy required.", charging: true },
    { roomNumber: "PH2", firstName: "Margaret", lastName: "Windsor", pkg: "full_board", vip: "VVIP", limit: null, days: [-1, 7], notes: "Gluten free diet. Alert kitchen.", charging: true },
  ]

  const guests = []
  for (const g of guestsData) {
    const created = await prisma.guest.create({
      data: {
        roomNumber: g.roomNumber, firstName: g.firstName, lastName: g.lastName,
        checkIn: new Date(now.getTime() + g.days[0] * dayMs),
        checkOut: new Date(now.getTime() + g.days[1] * dayMs),
        packageType: g.pkg, chargingAllowed: g.charging,
        chargeLimitPerNight: g.limit, vipStatus: g.vip, notes: g.notes,
      },
    })
    guests.push(created)
  }

  const hostStaff = qhStaff[0]
  for (const sc of [
    { tableIdx: 2, guestIdx: 0, party: 2 },
    { tableIdx: 7, guestIdx: 26, party: 4 },
    { tableIdx: 10, guestIdx: 18, party: 3 },
    { tableIdx: 14, guestIdx: 23, party: 2 },
    { tableIdx: 4, guestIdx: 11, party: 2 },
  ]) {
    await prisma.seatingSession.create({
      data: {
        tableId: tables[sc.tableIdx].id, guestId: guests[sc.guestIdx].id,
        staffId: hostStaff.id, partySize: sc.party, status: "seated",
        chargeToRoom: true, seatedAt: new Date(now.getTime() - Math.floor(Math.random() * 3600000)),
      },
    })
    await prisma.table.update({ where: { id: tables[sc.tableIdx].id }, data: { status: "seated" } })
  }
  await prisma.table.update({ where: { id: tables[8].id }, data: { status: "in_service" } })

  const todayStr = now.toISOString().slice(0, 10)
  const bookingsData = [
    { name: "John Smith", email: "john@example.com", phone: "+44 7700 900000", party: 2, time: "18:00", occasion: "Date Night" },
    { name: "Emma Wilson", email: "emma@example.com", phone: "+44 7700 900001", party: 4, time: "18:30", occasion: "Birthday" },
    { name: "David Brown", email: null, phone: "+44 7700 900002", party: 6, time: "19:00", dietary: "2 vegetarian", occasion: null },
    { name: "Sarah Johnson", email: "sarah@example.com", phone: null, party: 2, time: "19:30", occasion: "Anniversary" },
    { name: "Michael Davies", email: null, phone: null, party: 3, time: "20:00", occasion: null },
    { name: "Rachel Green", email: "rachel@example.com", phone: "+44 7700 900003", party: 8, time: "20:00", dietary: "Nut allergy", occasion: "Celebration" },
    { name: "Tom Hardy", email: null, phone: "+44 7700 900004", party: 2, time: "20:30", occasion: null },
  ]
  for (const b of bookingsData) {
    await prisma.booking.create({
      data: {
        tenantId: qh.id, venueId: qhVenue.id,
        customerName: b.name, customerEmail: b.email, customerPhone: b.phone,
        partySize: b.party, date: new Date(todayStr), timeSlot: b.time,
        dietaryNotes: (b as any).dietary || null, specialOccasion: b.occasion || null,
        source: "online", status: "confirmed",
      },
    })
  }

  const qhMenu = [
    { name: "Haldiki Olives", category: "nibbles", price: 5, routeTo: "kitchen" },
    { name: "Honey Chorizo", category: "nibbles", price: 7, routeTo: "kitchen" },
    { name: "Foccacia", category: "nibbles", price: 5, routeTo: "kitchen" },
    { name: "French Onion Soup", category: "nibbles", price: 7, routeTo: "kitchen" },
    { name: "Cullen Skink", category: "nibbles", price: 8, routeTo: "kitchen" },
    { name: "Haggis Bon Bons", category: "nibbles", price: 7, routeTo: "kitchen" },
    { name: "Ham Hock Terrine", category: "nibbles", price: 8, routeTo: "kitchen" },
    { name: "Hummus (vg)", category: "nibbles", price: 6, routeTo: "kitchen" },
    { name: "Pakora Yoghurt Spinach", category: "sandwiches", price: 10, routeTo: "kitchen" },
    { name: "Hummus Chickpea Sweet Pepper", category: "sandwiches", price: 10, routeTo: "kitchen" },
    { name: "Fried Chicken", category: "sandwiches", price: 12, routeTo: "kitchen" },
    { name: "Prosciutto Mozarella", category: "sandwiches", price: 12, routeTo: "kitchen" },
    { name: "Caesar Salad", category: "salads", price: 11, routeTo: "kitchen" },
    { name: "Heirloom Salad", category: "salads", price: 10, routeTo: "kitchen" },
    { name: "Chicken", category: "mains", price: 18, routeTo: "kitchen" },
    { name: "Monkfish", category: "mains", price: 24, routeTo: "kitchen" },
    { name: "The QH Burger", category: "mains", price: 16, routeTo: "kitchen" },
    { name: "Fierce Catch", category: "mains", price: 20, routeTo: "kitchen" },
    { name: "Gnocchi (v)", category: "mains", price: 15, routeTo: "kitchen" },
    { name: "Sirloin 8oz", category: "mains", price: 28, routeTo: "kitchen" },
    { name: "Rump Steak", category: "mains", price: 22, routeTo: "kitchen" },
    { name: "Pork Tomahawk", category: "mains", price: 20, routeTo: "kitchen" },
    { name: "Ramen (vg)", category: "mains", price: 14, routeTo: "kitchen" },
    { name: "Scottish Cheese Board", category: "mains", price: 12, routeTo: "kitchen" },
    { name: "Tiramisu", category: "desserts", price: 8, routeTo: "kitchen" },
    { name: "Cheesecake", category: "desserts", price: 8, routeTo: "kitchen" },
    { name: "Crème Catalana", category: "desserts", price: 8, routeTo: "kitchen" },
    { name: "Sticky Toffee Pudding", category: "desserts", price: 9, routeTo: "kitchen" },
    { name: "Fries", category: "sides", price: 4, routeTo: "kitchen" },
    { name: "Mash", category: "sides", price: 4, routeTo: "kitchen" },
    { name: "Veggies", category: "sides", price: 4, routeTo: "kitchen" },
    { name: "O Rings", category: "sides", price: 5, routeTo: "kitchen" },
    { name: "House Salad", category: "sides", price: 4, routeTo: "kitchen" },
    { name: "Parmesan Truffle Fries", category: "sides", price: 6, routeTo: "kitchen" },
    { name: "Crisps", category: "bar_snacks", price: 2, routeTo: "kitchen" },
    { name: "Nuts", category: "bar_snacks", price: 2, routeTo: "kitchen" },
    { name: "Chocolate Bar", category: "bar_snacks", price: 3, routeTo: "kitchen" },
    { name: "Coca Cola", category: "soft_drinks", price: 3, routeTo: "bar" },
    { name: "Diet Coke", category: "soft_drinks", price: 3, routeTo: "bar" },
    { name: "Sprite", category: "soft_drinks", price: 3, routeTo: "bar" },
    { name: "Appletiser", category: "soft_drinks", price: 4, routeTo: "bar" },
    { name: "Orange Juice", category: "soft_drinks", price: 3.5, routeTo: "bar" },
    { name: "Tonic Water", category: "soft_drinks", price: 3, routeTo: "bar" },
    { name: "Sparkling Water", category: "soft_drinks", price: 3, routeTo: "bar" },
    { name: "Espresso", category: "hot_beverages", price: 3, routeTo: "bar" },
    { name: "Americano", category: "hot_beverages", price: 3.5, routeTo: "bar" },
    { name: "Cappuccino", category: "hot_beverages", price: 4, routeTo: "bar" },
    { name: "Latte", category: "hot_beverages", price: 4, routeTo: "bar" },
    { name: "Flat White", category: "hot_beverages", price: 4, routeTo: "bar" },
    { name: "English Breakfast Tea", category: "hot_beverages", price: 3, routeTo: "bar" },
    { name: "Earl Grey", category: "hot_beverages", price: 3, routeTo: "bar" },
    { name: "Hot Chocolate", category: "hot_beverages", price: 4.5, routeTo: "bar" },
    { name: "House White", category: "wine", price: 7, routeTo: "bar" },
    { name: "House Red", category: "wine", price: 7, routeTo: "bar" },
    { name: "Sauvignon Blanc", category: "wine", price: 9, routeTo: "bar" },
    { name: "Pinot Grigio", category: "wine", price: 8, routeTo: "bar" },
    { name: "Merlot", category: "wine", price: 8, routeTo: "bar" },
    { name: "Malbec", category: "wine", price: 9, routeTo: "bar" },
    { name: "Prosecco", category: "wine", price: 8, routeTo: "bar" },
    { name: "Champagne", category: "wine", price: 15, routeTo: "bar" },
    { name: "Peroni", category: "beer", price: 5.5, routeTo: "bar" },
    { name: "Heineken", category: "beer", price: 5.5, routeTo: "bar" },
    { name: "Guinness", category: "beer", price: 6, routeTo: "bar" },
    { name: "IPA", category: "beer", price: 6, routeTo: "bar" },
    { name: "Tennents", category: "beer", price: 5, routeTo: "bar" },
    { name: "Belhaven Best", category: "beer", price: 5, routeTo: "bar" },
    { name: "Espresso Martini", category: "cocktails", price: 12, routeTo: "bar" },
    { name: "Mojito", category: "cocktails", price: 11, routeTo: "bar" },
    { name: "Old Fashioned", category: "cocktails", price: 12, routeTo: "bar" },
    { name: "Negroni", category: "cocktails", price: 11, routeTo: "bar" },
    { name: "Aperol Spritz", category: "cocktails", price: 10, routeTo: "bar" },
    { name: "Margarita", category: "cocktails", price: 11, routeTo: "bar" },
    { name: "Gordon's Gin", category: "spirits", price: 5, routeTo: "bar" },
    { name: "Hendrick's Gin", category: "spirits", price: 7, routeTo: "bar" },
    { name: "Jack Daniel's", category: "spirits", price: 6, routeTo: "bar" },
    { name: "Glenfiddich 12", category: "spirits", price: 8, routeTo: "bar" },
    { name: "Macallan 12", category: "spirits", price: 10, routeTo: "bar" },
    { name: "Smirnoff Vodka", category: "spirits", price: 5, routeTo: "bar" },
    { name: "Grey Goose", category: "spirits", price: 7, routeTo: "bar" },
    { name: "Bacardi", category: "spirits", price: 5, routeTo: "bar" },
    { name: "Captain Morgan", category: "spirits", price: 5, routeTo: "bar" },
  ]
  for (const item of qhMenu) {
    await prisma.menuItem.create({ data: { ...item, venueId: qhVenue.id } })
  }

  console.log(`quarter house: ${qhStaff.length} staff, ${tables.length} tables, ${qhMenu.length} menu items, ${bookingsData.length} bookings`)

  // Tenant 2: The Italian Kitchen
  const ik = await prisma.tenant.create({
    data: {
      name: "The Italian Kitchen",
      slug: "the-italian-kitchen",
      phone: "+44 20 7946 0958",
      email: "hello@italiankitchen.co.uk",
      address: "42 Covent Garden",
      city: "London",
      postcode: "WC2E 8RF",
      description: "Authentic Italian cuisine in the heart of London",
      isHotel: false,
      primaryColor: "#dc2626",
      secondaryColor: "#fef3c7",
      serviceCharge: 12.5,
      currency: "GBP",
    },
  })

  const ikVenue = await prisma.venue.create({
    data: { name: "The Italian Kitchen", hotelId: "ITALIAN-KITCHEN", type: "restaurant", tenantId: ik.id },
  })

  const ikHash = await bcrypt.hash("italiankitchen2026!", 10)
  for (const s of [
    { name: "Marco Rossi", email: "host@italiankitchen.co.uk", role: "host" },
    { name: "Lucia Bianchi", email: "manager@italiankitchen.co.uk", role: "manager" },
    { name: "Italian Kitchen Admin", email: "admin@italiankitchen.co.uk", role: "admin" },
  ]) {
    await prisma.staff.create({ data: { ...s, passwordHash: ikHash, venueId: ikVenue.id, tenantId: ik.id } })
  }

  const ikTables = [
    { number: 1, capacity: 2, x: 10, y: 15 }, { number: 2, capacity: 2, x: 30, y: 15 },
    { number: 3, capacity: 4, x: 50, y: 15 }, { number: 4, capacity: 4, x: 70, y: 15 },
    { number: 5, capacity: 6, x: 10, y: 45 }, { number: 6, capacity: 2, x: 30, y: 45 },
    { number: 7, capacity: 4, x: 50, y: 45 }, { number: 8, capacity: 8, x: 70, y: 45 },
    { number: 9, capacity: 4, x: 20, y: 75 }, { number: 10, capacity: 6, x: 50, y: 75 },
    { number: 11, capacity: 2, x: 80, y: 75 }, { number: 12, capacity: 10, x: 40, y: 90 },
  ]
  for (const t of ikTables) {
    await prisma.table.create({
      data: { venueId: ikVenue.id, number: t.number, capacity: t.capacity, xPosition: t.x, yPosition: t.y },
    })
  }

  const ikMenu = [
    { name: "Bruschetta al Pomodoro", category: "antipasti", price: 8, routeTo: "kitchen" },
    { name: "Burrata e Prosciutto", category: "antipasti", price: 14, routeTo: "kitchen" },
    { name: "Calamari Fritti", category: "antipasti", price: 11, routeTo: "kitchen" },
    { name: "Carpaccio di Manzo", category: "antipasti", price: 13, routeTo: "kitchen" },
    { name: "Arancini", category: "antipasti", price: 9, routeTo: "kitchen" },
    { name: "Margherita", category: "pizza", price: 12, routeTo: "kitchen" },
    { name: "Diavola", category: "pizza", price: 14, routeTo: "kitchen" },
    { name: "Quattro Formaggi", category: "pizza", price: 14, routeTo: "kitchen" },
    { name: "Prosciutto e Rucola", category: "pizza", price: 15, routeTo: "kitchen" },
    { name: "Truffle & Mushroom", category: "pizza", price: 16, routeTo: "kitchen" },
    { name: "Spaghetti Carbonara", category: "pasta", price: 14, routeTo: "kitchen" },
    { name: "Penne Arrabbiata", category: "pasta", price: 12, routeTo: "kitchen" },
    { name: "Linguine alle Vongole", category: "pasta", price: 16, routeTo: "kitchen" },
    { name: "Tagliatelle al Ragù", category: "pasta", price: 15, routeTo: "kitchen" },
    { name: "Risotto ai Funghi", category: "pasta", price: 15, routeTo: "kitchen" },
    { name: "Gnocchi al Pesto", category: "pasta", price: 13, routeTo: "kitchen" },
    { name: "Branzino al Forno", category: "secondi", price: 22, routeTo: "kitchen" },
    { name: "Osso Buco", category: "secondi", price: 24, routeTo: "kitchen" },
    { name: "Pollo alla Milanese", category: "secondi", price: 18, routeTo: "kitchen" },
    { name: "Bistecca alla Fiorentina", category: "secondi", price: 32, routeTo: "kitchen" },
    { name: "Tiramisù", category: "dolci", price: 9, routeTo: "kitchen" },
    { name: "Panna Cotta", category: "dolci", price: 8, routeTo: "kitchen" },
    { name: "Affogato", category: "dolci", price: 7, routeTo: "kitchen" },
    { name: "Cannoli Siciliani", category: "dolci", price: 9, routeTo: "kitchen" },
    { name: "Espresso", category: "bevande", price: 3, routeTo: "bar" },
    { name: "Cappuccino", category: "bevande", price: 4, routeTo: "bar" },
    { name: "Aperol Spritz", category: "bevande", price: 10, routeTo: "bar" },
    { name: "Negroni", category: "bevande", price: 11, routeTo: "bar" },
    { name: "Chianti Classico", category: "vini", price: 9, routeTo: "bar" },
    { name: "Barolo", category: "vini", price: 14, routeTo: "bar" },
    { name: "Pinot Grigio", category: "vini", price: 8, routeTo: "bar" },
    { name: "Prosecco", category: "vini", price: 8, routeTo: "bar" },
    { name: "Peroni Nastro Azzurro", category: "birra", price: 5.5, routeTo: "bar" },
    { name: "Moretti", category: "birra", price: 5.5, routeTo: "bar" },
  ]
  for (const item of ikMenu) {
    await prisma.menuItem.create({ data: { ...item, venueId: ikVenue.id } })
  }

  for (const b of [
    { name: "Antonio Ricci", email: "antonio@example.com", party: 4, time: "19:00" },
    { name: "Sophie Laurent", email: "sophie@example.com", party: 2, time: "19:30" },
    { name: "James Cooper", email: null, party: 6, time: "20:00" },
    { name: "Elena Volkov", email: "elena@example.com", party: 2, time: "20:30" },
  ]) {
    await prisma.booking.create({
      data: {
        tenantId: ik.id, venueId: ikVenue.id,
        customerName: b.name, customerEmail: b.email,
        partySize: b.party, date: new Date(todayStr), timeSlot: b.time,
        source: "online", status: "confirmed",
      },
    })
  }

  console.log(`the italian kitchen: 3 staff, ${ikTables.length} tables, ${ikMenu.length} menu items, 4 bookings`)

  console.log("\nseed complete")
  console.log("\nlogin credentials:")
  console.log("   Super Admin: admin@venu.app / VenuAdmin2026!")
  console.log("   QH Host:     host@hilton.com / password123")
  console.log("   QH Manager:  manager@hilton.com / password123")
  console.log("   QH Admin:    admin@hilton.com / password123")
  console.log("   IK Host:     host@italiankitchen.co.uk / italiankitchen2026!")
  console.log("   IK Manager:  manager@italiankitchen.co.uk / italiankitchen2026!")
  console.log("   IK Admin:    admin@italiankitchen.co.uk / italiankitchen2026!")
  console.log("\nurls:")
  console.log("   Admin Panel:     /admin")
  console.log("   QH Login:        /quarter-house/login")
  console.log("   QH Booking:      /book/quarter-house")
  console.log("   IK Login:        /the-italian-kitchen/login")
  console.log("   IK Booking:      /book/the-italian-kitchen")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
