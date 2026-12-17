export type CryptoStorageMode = 'plaintext' | 'md5_unsalted' | 'bcrypt_salted';

export interface StoredPasswordPreview {
  mode: CryptoStorageMode;
  plainPassword: string;
  saltUsed: string | null;
  storedValue: string;
  riskLevel: 'critical' | 'high' | 'safe';
  riskLabel: string;
  explanation: string;
}

export interface CrackSimulationResult {
  cracked: boolean;
  recoveredPassword: string | null;
  method: string;
  estimatedTime: string;
  explanation: string;
}

export interface SampleStoredAccount {
  username: string;
  displayName: string;
  plainPassword: string;
  md5Hash: string;
  bcryptHash: string;
}

// Pure-JS RFC 1321 MD5 implementation for offline deterministic lab demonstration
function md5(input: string): string {
  function rotateLeft(lValue: number, iShiftBits: number): number {
    return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
  }
  function addUnsigned(lX: number, lY: number): number {
    const lX8 = lX & 0x80000000;
    const lY8 = lY & 0x80000000;
    const lX4 = lX & 0x40000000;
    const lY4 = lY & 0x40000000;
    const lResult = (lX & 0x3fffffff) + (lY & 0x3fffffff);
    if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8;
    if (lX4 | lY4) {
      if (lResult & 0x40000000) return lResult ^ 0xc0000000 ^ lX8 ^ lY8;
      return lResult ^ 0x40000000 ^ lX8 ^ lY8;
    }
    return lResult ^ lX8 ^ lY8;
  }
  function F(x: number, y: number, z: number) { return (x & y) | (~x & z); }
  function G(x: number, y: number, z: number) { return (x & z) | (y & ~z); }
  function H(x: number, y: number, z: number) { return x ^ y ^ z; }
  function I(x: number, y: number, z: number) { return y ^ (x | ~z); }
  function FF(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function GG(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function HH(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function II(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function convertToWordArray(str: string): number[] {
    const utf8 = unescape(encodeURIComponent(str));
    const len = utf8.length;
    const wordCount = (((len + 8) - ((len + 8) % 64)) / 64 + 1) * 16;
    const words = new Array<number>(wordCount - 1).fill(0);
    let bytePos = 0;
    let byteCount = 0;
    while (byteCount < len) {
      const wordIdx = (byteCount - (byteCount % 4)) / 4;
      bytePos = (byteCount % 4) * 8;
      words[wordIdx] = (words[wordIdx] || 0) | (utf8.charCodeAt(byteCount) << bytePos);
      byteCount++;
    }
    const wordIdx = (byteCount - (byteCount % 4)) / 4;
    bytePos = (byteCount % 4) * 8;
    words[wordIdx] = (words[wordIdx] || 0) | (0x80 << bytePos);
    words[wordCount - 2] = len << 3;
    words[wordCount - 1] = len >>> 29;
    return words;
  }
  function wordToHex(lValue: number): string {
    let hex = '';
    for (let i = 0; i <= 3; i++) {
      const byte = (lValue >>> (i * 8)) & 255;
      hex += ('0' + byte.toString(16)).slice(-2);
    }
    return hex;
  }

  const x = convertToWordArray(input);
  let a = 0x67452301;
  let b = 0xefcdab89;
  let c = 0x98badcfe;
  let d = 0x10325476;

  for (let k = 0; k < x.length; k += 16) {
    const AA = a, BB = b, CC = c, DD = d;
    a = FF(a, b, c, d, x[k + 0] || 0, 7, 0xd76aa478);
    d = FF(d, a, b, c, x[k + 1] || 0, 12, 0xe8c7b756);
    c = FF(c, d, a, b, x[k + 2] || 0, 17, 0x242070db);
    b = FF(b, c, d, a, x[k + 3] || 0, 22, 0xc1bdceee);
    a = FF(a, b, c, d, x[k + 4] || 0, 7, 0xf57c0faf);
    d = FF(d, a, b, c, x[k + 5] || 0, 12, 0x4787c62a);
    c = FF(c, d, a, b, x[k + 6] || 0, 17, 0xa8304613);
    b = FF(b, c, d, a, x[k + 7] || 0, 22, 0xfd469501);
    a = FF(a, b, c, d, x[k + 8] || 0, 7, 0x698098d8);
    d = FF(d, a, b, c, x[k + 9] || 0, 12, 0x8b44f7af);
    c = FF(c, d, a, b, x[k + 10] || 0, 17, 0xffff5bb1);
    b = FF(b, c, d, a, x[k + 11] || 0, 22, 0x895cd7be);
    a = FF(a, b, c, d, x[k + 12] || 0, 7, 0x6b901122);
    d = FF(d, a, b, c, x[k + 13] || 0, 12, 0xfd987193);
    c = FF(c, d, a, b, x[k + 14] || 0, 17, 0xa679438e);
    b = FF(b, c, d, a, x[k + 15] || 0, 22, 0x49b40821);

    a = GG(a, b, c, d, x[k + 1] || 0, 5, 0xf61e2562);
    d = GG(d, a, b, c, x[k + 6] || 0, 9, 0xc040b340);
    c = GG(c, d, a, b, x[k + 11] || 0, 14, 0x265e5a51);
    b = GG(b, c, d, a, x[k + 0] || 0, 20, 0xe9b6c7aa);
    a = GG(a, b, c, d, x[k + 5] || 0, 5, 0xd62f105d);
    d = GG(d, a, b, c, x[k + 10] || 0, 9, 0x02441453);
    c = GG(c, d, a, b, x[k + 15] || 0, 14, 0xd8a1e681);
    b = GG(b, c, d, a, x[k + 4] || 0, 20, 0xe7d3fbc8);
    a = GG(a, b, c, d, x[k + 9] || 0, 5, 0x21e1cde6);
    d = GG(d, a, b, c, x[k + 14] || 0, 9, 0xc33707d6);
    c = GG(c, d, a, b, x[k + 3] || 0, 14, 0xf4d50d87);
    b = GG(b, c, d, a, x[k + 8] || 0, 20, 0x455a14ed);
    a = GG(a, b, c, d, x[k + 13] || 0, 5, 0xa9e3e905);
    d = GG(d, a, b, c, x[k + 2] || 0, 9, 0xfcefa3f8);
    c = GG(c, d, a, b, x[k + 7] || 0, 14, 0x676f02d9);
    b = GG(b, c, d, a, x[k + 12] || 0, 20, 0x8d2a4c8a);

    a = HH(a, b, c, d, x[k + 5] || 0, 4, 0xfffa3942);
    d = HH(d, a, b, c, x[k + 8] || 0, 11, 0x8771f681);
    c = HH(c, d, a, b, x[k + 11] || 0, 16, 0x6d9d6122);
    b = HH(b, c, d, a, x[k + 14] || 0, 23, 0xfde5380c);
    a = HH(a, b, c, d, x[k + 1] || 0, 4, 0xa4beea44);
    d = HH(d, a, b, c, x[k + 4] || 0, 11, 0x4bdecfa9);
    c = HH(c, d, a, b, x[k + 7] || 0, 16, 0xf6bb4b60);
    b = HH(b, c, d, a, x[k + 10] || 0, 23, 0xbebfbc70);
    a = HH(a, b, c, d, x[k + 13] || 0, 4, 0x289b7ec6);
    d = HH(d, a, b, c, x[k + 0] || 0, 11, 0xeaa127fa);
    c = HH(c, d, a, b, x[k + 3] || 0, 16, 0xd4ef3085);
    b = HH(b, c, d, a, x[k + 6] || 0, 23, 0x04881d05);
    a = HH(a, b, c, d, x[k + 9] || 0, 4, 0xd9d4d039);
    d = HH(d, a, b, c, x[k + 12] || 0, 11, 0xe6db99e5);
    c = HH(c, d, a, b, x[k + 15] || 0, 16, 0x1fa27cf8);
    b = HH(b, c, d, a, x[k + 2] || 0, 23, 0xc4ac5665);

    a = II(a, b, c, d, x[k + 0] || 0, 6, 0xf4292244);
    d = II(d, a, b, c, x[k + 7] || 0, 10, 0x432aff97);
    c = II(c, d, a, b, x[k + 14] || 0, 15, 0xab9423a7);
    b = II(b, c, d, a, x[k + 5] || 0, 21, 0xfc93a039);
    a = II(a, b, c, d, x[k + 12] || 0, 6, 0x655b59c3);
    d = II(d, a, b, c, x[k + 3] || 0, 10, 0x8f0ccc92);
    c = II(c, d, a, b, x[k + 10] || 0, 15, 0xffeff47d);
    b = II(b, c, d, a, x[k + 1] || 0, 21, 0x85845dd1);
    a = II(a, b, c, d, x[k + 8] || 0, 6, 0x6fa87e4f);
    d = II(d, a, b, c, x[k + 15] || 0, 10, 0xfe2ce6e0);
    c = II(c, d, a, b, x[k + 6] || 0, 15, 0xa3014314);
    b = II(b, c, d, a, x[k + 13] || 0, 21, 0x4e0811a1);
    a = II(a, b, c, d, x[k + 4] || 0, 6, 0xf7537e82);
    d = II(d, a, b, c, x[k + 11] || 0, 10, 0xbd3af235);
    c = II(c, d, a, b, x[k + 2] || 0, 15, 0x2ad7d2bb);
    b = II(b, c, d, a, x[k + 9] || 0, 21, 0xeb86d391);

    a = addUnsigned(a, AA);
    b = addUnsigned(b, BB);
    c = addUnsigned(c, CC);
    d = addUnsigned(d, DD);
  }

  return wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d);
}

const BCRYPT_ALPHABET = './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function generateRandomSalt22(): string {
  let out = '';
  for (let i = 0; i < 22; i++) {
    out += BCRYPT_ALPHABET[Math.floor(Math.random() * BCRYPT_ALPHABET.length)];
  }
  return out;
}

function buildSimulatedBcrypt(password: string, fixedSalt?: string): { salt: string; fullHash: string } {
  const salt = fixedSalt || generateRandomSalt22();
  const digestHex = md5(`${salt}:${password}:cost12`) + md5(`bcrypt:${password}:${salt}`);
  let encoded = '';
  for (let i = 0; i < 31; i++) {
    const byteVal = parseInt(digestHex.slice((i * 2) % digestHex.length, ((i * 2) % digestHex.length) + 2), 16);
    encoded += BCRYPT_ALPHABET[byteVal % BCRYPT_ALPHABET.length];
  }
  return {
    salt,
    fullHash: `$2b$12$${salt}${encoded}`,
  };
}

export const SAMPLE_STORED_ACCOUNTS: SampleStoredAccount[] = [
  {
    username: 'nguyen_nhai',
    displayName: 'Nguyễn Thị Nhài',
    plainPassword: '123456',
    md5Hash: md5('123456'),
    bcryptHash: buildSimulatedBcrypt('123456', 'p2L7cN4tR8wQ1mK9xV3yZu').fullHash,
  },
  {
    username: 'minh_an',
    displayName: 'Nguyễn Minh An',
    plainPassword: 'sv@2026',
    md5Hash: md5('sv@2026'),
    bcryptHash: buildSimulatedBcrypt('sv@2026', 'm4Z1wQ9rH6nB2xL5jP8vKe').fullHash,
  },
  {
    username: 'admin',
    displayName: 'Quản trị viên',
    plainPassword: 'admin123',
    md5Hash: md5('admin123'),
    bcryptHash: buildSimulatedBcrypt('admin123', 'k9X4mPq8A2rT9L1zV0bW3e').fullHash,
  },
];

const COMMON_DICTIONARY = [
  '123456',
  '12345678',
  'password',
  'admin',
  'admin123',
  'qwerty',
  'abc123',
  '111111',
  'sv@2026',
  'nguyennhai',
  'atbm2026',
  'letmein',
];

export function evaluatePasswordStorage(
  plainPassword: string,
  mode: CryptoStorageMode
): StoredPasswordPreview {
  if (mode === 'plaintext') {
    return {
      mode,
      plainPassword,
      saltUsed: null,
      storedValue: plainPassword,
      riskLevel: 'critical',
      riskLabel: 'Rủi ro Nghiêm trọng — Lưu văn bản thuần (Plaintext)',
      explanation:
        'Mật khẩu được lưu nguyên văn trong cơ sở dữ liệu. Nếu CSDL bị rò rỉ (ví dụ qua SQL Injection hoặc lộ bản sao lưu), kẻ tấn công đọc được ngay toàn bộ mật khẩu người dùng.',
    };
  }

  if (mode === 'md5_unsalted') {
    const hash = md5(plainPassword);
    return {
      mode,
      plainPassword,
      saltUsed: null,
      storedValue: hash,
      riskLevel: 'high',
      riskLabel: 'Rủi ro Cao — Thuật toán băm yếu MD5 không Salt',
      explanation:
        'MD5 tính toán quá nhanh và không có Salt ngẫu nhiên: hai người đặt cùng mật khẩu sẽ có mã băm giống hệt nhau, dễ dàng bị tra ngược bằng bảng cầu vồng (Rainbow Table) hoặc GPU.',
    };
  }

  const { salt, fullHash } = buildSimulatedBcrypt(plainPassword);
  return {
    mode,
    plainPassword,
    saltUsed: salt,
    storedValue: fullHash,
    riskLevel: 'safe',
    riskLabel: 'An toàn — Băm bằng Bcrypt (Cost 12) + Salt ngẫu nhiên',
    explanation:
      'Mỗi lần lưu sinh ra một chuỗi Salt ngẫu nhiên 22 ký tự và thực hiện 2^12 vòng lặp làm chậm quá trình thử sai, vô hiệu hóa hoàn toàn bảng cầu vồng.',
  };
}

export function simulatePasswordCrack(preview: StoredPasswordPreview): CrackSimulationResult {
  if (preview.mode === 'plaintext') {
    return {
      cracked: true,
      recoveredPassword: preview.plainPassword,
      method: 'Đọc trực tiếp cột password',
      estimatedTime: '0 ms (tức thì)',
      explanation:
        'Không cần giải mã hay thử sai vì mật khẩu đang lưu ở dạng văn bản rõ.',
    };
  }

  if (preview.mode === 'md5_unsalted') {
    const dictHit = COMMON_DICTIONARY.find((w) => md5(w) === preview.storedValue);
    if (dictHit) {
      return {
        cracked: true,
        recoveredPassword: dictHit,
        method: 'Tra bảng cầu vồng (Rainbow Table / Từ điển MD5)',
        estimatedTime: '~2 ms',
        explanation: `Mã MD5 "${preview.storedValue}" trùng khớp ngay với mật khẩu phổ biến "${dictHit}" trong cơ sở dữ liệu băm có sẵn.`,
      };
    }
    return {
      cracked: false,
      recoveredPassword: null,
      method: 'Tấn công từ điển nhanh GPU',
      estimatedTime: 'Vài giây đến vài phút với GPU hiện đại',
      explanation:
        'Dù chưa có trong từ điển mẫu 12 từ ở đây, MD5 không có Salt và tốc độ băm đạt hàng chục tỷ phép băm/giây trên GPU nên vẫn rất dễ bị dò tìm.',
    };
  }

  return {
    cracked: false,
    recoveredPassword: null,
    method: 'Bcrypt + Salt ngẫu nhiên (Cost = 12)',
    estimatedTime: 'Hàng trăm năm với mật khẩu đủ mạnh',
    explanation:
      'Do có Salt riêng biệt gắn trong chuỗi $2b$12$... và chi phí tính toán cao, kẻ tấn công không thể dùng bảng cầu vồng dựng sẵn và bị giới hạn tốc độ brute-force.',
  };
}
