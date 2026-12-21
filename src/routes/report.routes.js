const express = require('express');
const {
  trialBalance,
  incomeStatement,
  incomeStatementExplanation,
  balanceSheet,
  arAgingReport,
  apAgingReport,
} = require('../controllers/report.controller');
const validateRequest = require('../middleware/validate-request');
const {
  trialBalanceSchema,
  incomeStatementSchema,
  incomeStatementExplanationSchema,
  balanceSheetSchema,
} = require('../validators/report.validator');
const { agingSchema } = require('../validators/sales.validator');
const { apAgingSchema } = require('../validators/purchases.validator');

const router = express.Router();
router.get('/trial-balance', validateRequest(trialBalanceSchema), trialBalance);
router.get('/income-statement', validateRequest(incomeStatementSchema), incomeStatement);
router.post(
  '/income-statement/explanation',
  validateRequest(incomeStatementExplanationSchema),
  incomeStatementExplanation,
);
router.get('/balance-sheet', validateRequest(balanceSheetSchema), balanceSheet);
router.get('/ar-aging', validateRequest(agingSchema), arAgingReport);
router.get('/ap-aging', validateRequest(apAgingSchema), apAgingReport);

module.exports = router;
