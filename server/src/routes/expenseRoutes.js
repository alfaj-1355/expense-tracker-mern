const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { CATEGORIES } = require('../models/Expense');
const c = require('../controllers/expenseController');

const fields = (optional) => {
  const wrap = (chain) => (optional ? chain.optional() : chain);
  return [
    wrap(body('title').trim().notEmpty().withMessage('Title is required')).isLength({ max: 100 }).withMessage('Title is too long'),
    wrap(body('amount').notEmpty().withMessage('Amount is required')).isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0').toFloat(),
    body('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
    body('date').optional().isISO8601().withMessage('Date must be a valid date'),
    body('note').optional().isLength({ max: 300 }).withMessage('Note is too long'),
  ];
};

router.use(protect);

router.get(
  '/',
  [
    query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
    query('from').optional().isISO8601().withMessage('"from" must be a valid date'),
    query('to').optional().isISO8601().withMessage('"to" must be a valid date'),
  ],
  validate,
  c.list
);
router.get('/summary', c.summary); // must be before '/:id'
router.post('/', fields(false), validate, c.create);
router.put('/:id', [param('id').isMongoId().withMessage('Invalid expense id'), ...fields(true)], validate, c.update);
router.delete('/:id', [param('id').isMongoId().withMessage('Invalid expense id')], validate, c.remove);

module.exports = router;
