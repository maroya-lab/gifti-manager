const assert = require('node:assert/strict');
require('../coupon-parser.js');

const { parseAmount, parseKoreanNumber, normalizeSerial, extractFields, isDuplicateCoupon } = globalThis.CouponParser;

assert.equal(parseAmount('모바일 상품권 4만원권'), 40000);
assert.equal(parseAmount('모바일 상품권 3만원권'), 30000);
assert.equal(parseAmount('금 사만원권'), 40000);
assert.equal(parseAmount('삼만오천원권'), 35000);
assert.equal(parseAmount('3만 5천원권'), 35000);
assert.equal(parseAmount('모바일 금액권 30,000원권'), 30000);
assert.equal(parseKoreanNumber('십만원'), 100000);
assert.equal(normalizeSerial('1234-5678 9012'), '123456789012');

const fields = extractFields(`
스타벅스 모바일 상품권 4만원권
상품권번호: 1234 5678 9012
인증번호: 9876
유효기간 2026.12.31
`);
assert.equal(fields.brand, '스타벅스');
assert.equal(fields.productDescription, '스타벅스 모바일 상품권 4만원권');
assert.equal(fields.value, 40000);
assert.equal(fields.giftCardNumber, '1234 5678 9012');
assert.equal(fields.authNumber, '9876');
assert.equal(fields.expireDate, '2026-12-31');

const ranged = extractFields('사용기간 2026.01.01 ~ 2027. 02. 28 모바일 상품권 3만원권');
assert.equal(ranged.expireDate, '2027-02-28');
assert.equal(ranged.value, 30000);

const koreanRanged = extractFields('유효기간 2026년 3월 1일 부터 2026년 12월 25일까지');
assert.equal(koreanRanged.expireDate, '2026-12-25');
assert.equal(isDuplicateCoupon([{ giftCardNumber: '1234-5678', authNumber: 'A 9876' }], '1234 5678', 'a-9876'), true);
assert.equal(isDuplicateCoupon([{ giftCardNumber: '1234-5678', authNumber: 'A 9876' }], '1234 5678', 'different'), false);
assert.equal(isDuplicateCoupon([{ giftCardNumber: '1234-5678', authNumber: '' }], '1234 5678', ''), false);

console.log('coupon parser tests passed');
