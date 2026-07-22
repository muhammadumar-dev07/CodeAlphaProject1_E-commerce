const crypto = require('crypto');

// Simulates a payment gateway call. No real money ever changes hands.
// Uses the same "test card" convention as real gateways (e.g. Stripe):
// a card ending in 0002 is a designated decline scenario, everything
// else (that passes format validation) succeeds.
const DECLINE_SUFFIX = '0002';
const SIMULATED_LATENCY_MS = 800;

const luhnCheck = (cardNumber) => {
  let sum = 0;
  let shouldDouble = false;
  for (let i = cardNumber.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(cardNumber.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

const isExpired = (expiry) => {
  const [month, year] = expiry.split('/').map(Number);
  const expiryDate = new Date(2000 + year, month, 0, 23, 59, 59);
  return expiryDate < new Date();
};

const processPayment = async ({ cardNumber, expiry, cvv }, amount) => {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));

  if (!luhnCheck(cardNumber)) {
    return { success: false, reason: 'Card number failed validation checksum' };
  }

  if (isExpired(expiry)) {
    return { success: false, reason: 'Card has expired' };
  }

  if (amount <= 0) {
    return { success: false, reason: 'Invalid charge amount' };
  }

  if (cardNumber.endsWith(DECLINE_SUFFIX)) {
    return { success: false, reason: 'Card was declined by the (demo) issuing bank' };
  }

  return {
    success: true,
    transactionId: `DEMO-${crypto.randomBytes(8).toString('hex').toUpperCase()}`,
    last4: cardNumber.slice(-4),
    paidAt: new Date(),
  };
};

module.exports = { processPayment };
