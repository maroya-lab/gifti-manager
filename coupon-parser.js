(function (root) {
  const DIGITS = { 영: 0, 공: 0, 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
  const SMALL_UNITS = { 십: 10, 백: 100, 천: 1000 };

  function parseKoreanNumber(value) {
    const text = String(value || '').replace(/\s/g, '');
    let total = 0;
    let section = 0;
    let digit = 0;
    for (const character of text) {
      if (Object.prototype.hasOwnProperty.call(DIGITS, character)) {
        digit = DIGITS[character];
      } else if (SMALL_UNITS[character]) {
        section += (digit || 1) * SMALL_UNITS[character];
        digit = 0;
      } else if (character === '만') {
        total += (section + digit || 1) * 10000;
        section = 0;
        digit = 0;
      }
    }
    return total + section + digit;
  }

  function parseAmount(text) {
    const source = String(text || '').replace(/\u00a0/g, ' ');
    const candidates = [];
    const add = (value, score) => {
      const amount = Math.round(Number(value));
      if (Number.isFinite(amount) && amount >= 100 && amount <= 10000000) candidates.push({ amount, score });
    };

    for (const match of source.matchAll(/(\d+)\s*만\s*(\d+)\s*천\s*원\s*권?/g)) {
      add(Number(match[1]) * 10000 + Number(match[2]) * 1000, match[0].includes('권') ? 115 : 108);
    }
    for (const match of source.matchAll(/(\d+(?:[.,]\d+)?)\s*만\s*원\s*권?/g)) {
      add(Number(match[1].replace(',', '.')) * 10000, match[0].includes('권') ? 100 : 90);
    }
    for (const match of source.matchAll(/(\d+(?:[.,]\d+)?)\s*천\s*원\s*권?/g)) {
      add(Number(match[1].replace(',', '.')) * 1000, match[0].includes('권') ? 95 : 85);
    }
    for (const match of source.matchAll(/([일이삼사오육칠팔구십백천만]+)\s*원\s*권?/g)) {
      add(parseKoreanNumber(match[1]), match[0].includes('권') ? 100 : 88);
    }
    for (const match of source.matchAll(/(?:금액\s*[:：]?\s*)?([1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{2,7})\s*원\s*권?/g)) {
      add(Number(match[1].replaceAll(',', '')), match[0].includes('권') ? 105 : match[0].includes('금액') ? 100 : 75);
    }
    candidates.sort((a, b) => b.score - a.score || b.amount - a.amount);
    return candidates[0]?.amount || 0;
  }

  function cleanSerial(value) {
    return String(value || '').trim().replace(/^[\s:：#-]+|[\s:：#-]+$/g, '').replace(/\s{2,}/g, ' ');
  }

  function normalizeSerial(value) {
    return cleanSerial(value).replace(/[^0-9A-Z가-힣]/gi, '').toUpperCase();
  }

  function labeledSerial(text, labels) {
    const lines = String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const labelPattern = new RegExp(`(?:${labels.join('|')})(?:\\s*(?:번호|NO\\.?))?\\s*[:：#-]?\\s*([A-Z0-9][A-Z0-9 -]{3,35})`, 'i');
    for (const line of lines) {
      const match = line.match(labelPattern);
      if (match) return cleanSerial(match[1]);
    }
    return '';
  }

  function extractFields(text) {
    const source = String(text || '');
    const compact = source.replace(/\s+/g, ' ');
    const lines = source.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const knownBrands = ['스타벅스', '투썸플레이스', '올리브영', '배달의민족', '메가커피', '컴포즈커피', '이디야', 'CU', 'GS25', '신세계', '롯데', '현대백화점'];
    const brand = knownBrands.find(item => compact.toLocaleLowerCase('ko-KR').includes(item.toLocaleLowerCase('ko-KR'))) || '';
    const dates = [...compact.matchAll(/(20\d{2})\s*(?:[.\/-]|년)\s*(\d{1,2})\s*(?:[.\/-]|월)\s*(\d{1,2})(?:일)?/g)];
    const date = dates.at(-1);
    const giftCardNumber = labeledSerial(source, ['상품권', '교환권', '쿠폰', '바코드']);
    const authNumber = labeledSerial(source, ['인증', '승인', 'PIN', '비밀번호']);
    const fallbackNumbers = (source.match(/(?:\d[ -]?){8,24}/g) || []).map(cleanSerial).filter(value => normalizeSerial(value) !== normalizeSerial(authNumber));
    const productDescription = lines.find(line => /(?:원\s*권|모바일\s*상품권|금액권)/.test(line) && !/(?:상품권|인증|승인)\s*번호/.test(line)) || '';
    return {
      brand,
      productDescription,
      value: parseAmount(source),
      expireDate: date ? `${date[1]}-${date[2].padStart(2, '0')}-${date[3].padStart(2, '0')}` : '',
      giftCardNumber: giftCardNumber || fallbackNumbers[0] || '',
      authNumber
    };
  }

  function isDuplicateCoupon(items, giftCardNumber, authNumber) {
    const giftKey = normalizeSerial(giftCardNumber);
    const authKey = normalizeSerial(authNumber);
    if (!giftKey || !authKey) return false;
    return items.some(item => normalizeSerial(item.giftCardNumber || item.couponNumber) === giftKey && normalizeSerial(item.authNumber) === authKey);
  }

  root.CouponParser = { parseKoreanNumber, parseAmount, normalizeSerial, extractFields, isDuplicateCoupon };
})(typeof globalThis !== 'undefined' ? globalThis : window);
