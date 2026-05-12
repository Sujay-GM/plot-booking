import { PrismaClient, PlotType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CITIES = [
  { city: "Hyderabad", localities: ["Gachibowli", "Kondapur", "Madhapur", "Banjara Hills", "Jubilee Hills", "Hitech City", "Miyapur", "Kukatpally"] },
  { city: "Bangalore", localities: ["Whitefield", "Sarjapur", "Marathahalli", "Electronic City", "Koramangala", "Indiranagar", "Hebbal", "JP Nagar"] },
  { city: "Chennai", localities: ["OMR", "Perungudi", "Sholinganallur", "Velachery", "Porur", "Tambaram", "Ambattur", "Anna Nagar"] },
  { city: "Pune", localities: ["Hinjewadi", "Wakad", "Baner", "Kharadi", "Viman Nagar", "Hadapsar", "Pimpri", "Nibm"] },
  { city: "Mumbai", localities: ["Thane", "Navi Mumbai", "Panvel", "Kharghar", "Ulwe", "Dombivli", "Kalyan", "Virar"] },
];

const PLOT_TYPES: PlotType[] = ["RESIDENTIAL","COMMERCIAL","OFFICE","INDUSTRIAL","AGRICULTURAL","MIXED_USE"];

const STATUSES = ["AVAILABLE","AVAILABLE","AVAILABLE","RESERVED","UNDER_NEGOTIATION","SOLD"];

const AMENITIES_POOL = [
  ["Park", "School", "Metro", "Mall"],
  ["Hospital", "Bus Stop", "Playground", "Market"],
  ["IT Hub", "Airport Road", "Highway Access", "Bank"],
  ["Lake View", "Temple", "College", "Gym"],
  ["Club House", "Swimming Pool", "24x7 Security", "Power Backup"],
  ["Rain Water Harvesting", "Solar Power", "EV Charging", "Jogging Track"],
];

const FACINGS = ["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"];

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }

function plotTitle(type: PlotType, locality: string, city: string): string {
  const prefixes: Record<PlotType, string[]> = {
    RESIDENTIAL: ["Premium Residential Plot", "Luxury Villa Site", "Gated Community Plot", "Independent House Site"],
    COMMERCIAL:  ["Prime Commercial Space", "High-Street Commercial Plot", "Retail Corner Plot", "Commercial Hub Plot"],
    OFFICE:      ["Grade-A Office Plot", "IT Park Site", "Business District Plot", "Corporate Campus Site"],
    INDUSTRIAL:  ["Industrial Shed Plot", "Warehouse Site", "Manufacturing Unit Land", "Logistics Park Plot"],
    AGRICULTURAL:["Fertile Farm Land", "Organic Farm Plot", "Agricultural Land", "Mango Orchard Land"],
    MIXED_USE:   ["Mixed-Use Development Site", "Commercial-Residential Plot", "Township Project Land", "Integrated Township Site"],
  };
  return `${pick(prefixes[type])} in ${locality}, ${city}`;
}

function priceByType(type: PlotType, sizeSqFt: number): number {
  const rateMap: Record<PlotType, [number, number]> = {
    RESIDENTIAL:  [3000, 12000],
    COMMERCIAL:   [8000, 25000],
    OFFICE:       [6000, 20000],
    INDUSTRIAL:   [2000, 7000],
    AGRICULTURAL: [500,  2000],
    MIXED_USE:    [5000, 18000],
  };
  const [min, max] = rateMap[type];
  return sizeSqFt * rand(min, max);
}

