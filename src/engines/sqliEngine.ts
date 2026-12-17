export type SqliDefenseMode = 'vulnerable' | 'naive_filter' | 'prepared';
export type SqliScenario = 'login' | 'account_search';

export interface SqlToken {
  text: string;
  kind: 'sql' | 'string' | 'param' | 'injected' | 'comment';
}

export interface SimulatedDbRow {
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  sensitive?: boolean;
}

export interface SqliEvaluationResult {
  tokens: SqlToken[];
  rawQuery: string;
  sanitizedInput: string;
  rows: SimulatedDbRow[];
  columns: [string, string, string, string];
  status: 'success_normal' | 'exploited' | 'blocked' | 'no_match';
  statusLabel: string;
  explanation: string;
  loggedInUser?: { username: string; displayName: string; role: 'user' | 'admin' };
}

interface UserRecord {
  id: string;
  username: string;
  displayName: string;
  email: string;
  password: string;
  passwordHash: string;
  role: 'user' | 'admin';
}

export const LAB_USERS_TABLE: UserRecord[] = [
  {
    id: '1',
    username: 'admin',
    displayName: 'Quản trị viên Hệ thống',
    email: 'admin@websecuritylab.local',
    password: 'Sup3rS3cret#2026',
    passwordHash: '$2b$12$k9X4mPq8A2rT9L1zV0bW3eU8aP2q (bcrypt)',
    role: 'admin',
  },
  {
    id: '2',
    username: 'nguyen_nhai',
    displayName: 'Nguyễn Thị Nhài',
    email: 'nhai.nt@websecuritylab.local',
    password: '123456',
    passwordHash: '$2b$12$p2L7cN4tR8wQ1mK9xV3yZuC7N4t (bcrypt)',
    role: 'user',
  },
  {
    id: '3',
    username: 'minh_an',
    displayName: 'Nguyễn Minh An',
    email: 'an.nm@websecuritylab.local',
    password: 'sv@2026',
    passwordHash: '$2b$12$m4Z1wQ9rH6nB2xL5jP8vKeW1Q9r (bcrypt)',
    role: 'user',
  },
  {
    id: '4',
    username: 'thu_phuong',
    displayName: 'Trần Thu Phương',
    email: 'phuong.tt@websecuritylab.local',
    password: 'phuong#99',
    passwordHash: '$2b$12$q8R3vT7yM1kN5pL2wX9zBcR3vT7y (bcrypt)',
    role: 'user',
  },
];

function applyNaiveFilter(input: string): string {
  return input
    .replace(/\bOR\b/gi, '')
    .replace(/\bUNION\b/gi, '')
    .replace(/\bSELECT\b/gi, '');
}

function tokenizeInjectedSegment(rawInput: string): SqlToken[] {
  const quoteIdx = rawInput.indexOf("'");
  if (quoteIdx === -1) {
    return [{ text: `'${rawInput}'`, kind: 'string' }];
  }

  const beforeQuote = rawInput.slice(0, quoteIdx);
  const afterQuote = rawInput.slice(quoteIdx + 1);
  const commentIdx = afterQuote.indexOf('--');

  const tokens: SqlToken[] = [{ text: `'${beforeQuote}'`, kind: 'string' }];

  if (commentIdx !== -1) {
    const payloadBody = afterQuote.slice(0, commentIdx);
    const commentBody = afterQuote.slice(commentIdx);
    if (payloadBody.length > 0) {
      tokens.push({ text: payloadBody, kind: 'injected' });
    }
    tokens.push({ text: commentBody, kind: 'comment' });
  } else if (afterQuote.length > 0) {
    tokens.push({ text: afterQuote, kind: 'injected' });
  }

  return tokens;
}

