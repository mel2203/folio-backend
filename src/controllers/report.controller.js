const { pool } = require('../config/db');
const { getTrialBalance, getIncomeStatement, getBalanceSheet } = require('../services/report.service');
const { getArAging } = require('../services/ar-aging.service');
const { getApAging } = require('../services/ap-aging.service');
const { explainIncomeStatement: generateIncomeStatementExplanation } = require('../services/report-explanation.service');

async function trialBalance(req, res) {
  const data = await getTrialBalance(pool, req.companyId, req.validated.query);
  res.status(200).json({ data });
}

async function incomeStatement(req, res) {
  const data = await getIncomeStatement(pool, req.companyId, req.validated.query);
  res.status(200).json({ data });
}

async function incomeStatementExplanation(req, res) {
  const { from, to, question } = req.validated.body;
  const report = await getIncomeStatement(pool, req.companyId, { from, to });
  const explanation = await generateIncomeStatementExplanation(report, question);
  res.status(200).json({
    data: {
      reportType: 'income_statement',
      from,
      to,
      currency: report.currency,
      explanation,
    },
  });
}

async function balanceSheet(req, res) {
  const data = await getBalanceSheet(pool, req.companyId, req.validated.query);
  res.status(200).json({ data });
}

async function arAgingReport(req, res) {
  const data = await getArAging(pool, req.companyId, req.validated.query);
  res.status(200).json({ data });
}

async function apAgingReport(req, res) {
  const data = await getApAging(pool, req.companyId, req.validated.query);
  res.status(200).json({ data });
}

module.exports = {
  trialBalance,
  incomeStatement,
  incomeStatementExplanation,
  balanceSheet,
  arAgingReport,
  apAgingReport,
};