async function main() {
  console.log("🌱 Seeding database...");

  // ── Users ──────────────────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash("admin123", 10);
  const userPass  = await bcrypt.hash("user123",  10);

  const admin = await prisma.user.upsert({
    where:  { email: "admin@plots.com" },
    update: {},
    create: { email: "admin@plots.com", password: adminPass, role: "ADMIN" },
  });

  const users = await Promise.all([
    prisma.user.upsert({ where: { email: "rahul@business.com" }, update: {}, create: { email: "rahul@business.com", password: userPass, role: "BUSINESS" } }),
    prisma.user.upsert({ where: { email: "priya@ventures.com" }, update: {}, create: { email: "priya@ventures.com", password: userPass, role: "BUSINESS" } }),
    prisma.user.upsert({ where: { email: "suresh@realty.com" }, update: {}, create: { email: "suresh@realty.com", password: userPass, role: "BUSINESS" } }),
    prisma.user.upsert({ where: { email: "meena@properties.com" }, update: {}, create: { email: "meena@properties.com", password: userPass, role: "BUSINESS" } }),
    prisma.user.upsert({ where: { email: "kiran@infra.com" }, update: {}, create: { email: "kiran@infra.com", password: userPass, role: "BUSINESS" } }),
  ]);

  console.log(`✅ Users: 1 admin + ${users.length} business users`);

  // ── Plots (35 plots) ───────────────────────────────────────────────────────
  const plotData = Array.from({ length: 35 }, (_, i) => {
    const cityObj  = pick(CITIES);
    const locality = pick(cityObj.localities);
    const type     = PLOT_TYPES[i % PLOT_TYPES.length]; // ensure all types represented
    const sizeSqFt = rand(800, 15000);
    const price    = priceByType(type, sizeSqFt);
    const status   = pick(STATUSES);
    const amenities = pick(AMENITIES_POOL);
    const facing   = pick(FACINGS);

    return {
      title: plotTitle(type, locality, cityObj.city),
      city: cityObj.city,
      locality,
      sizeSqFt,
      price,
      status,
      plotType: type,
      facing,
      address: `Plot No. ${rand(1, 500)}, ${locality}, ${cityObj.city}`,
      amenities,
    };
  });

  // Delete existing plots to avoid duplicates on re-seed
  await prisma.enquiry.deleteMany({});
  await prisma.shortlist.deleteMany({});
  await prisma.plot.deleteMany({});

  const plots = await prisma.plot.createManyAndReturn({ data: plotData });
  console.log(`✅ Plots: ${plots.length} created (6 types)`);

  // ── Enquiries (25) ─────────────────────────────────────────────────────────
  const ENQUIRY_MSGS = [
    "I am interested in this plot. Please share more details about the title documents.",
    "What is the current FSI for this plot? Is it RERA approved?",
    "Can we schedule a site visit this weekend? I would like to inspect the plot.",
    "Is the price negotiable? Looking to purchase for immediate construction.",
    "Please share the layout plan and all necessary approvals for this plot.",
    "What are the payment terms? Do you offer installment options?",
    "Is this plot suitable for commercial construction? What are the zoning rules?",
    "We are looking for a plot for our new office. Does this have all clearances?",
    "Interested in bulk purchase. Do you have adjacent plots available too?",
    "What is the water and electricity connection status for this plot?",
  ];

  const ENQ_STATUSES = ["NEW","NEW","IN_PROGRESS","CONTACTED","CLOSED"];

  const enquiryData = Array.from({ length: 25 }, (_, i) => ({
    userId: pick(users).id,
    plotId: plots[rand(0, plots.length - 1)].id,
    message: pick(ENQUIRY_MSGS),
    status: pick(ENQ_STATUSES),
    remarks: i % 3 === 0 ? "Follow-up scheduled for next week" : "",
  }));

  await prisma.enquiry.createMany({ data: enquiryData });
  console.log(`✅ Enquiries: ${enquiryData.length} created`);

  // ── Shortlists (15) ────────────────────────────────────────────────────────
  const shortlistPairs = new Set<string>();
  const shortlistData: { userId: string; plotId: string }[] = [];

  while (shortlistData.length < 15) {
    const user   = pick(users);
    const plot   = pick(plots);
    const key    = `${user.id}:${plot.id}`;
    if (!shortlistPairs.has(key)) {
      shortlistPairs.add(key);
      shortlistData.push({ userId: user.id, plotId: plot.id });
    }
  }

  await prisma.shortlist.createMany({ data: shortlistData });
  console.log(`✅ Shortlists: ${shortlistData.length} created`);

  console.log("\n🎉 Seed complete!");
  console.log("─────────────────────────────");
  console.log("  Admin  → admin@plots.com  / admin123");
  console.log("  Users  → *@*.com          / user123");
  console.log("─────────────────────────────");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