export function evaluateSqli(
  scenario: SqliScenario,
  defenseMode: SqliDefenseMode,
  primaryInput: string,
  secondaryInput = ''
): SqliEvaluationResult {
  const effectivePrimary =
    defenseMode === 'naive_filter' ? applyNaiveFilter(primaryInput) : primaryInput;
  const effectiveSecondary =
    defenseMode === 'naive_filter' ? applyNaiveFilter(secondaryInput) : secondaryInput;

  if (scenario === 'login') {
    if (defenseMode === 'prepared') {
      const matched = LAB_USERS_TABLE.find(
        (u) => u.username === primaryInput && u.password === secondaryInput
      );

      const tokens: SqlToken[] = [
        { text: 'SELECT id, username, display_name, role FROM users WHERE username = ', kind: 'sql' },
        { text: '?', kind: 'param' },
        { text: ' AND password = ', kind: 'sql' },
        { text: '?', kind: 'param' },
        { text: `   /* Tham số gắn kết: [$1="${primaryInput}", $2="••••••"] */`, kind: 'comment' },
      ];

      const hasAttackPattern =
        primaryInput.includes("'") ||
        primaryInput.includes('--') ||
        /\bOR\b/i.test(primaryInput);

      if (matched) {
        return {
          tokens,
          rawQuery: 'SELECT id, username, display_name, role FROM users WHERE username = ? AND password = ?',
          sanitizedInput: primaryInput,
          columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
          rows: [
            {
              col1: matched.id,
              col2: matched.username,
              col3: matched.displayName,
              col4: matched.role,
            },
          ],
          status: 'success_normal',
          statusLabel: 'Đăng nhập hợp lệ',
          explanation:
            'Truy vấn có tham số (Prepared Statement) tách biệt hoàn toàn cấu trúc câu lệnh SQL khỏi dữ liệu người dùng nhập vào.',
          loggedInUser: {
            username: matched.username,
            displayName: matched.displayName,
            role: matched.role,
          },
        };
      }

      return {
        tokens,
        rawQuery: 'SELECT id, username, display_name, role FROM users WHERE username = ? AND password = ?',
        sanitizedInput: primaryInput,
        columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
        rows: [],
        status: hasAttackPattern ? 'blocked' : 'no_match',
        statusLabel: hasAttackPattern
          ? 'Tấn công SQL Injection đã bị chặn'
          : 'Sai tên tài khoản hoặc mật khẩu',
        explanation: hasAttackPattern
          ? 'Ký tự nháy đơn (\') và toán tử OR được truyền qua tham số (?) nên hệ thống chỉ xem như chuỗi văn bản thuần túy, không thể thay đổi logic câu lệnh SQL.'
          : 'Không tìm thấy tài khoản khớp với tên đăng nhập và mật khẩu đã nhập.',
      };
    }

    const rawQuery = `SELECT id, username, display_name, role FROM users WHERE username = '${effectivePrimary}' AND password = '${effectiveSecondary}'`;
    const tokens: SqlToken[] = [
      { text: 'SELECT id, username, display_name, role FROM users WHERE username = ', kind: 'sql' },
      ...tokenizeInjectedSegment(effectivePrimary),
      { text: ' AND password = ', kind: 'sql' },
      { text: `'${effectiveSecondary}'`, kind: effectivePrimary.includes('--') ? 'comment' : 'string' },
    ];

    const normalized = effectivePrimary.trim();
    const hasTautology =
      /'\s*(OR|\|\|)\s*['"]?1['"]?\s*=\s*['"]?1/i.test(normalized) ||
      /'\s*(OR|\|\|)\s*true/i.test(normalized);
    const hasCommentBypass =
      /^[a-zA-Z0-9_]+'\s*--/.test(normalized) ||
      /^[a-zA-Z0-9_]+'\s*#/.test(normalized);

    if (hasTautology) {
      const firstUser = LAB_USERS_TABLE[0];
      return {
        tokens,
        rawQuery,
        sanitizedInput: effectivePrimary,
        columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
        rows: LAB_USERS_TABLE.map((u) => ({
          col1: u.id,
          col2: u.username,
          col3: u.displayName,
          col4: u.role,
          sensitive: u.role === 'admin',
        })),
        status: 'exploited',
        statusLabel: 'Khai thác thành công — Vượt xác thực đăng nhập',
        explanation:
          "Dấu nháy đơn (') đóng sớm chuỗi username và biến điều kiện OR '1'='1' thành luôn đúng, đồng thời dấu -- bỏ qua phần kiểm tra mật khẩu.",
        loggedInUser: {
          username: firstUser.username,
          displayName: firstUser.displayName,
          role: firstUser.role,
        },
      };
    }

    if (hasCommentBypass) {
      const targetUsername = normalized.split("'")[0];
      const targetUser = LAB_USERS_TABLE.find((u) => u.username === targetUsername);
      if (targetUser) {
        return {
          tokens,
          rawQuery,
          sanitizedInput: effectivePrimary,
          columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
          rows: [
            {
              col1: targetUser.id,
              col2: targetUser.username,
              col3: targetUser.displayName,
              col4: targetUser.role,
              sensitive: targetUser.role === 'admin',
            },
          ],
          status: 'exploited',
          statusLabel: 'Khai thác thành công — Bỏ qua mật khẩu',
          explanation: `Ký tự chú thích '--' đã vô hiệu hóa phần kiểm tra mật khẩu phía sau, giúp đăng nhập trực tiếp vào tài khoản '${targetUser.username}'.`,
          loggedInUser: {
            username: targetUser.username,
            displayName: targetUser.displayName,
            role: targetUser.role,
          },
        };
      }
    }

    if (
      defenseMode === 'naive_filter' &&
      primaryInput !== effectivePrimary &&
      /('|--|\bOR\b)/i.test(primaryInput)
    ) {
      return {
        tokens,
        rawQuery,
        sanitizedInput: effectivePrimary,
        columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
        rows: [],
        status: 'blocked',
        statusLabel: 'Từ khóa bị cắt bởi bộ lọc thô sơ (nhưng vẫn có thể lách)',
        explanation:
          'Bộ lọc xóa từ khóa OR một lượt nên chuỗi cơ bản bị lỗi. Tuy nhiên kẻ tấn công vẫn có thể qua mặt bằng cách lồng chữ OORR hoặc dùng toán tử ||.',
      };
    }

    const normalMatch = LAB_USERS_TABLE.find(
      (u) => u.username === effectivePrimary && u.password === effectiveSecondary
    );
    if (normalMatch) {
      return {
        tokens,
        rawQuery,
        sanitizedInput: effectivePrimary,
        columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
        rows: [
          {
            col1: normalMatch.id,
            col2: normalMatch.username,
            col3: normalMatch.displayName,
            col4: normalMatch.role,
          },
        ],
        status: 'success_normal',
        statusLabel: 'Đăng nhập hợp lệ',
        explanation: 'Thông tin đăng nhập khớp với tài khoản trong hệ thống.',
        loggedInUser: {
          username: normalMatch.username,
          displayName: normalMatch.displayName,
          role: normalMatch.role,
        },
      };
    }

    return {
      tokens,
      rawQuery,
      sanitizedInput: effectivePrimary,
      columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
      rows: [],
      status: 'no_match',
      statusLabel: 'Sai tên tài khoản hoặc mật khẩu',
      explanation: 'Câu lệnh SQL không trả về tài khoản nào khớp.',
    };
  }

  // Scenario: account_search ("3. Thử nghiệm tìm kiếm tài khoản")
  if (defenseMode === 'prepared') {
    const tokens: SqlToken[] = [
      { text: 'SELECT id, username, display_name, role FROM users WHERE username = ', kind: 'sql' },
      { text: '?', kind: 'param' },
      { text: `   /* Tham số gắn kết: [$1="${primaryInput}"] */`, kind: 'comment' },
    ];

    const cleaned = primaryInput.trim();
    const hasInjection = /'|UNION|SELECT|--|\bOR\b/i.test(primaryInput);
    const matched = LAB_USERS_TABLE.filter(
      (u) => cleaned !== '' && u.username.toLowerCase() === cleaned.toLowerCase()
    );

    return {
      tokens,
      rawQuery: 'SELECT id, username, display_name, role FROM users WHERE username = ?',
      sanitizedInput: primaryInput,
      columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
      rows: matched.map((u) => ({
        col1: u.id,
        col2: u.username,
        col3: u.displayName,
        col4: u.role,
      })),
      status: hasInjection ? 'blocked' : matched.length > 0 ? 'success_normal' : 'no_match',
      statusLabel: hasInjection
        ? 'Payload SQL Injection đã bị vô hiệu hóa'
        : matched.length > 0
          ? `Tìm thấy tài khoản ${matched[0].username}`
          : 'Không tìm thấy tài khoản phù hợp',
      explanation: hasInjection
        ? 'Nhờ sử dụng Prepared Statement (truy vấn có tham số), mọi ký tự đặc biệt (\', OR, UNION, --) đều được xử lý như giá trị chuỗi tìm kiếm thông thường.'
        : matched.length > 0
          ? 'Truy vấn tham số hóa chỉ trả về đúng thông tin công khai của tài khoản khớp tên.'
          : 'Không có tài khoản nào trùng khớp chính xác với tên đã nhập.',
    };
  }

  // Vulnerable or naive_filter account_search
  const rawQuery = `SELECT id, username, display_name, role FROM users WHERE username = '${effectivePrimary}'`;
  const tokens: SqlToken[] = [
    { text: 'SELECT id, username, display_name, role FROM users WHERE username = ', kind: 'sql' },
    ...tokenizeInjectedSegment(effectivePrimary),
  ];

  const normalized = effectivePrimary.trim();
  const hasTautology =
    /'\s*(OR|\|\|)\s*['"]?1['"]?\s*=\s*['"]?1/i.test(normalized) ||
    /'\s*(OR|\|\|)\s*true/i.test(normalized);
  const isUnionAttack =
    /'\s*UNION\s+SELECT/i.test(normalized) && /FROM\s+users/i.test(normalized);

  if (isUnionAttack) {
    return {
      tokens,
      rawQuery,
      sanitizedInput: effectivePrimary,
      columns: ['ID', 'Tên tài khoản', 'Email / Vai trò', 'Mật khẩu băm (rò rỉ)'],
      rows: LAB_USERS_TABLE.map((u) => ({
        col1: `USER#${u.id}`,
        col2: u.username,
        col3: `${u.email} (${u.role})`,
        col4: u.passwordHash,
        sensitive: true,
      })),
      status: 'exploited',
      statusLabel: 'Khai thác thành công — Rò rỉ toàn bộ bảng users qua UNION SELECT',
      explanation:
        defenseMode === 'naive_filter'
          ? 'Bộ lọc từ khóa thô sơ đã bị qua mặt bằng kỹ thuật lồng từ khóa (UNIUNIONON SESELECTLECT), nối thêm cột mật khẩu băm từ bảng users.'
          : 'Toán tử UNION SELECT ghép dữ liệu nhạy cảm (email, mật khẩu băm) từ bảng users vào kết quả tìm kiếm tài khoản.',
    };
  }

  if (hasTautology) {
    return {
      tokens,
      rawQuery,
      sanitizedInput: effectivePrimary,
      columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
      rows: LAB_USERS_TABLE.map((u) => ({
        col1: u.id,
        col2: u.username,
        col3: u.displayName,
        col4: u.role,
        sensitive: u.role === 'admin',
      })),
      status: 'exploited',
      statusLabel: 'Khai thác thành công — Đọc toàn bộ danh sách tài khoản',
      explanation:
        defenseMode === 'naive_filter'
          ? 'Kẻ tấn công vượt bộ lọc bằng OORR hoặc || khiến mệnh đề WHERE luôn đúng (TRUE) và trả về mọi tài khoản trong CSDL.'
          : "Dấu nháy đơn (') kết hợp biểu thức OR '1'='1' khiến điều kiện WHERE luôn đúng, làm lộ toàn bộ danh sách tài khoản kể cả admin.",
    };
  }

  if (
    defenseMode === 'naive_filter' &&
    primaryInput !== effectivePrimary &&
    /('|--|\bOR\b|UNION|SELECT)/i.test(primaryInput)
  ) {
    return {
      tokens,
      rawQuery,
      sanitizedInput: effectivePrimary,
      columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
      rows: [],
      status: 'blocked',
      statusLabel: 'Bị cắt bởi bộ lọc thô sơ (vẫn có thể qua mặt)',
      explanation:
        'Bộ lọc blacklist xóa từ khóa OR/UNION/SELECT một lượt nên payload cơ bản bị lỗi, nhưng vẫn có thể lách bằng OORR hoặc UNIUNIONON.',
    };
  }

  const matched = LAB_USERS_TABLE.filter(
    (u) => normalized !== '' && u.username.toLowerCase() === normalized.toLowerCase()
  );

  return {
    tokens,
    rawQuery,
    sanitizedInput: effectivePrimary,
    columns: ['ID', 'Tên tài khoản', 'Họ và tên', 'Vai trò'],
    rows: matched.map((u) => ({
      col1: u.id,
      col2: u.username,
      col3: u.displayName,
      col4: u.role,
    })),
    status: matched.length > 0 ? 'success_normal' : 'no_match',
    statusLabel:
      matched.length > 0
        ? `Tìm thấy tài khoản ${matched[0].username}`
        : 'Không tìm thấy tài khoản nào khớp',
    explanation:
      matched.length > 0
        ? 'Câu lệnh SQL tìm thấy đúng 1 tài khoản hợp lệ.'
        : 'Hãy thử nhập tên tài khoản mẫu (ví dụ: nguyen_nhai, admin) hoặc payload SQL Injection.',
  };
}
