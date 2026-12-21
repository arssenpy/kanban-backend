import crypto from "crypto";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma";
import { signToken } from "../utils/jwt";

// Every visitor who clicks "Try demo" gets their own throwaway account,
// so nobody sees (or breaks) somebody else's board.
export const DEMO_EMAIL_DOMAIN = "@demo.kanban.example";
const DEMO_TTL_MS = 24 * 60 * 60 * 1000;

const demoBoard = [
  {
    title: "To Do",
    cards: [
      "Drag me to another column",
      "Add a card with the field above",
      "Create a new list at the top",
    ],
  },
  {
    title: "In Progress",
    cards: ["Build the landing page", "Write API tests"],
  },
  {
    title: "Done",
    cards: ["Set up Postgres + Prisma", "JWT auth", "Deploy to Render + Vercel"],
  },
];

const removeExpiredDemoUsers = () =>
  prisma.user.deleteMany({
    where: {
      email: { endsWith: DEMO_EMAIL_DOMAIN },
      createdAt: { lt: new Date(Date.now() - DEMO_TTL_MS) },
    },
  });

export const demoService = {
  create: async () => {
    // Boards, lists and cards go with the user (onDelete: Cascade).
    await removeExpiredDemoUsers();

    const id = crypto.randomUUID();
    // Nobody ever logs in with this password; it only fills the column.
    const password = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);

    const user = await prisma.user.create({
      data: {
        email: `demo-${id}${DEMO_EMAIL_DOMAIN}`,
        password,
        name: "Demo user",
        boards: {
          create: {
            title: "Product launch",
            lists: {
              create: demoBoard.map((list, listIndex) => ({
                title: list.title,
                order: listIndex,
                cards: {
                  create: list.cards.map((title, cardIndex) => ({
                    title,
                    order: cardIndex,
                  })),
                },
              })),
            },
          },
        },
      },
    });

    const token = signToken({ userId: user.id });

    return {
      token,
      user: { id: user.id, email: user.email, name: user.name },
    };
  },
};
