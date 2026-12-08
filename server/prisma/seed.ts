/**
 * Seed script: creates demo users, a catalogue of teams and a set of shirts.
 * Run with `npm run db:seed` (it is safe to run several times).
 */
import { PrismaClient, ShirtSize, ShirtStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "password123";
const DAY_MS = 24 * 60 * 60 * 1000;

const TEAMS = [
  { name: "Real Madrid", country: "Spain", primaryColor: "#FFFFFF", secondaryColor: "#FEBE10" },
  { name: "FC Barcelona", country: "Spain", primaryColor: "#A50044", secondaryColor: "#004D98" },
  {
    name: "Atlético de Madrid",
    country: "Spain",
    primaryColor: "#CB3524",
    secondaryColor: "#FFFFFF",
  },
  { name: "Athletic Club", country: "Spain", primaryColor: "#EE2523", secondaryColor: "#FFFFFF" },
  { name: "Real Betis", country: "Spain", primaryColor: "#00954C", secondaryColor: "#FFFFFF" },
  { name: "Sevilla FC", country: "Spain", primaryColor: "#FFFFFF", secondaryColor: "#D81E05" },
  { name: "Valencia CF", country: "Spain", primaryColor: "#FFFFFF", secondaryColor: "#111111" },
  {
    name: "Manchester United",
    country: "England",
    primaryColor: "#DA291C",
    secondaryColor: "#111111",
  },
  { name: "Liverpool", country: "England", primaryColor: "#C8102E", secondaryColor: "#F6EB61" },
  { name: "Arsenal", country: "England", primaryColor: "#EF0107", secondaryColor: "#FFFFFF" },
  { name: "Chelsea", country: "England", primaryColor: "#034694", secondaryColor: "#FFFFFF" },
  {
    name: "Manchester City",
    country: "England",
    primaryColor: "#6CABDD",
    secondaryColor: "#1C2C5B",
  },
  { name: "Juventus", country: "Italy", primaryColor: "#111111", secondaryColor: "#FFFFFF" },
  { name: "AC Milan", country: "Italy", primaryColor: "#FB090B", secondaryColor: "#111111" },
  { name: "Inter", country: "Italy", primaryColor: "#0068A8", secondaryColor: "#111111" },
  { name: "Bayern Munich", country: "Germany", primaryColor: "#DC052D", secondaryColor: "#FFFFFF" },
  {
    name: "Borussia Dortmund",
    country: "Germany",
    primaryColor: "#FDE100",
    secondaryColor: "#111111",
  },
  {
    name: "Paris Saint-Germain",
    country: "France",
    primaryColor: "#004170",
    secondaryColor: "#DA291C",
  },
  { name: "Ajax", country: "Netherlands", primaryColor: "#FFFFFF", secondaryColor: "#D2122E" },
  { name: "FK Žalgiris", country: "Lithuania", primaryColor: "#00843D", secondaryColor: "#FFFFFF" },
  { name: "Spain", country: "Spain", primaryColor: "#AA151B", secondaryColor: "#F1BF00" },
  { name: "Argentina", country: "Argentina", primaryColor: "#75AADB", secondaryColor: "#FFFFFF" },
  { name: "Brazil", country: "Brazil", primaryColor: "#FFDF00", secondaryColor: "#009C3B" },
  { name: "Lithuania", country: "Lithuania", primaryColor: "#FDB913", secondaryColor: "#006A44" },
];

type SeedShirt = {
  title: string;
  team: string;
  season: string;
  size: ShirtSize;
  price: number;
  status: ShirtStatus;
  description?: string;
};

const { AVAILABLE, RESERVED, SOLD } = ShirtStatus;
const { XS, S, M, L, XL, XXL } = ShirtSize;

const DEMO_SHIRTS: SeedShirt[] = [
  {
    title: "Home shirt 2024/25",
    team: "Real Madrid",
    season: "2024/25",
    size: M,
    price: 89.99,
    status: AVAILABLE,
    description: "Official home shirt, brand new with tags.",
  },
  {
    title: "Away shirt 2023/24 - Pedri #8",
    team: "FC Barcelona",
    season: "2023/24",
    size: S,
    price: 74.5,
    status: RESERVED,
    description: "Player name and number printed. Worn twice.",
  },
  {
    title: "Retro home 1996/97",
    team: "Atlético de Madrid",
    season: "1996/97",
    size: L,
    price: 120,
    status: AVAILABLE,
    description: "Retro reissue of the double-winning season.",
  },
  {
    title: "Home shirt 2024/25",
    team: "Athletic Club",
    season: "2024/25",
    size: XL,
    price: 79.99,
    status: SOLD,
  },
  {
    title: "Third kit 2022/23",
    team: "Liverpool",
    season: "2022/23",
    size: M,
    price: 55,
    status: AVAILABLE,
  },
  {
    title: "Home 2007/08 - Torres #9",
    team: "Liverpool",
    season: "2007/08",
    size: L,
    price: 95,
    status: SOLD,
    description: "Vintage. Minor wear on the printed number.",
  },
  {
    title: "Home shirt 2024/25",
    team: "Arsenal",
    season: "2024/25",
    size: S,
    price: 84.99,
    status: AVAILABLE,
  },
  {
    title: "Away shirt 2019/20",
    team: "Manchester United",
    season: "2019/20",
    size: L,
    price: 45,
    status: AVAILABLE,
    description: "Good condition, no stains.",
  },
  {
    title: "Home 2024/25 - Haaland #9",
    team: "Manchester City",
    season: "2024/25",
    size: M,
    price: 99.99,
    status: RESERVED,
  },
  {
    title: "Retro home 1994/95",
    team: "AC Milan",
    season: "1994/95",
    size: XL,
    price: 110,
    status: AVAILABLE,
  },
  {
    title: "Home shirt 2023/24",
    team: "Inter",
    season: "2023/24",
    size: M,
    price: 69.9,
    status: SOLD,
  },
  {
    title: "Home shirt 2024/25",
    team: "Juventus",
    season: "2024/25",
    size: L,
    price: 89,
    status: AVAILABLE,
  },
  {
    title: "Home shirt 2013/14",
    team: "Bayern Munich",
    season: "2013/14",
    size: XXL,
    price: 60,
    status: AVAILABLE,
    description: "Treble-season classic.",
  },
  {
    title: "Home shirt 2024/25",
    team: "Borussia Dortmund",
    season: "2024/25",
    size: M,
    price: 79.99,
    status: AVAILABLE,
  },
  {
    title: "Away shirt 2022/23",
    team: "Paris Saint-Germain",
    season: "2022/23",
    size: S,
    price: 65,
    status: RESERVED,
  },
  {
    title: "Retro home 1995",
    team: "Ajax",
    season: "1994/95",
    size: M,
    price: 105,
    status: AVAILABLE,
  },
  {
    title: "Home shirt 2024",
    team: "FK Žalgiris",
    season: "2024",
    size: L,
    price: 45,
    status: AVAILABLE,
    description: "Bought at the LFF Stadium in Vilnius.",
  },
  {
    title: "Home shirt Euro 2024",
    team: "Spain",
    season: "2024",
    size: M,
    price: 89.99,
    status: SOLD,
  },
  {
    title: "Home World Cup 2022 - Messi #10",
    team: "Argentina",
    season: "2022",
    size: L,
    price: 129.99,
    status: RESERVED,
    description: "Three-star version.",
  },
  {
    title: "Retro home World Cup 1970",
    team: "Brazil",
    season: "1970",
    size: XL,
    price: 75,
    status: AVAILABLE,
  },
  {
    title: "Home shirt 2024",
    team: "Lithuania",
    season: "2024",
    size: M,
    price: 59.99,
    status: AVAILABLE,
  },
  {
    title: "Training top 2024/25",
    team: "Real Betis",
    season: "2024/25",
    size: XS,
    price: 35,
    status: AVAILABLE,
  },
  {
    title: "Away shirt 2023/24",
    team: "Sevilla FC",
    season: "2023/24",
    size: M,
    price: 49.99,
    status: SOLD,
  },
  {
    title: "Home shirt 2024/25",
    team: "Valencia CF",
    season: "2024/25",
    size: L,
    price: 79.99,
    status: AVAILABLE,
  },
  {
    title: "Goalkeeper shirt 2021/22",
    team: "Chelsea",
    season: "2021/22",
    size: XL,
    price: 59,
    status: AVAILABLE,
  },
];

// A second user, used to show that users cannot see each other's shirts.
const RIVAL_SHIRTS: SeedShirt[] = [
  {
    title: "Home shirt 2024/25",
    team: "FC Barcelona",
    season: "2024/25",
    size: M,
    price: 84.99,
    status: AVAILABLE,
  },
  {
    title: "Home shirt 2023/24",
    team: "Chelsea",
    season: "2023/24",
    size: L,
    price: 70,
    status: AVAILABLE,
  },
  {
    title: "Away shirt 2024/25",
    team: "Juventus",
    season: "2024/25",
    size: S,
    price: 80,
    status: RESERVED,
  },
];

async function main() {
  console.log("Seeding teams...");
  const teamIds = new Map<string, string>();
  for (const team of TEAMS) {
    const saved = await prisma.team.upsert({
      where: { name: team.name },
      update: {
        country: team.country,
        primaryColor: team.primaryColor,
        secondaryColor: team.secondaryColor,
      },
      create: team,
    });
    teamIds.set(team.name, saved.id);
  }

  console.log("Seeding users...");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const demo = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: { name: "Demo Collector", passwordHash },
    create: { email: "demo@example.com", name: "Demo Collector", passwordHash },
  });
  const rival = await prisma.user.upsert({
    where: { email: "rival@example.com" },
    update: { name: "Rival Seller", passwordHash },
    create: { email: "rival@example.com", name: "Rival Seller", passwordHash },
  });

  console.log("Seeding shirts...");
  // Start from a clean inventory for the demo users so the seed is repeatable.
  await prisma.shirt.deleteMany({ where: { userId: { in: [demo.id, rival.id] } } });

  const now = Date.now();
  const toRows = (shirts: SeedShirt[], userId: string) =>
    shirts.map((shirt, index) => ({
      title: shirt.title,
      description: shirt.description ?? null,
      status: shirt.status,
      size: shirt.size,
      price: shirt.price,
      season: shirt.season,
      teamId: teamIds.get(shirt.team) ?? null,
      userId,
      // Spread creation dates so that sorting by date is visible in the UI.
      createdAt: new Date(now - index * DAY_MS),
    }));

  await prisma.shirt.createMany({ data: toRows(DEMO_SHIRTS, demo.id) });
  await prisma.shirt.createMany({ data: toRows(RIVAL_SHIRTS, rival.id) });

  console.log(
    `Done: ${TEAMS.length} teams, 2 users, ${DEMO_SHIRTS.length + RIVAL_SHIRTS.length} shirts.`,
  );
  console.log(`Sign in with demo@example.com / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
