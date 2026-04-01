'use strict';

const express = require('express');
const prisma = require('./prisma');

function createServer() {
  const app = express();
  const asyncHandler = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

  app.use(express.json());

  const serializeExpense = (expense) => ({
    id: expense.id,
    userId: expense.userId,
    spentAt: expense.spentAt.toISOString(),
    title: expense.title,
    amount: expense.amount,
    category: expense.category,
    note: expense.note ?? undefined,
  });

  app.post(
    '/users',
    asyncHandler(async (req, res) => {
      const { name } = req.body;

      if (!name) {
        res.status(400).send('Name is required');

        return;
      }

      const newUser = await prisma.user.create({
        data: {
          name,
        },
        select: {
          id: true,
          name: true,
        },
      });

      res.status(201).json(newUser);
    }),
  );

  app.get(
    '/users',
    asyncHandler(async (_req, res) => {
      const users = await prisma.user.findMany({
        orderBy: {
          id: 'asc',
        },
        select: {
          id: true,
          name: true,
        },
      });

      res.json(users);
    }),
  );

  app.get(
    '/users/:userId',
    asyncHandler(async (req, res) => {
      const userId = Number(req.params.userId);
      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          name: true,
        },
      });

      if (!user) {
        res.status(404).send('User not found');

        return;
      }

      res.json(user);
    }),
  );

  app.patch(
    '/users/:userId',
    asyncHandler(async (req, res) => {
      const userId = Number(req.params.userId);
      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
        },
      });

      if (!user) {
        res.status(404).send('User not found');

        return;
      }

      if (!req.body.name) {
        res.status(400).send('Name is required');

        return;
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          name: req.body.name,
        },
        select: {
          id: true,
          name: true,
        },
      });

      res.json(updatedUser);
    }),
  );

  app.delete(
    '/users/:userId',
    asyncHandler(async (req, res) => {
      const userId = Number(req.params.userId);
      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
        },
      });

      if (!user) {
        res.status(404).send('User not found');

        return;
      }

      await prisma.user.delete({
        where: {
          id: userId,
        },
      });

      res.status(204).send();
    }),
  );

  app.post(
    '/expenses',
    asyncHandler(async (req, res) => {
      const { userId, spentAt, title, amount, category, note } = req.body;

      if (!userId || !spentAt || !title || amount === undefined || !category) {
        res.status(400).send('Required fields are missing');

        return;
      }

      const user = await prisma.user.findUnique({
        where: {
          id: Number(userId),
        },
        select: {
          id: true,
        },
      });

      if (!user) {
        res.status(400).send('User not found');

        return;
      }

      const newExpense = await prisma.expense.create({
        data: {
          userId: Number(userId),
          spentAt: new Date(spentAt),
          title,
          amount,
          category,
          note,
        },
      });

      res.status(201).json(serializeExpense(newExpense));
    }),
  );

  app.get(
    '/expenses',
    asyncHandler(async (req, res) => {
      const { userId, from, to, categories } = req.query;
      const where = {};

      if (userId) {
        where.userId = Number(userId);
      }

      if (from || to) {
        where.spentAt = {};
      }

      if (from) {
        where.spentAt.gte = new Date(from);
      }

      if (to) {
        where.spentAt.lte = new Date(to);
      }

      if (categories) {
        where.category = {
          in: categories.split(','),
        };
      }

      const expenses = await prisma.expense.findMany({
        where,
        orderBy: {
          id: 'asc',
        },
      });

      res.json(expenses.map(serializeExpense));
    }),
  );

  app.get(
    '/expenses/:expenseId',
    asyncHandler(async (req, res) => {
      const expenseId = Number(req.params.expenseId);
      const expense = await prisma.expense.findUnique({
        where: {
          id: expenseId,
        },
      });

      if (!expense) {
        res.status(404).send('Expense not found');

        return;
      }

      res.json(serializeExpense(expense));
    }),
  );

  app.patch(
    '/expenses/:expenseId',
    asyncHandler(async (req, res) => {
      const expenseId = Number(req.params.expenseId);
      const expense = await prisma.expense.findUnique({
        where: {
          id: expenseId,
        },
        select: {
          id: true,
        },
      });

      if (!expense) {
        res.status(404).send('Expense not found');

        return;
      }

      const { userId, spentAt, title, amount, category, note } = req.body;
      const data = {};

      if (userId !== undefined) {
        const user = await prisma.user.findUnique({
          where: {
            id: Number(userId),
          },
          select: {
            id: true,
          },
        });

        if (!user) {
          res.status(400).send('User not found');

          return;
        }

        data.userId = Number(userId);
      }

      if (spentAt !== undefined) {
        data.spentAt = new Date(spentAt);
      }

      if (title !== undefined) {
        data.title = title;
      }

      if (amount !== undefined) {
        data.amount = amount;
      }

      if (category !== undefined) {
        data.category = category;
      }

      if (note !== undefined) {
        data.note = note;
      }

      const updatedExpense = await prisma.expense.update({
        where: {
          id: expenseId,
        },
        data,
      });

      res.json(serializeExpense(updatedExpense));
    }),
  );

  app.delete(
    '/expenses/:expenseId',
    asyncHandler(async (req, res) => {
      const expenseId = Number(req.params.expenseId);
      const expense = await prisma.expense.findUnique({
        where: {
          id: expenseId,
        },
        select: {
          id: true,
        },
      });

      if (!expense) {
        res.status(404).send('Expense not found');

        return;
      }

      await prisma.expense.delete({
        where: {
          id: expenseId,
        },
      });

      res.status(204).send();
    }),
  );

  app.use((error, _req, res, _next) => {
    // eslint-disable-next-line no-console
    console.error(error);
    res.status(500).send('Something went wrong');
  });

  return app;
}

module.exports = {
  createServer,
};
