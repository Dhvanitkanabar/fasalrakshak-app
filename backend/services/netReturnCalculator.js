export const STATUTORY_PROFIT_DISCLAIMER =
  'Statutory Notice: Estimated Net Return represents the net liquid proceeds expected from selling this produce after deducting marketing, transport, and handling expenses. It does NOT represent agricultural net profit, as pre-harvest production costs (such as certified seed, fertilizers, irrigation, electricity, crop protection, and cultivation labor) are not included.';

function sanitizeNonNegative(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    return 0;
  }
  const num = Number(value);
  if (isNaN(num)) {
    throw new Error(`Invalid value for ${fieldName}: must be a valid number`);
  }
  if (num < 0) {
    throw new Error(`${fieldName} cannot be negative (received: ${value})`);
  }
  return num;
}

export function calculateNetReturn(params) {
  if (!params || typeof params !== 'object') {
    throw new Error('Calculator parameters are required');
  }

  const {
    commodity = 'commodity',
    commodityName = '',
    mandiId = '',
    mandiName = 'Selected APMC',
    priceSource = 'user_entered',
  } = params;

  const quantityQuintals = Number(params.quantityQuintals);
  if (isNaN(quantityQuintals) || quantityQuintals <= 0) {
    throw new Error('Quantity to sell must be a valid positive number greater than 0');
  }

  const pricePerQuintal = Number(params.pricePerQuintal);
  if (isNaN(pricePerQuintal) || pricePerQuintal <= 0) {
    throw new Error('Expected selling price must be a valid positive number greater than 0');
  }

  const transportCost = sanitizeNonNegative(params.transportCost, 'Transport expense');
  const loadingUnloadingCost = sanitizeNonNegative(params.loadingUnloadingCost, 'Loading/unloading charges');
  const labourHandlingCost = sanitizeNonNegative(params.labourHandlingCost, 'Labour/handling expenses');
  const marketFeesDeductions = sanitizeNonNegative(params.marketFeesDeductions, 'Market fees/deductions');
  const otherExpenses = sanitizeNonNegative(params.otherExpenses, 'Other expenses');

  const grossSaleValue = Math.round(quantityQuintals * pricePerQuintal * 100) / 100;
  const totalExpenses = Math.round((transportCost + loadingUnloadingCost + labourHandlingCost + marketFeesDeductions + otherExpenses) * 100) / 100;
  const estimatedNetReturn = Math.round((grossSaleValue - totalExpenses) * 100) / 100;
  const netReturnPerQuintal = Math.round((estimatedNetReturn / quantityQuintals) * 100) / 100;
  const totalExpensePercentage = grossSaleValue > 0 ? Math.round((totalExpenses / grossSaleValue) * 1000) / 10 : 0;

  return {
    success: true,
    commodity,
    commodityName: commodityName || commodity,
    mandiId,
    mandiName,
    unit: 'quintal',
    quantityQuintals,
    pricePerQuintal,
    priceSource, 
    grossSaleValue,
    expensesBreakdown: {
      transportCost: {
        amount: transportCost,
        isUserEntered: true,
        description: 'Transport & vehicle hiring charges',
      },
      loadingUnloadingCost: {
        amount: loadingUnloadingCost,
        isUserEntered: true,
        description: 'Farm gate loading & mandi unloading',
      },
      labourHandlingCost: {
        amount: labourHandlingCost,
        isUserEntered: true,
        description: 'Weighbridge & bag handling charges',
      },
      marketFeesDeductions: {
        amount: marketFeesDeductions,
        isUserEntered: true,
        description: 'Statutory APMC market user fees or deductions',
      },
      otherExpenses: {
        amount: otherExpenses,
        isUserEntered: true,
        description: 'Incidental farmer travel or subsistence',
      },
    },
    totalExpenses,
    totalExpensePercentage,
    estimatedNetReturn,
    netReturnPerQuintal,
    profitDisclaimer: STATUTORY_PROFIT_DISCLAIMER,
    calculatedAt: new Date().toISOString(),
  };
}
