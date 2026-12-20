const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const AppError = require('../middleware/AppError');

const pick = (body) => {
  const out = {};
  ['title', 'amount', 'category', 'date', 'note'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

// GET /api/expenses?category=&from=&to=&q=&page=&limit=
exports.list = async (req, res, next) => {
  try {
    const { category, from, to, q } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const [items, total] = await Promise.all([
      Expense.find(filter).sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Expense.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const expense = await Expense.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    // Filtering by user means you can never touch someone else's expense.
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!expense) throw new AppError('Expense not found', 404);
    res.json(expense);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) throw new AppError('Expense not found', 404);
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/summary -> total, per-category totals, last 6 months
exports.summary = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [byCategory, byMonth] = await Promise.all([
      Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: sixMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, total: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const total = byCategory.reduce((s, c) => s + c.total, 0);
    res.json({
      total,
      byCategory: byCategory.map((c) => ({ category: c._id, total: c.total, count: c.count })),
      byMonth: byMonth.map((m) => ({ month: m._id, total: m.total })),
    });
  } catch (err) {
    next(err);
  }
};
