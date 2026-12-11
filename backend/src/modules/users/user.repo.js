import prisma from "../../db/prisma.js";

class UserRepo {
  async findByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        emailAccounts: {
          select: {
            id: true,
            provider: true,
            emailAddress: true,
            status: true,
          },
        },
      },
    });
  }

  async createUser({ name, email, passwordHash, role = "user" }) {
    return prisma.user.create({
      data: { name, email, passwordHash, role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }
}

export default new UserRepo();
