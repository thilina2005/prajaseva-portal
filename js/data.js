// Initial Data Store for Prajaseva Padanama Accounting & Community System
// 100% Grounded in Official WhatsApp Financial Statement 01-01-2026 to 31-07-2026

const INITIAL_TRANSACTIONS = [
    // --- OPENING BALANCES ---
    {
        id: "tx-open-01",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-01-01",
        category: "OPENING_BALANCE",
        categoryName: "31-12-2025 දින අත ඉතිරිය",
        description: "31-12-2025 දින අත ඉතිරිය (Opening Cash)",
        amount: 100518.00
    },
    {
        id: "tx-open-02",
        type: "INCOME",
        fund: "MARANADHARA",
        date: "2026-01-01",
        category: "OPENING_BALANCE",
        categoryName: "31-12-2025 දින අත ඉතිරිය",
        description: "31-12-2025 දින අත ඉතිරිය (Opening Cash)",
        amount: 24063.00
    },

    // --- MEMBER FEES (PRAJASEVA) ---
    {
        id: "tx-mem-pj-prior",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-06-30",
        category: "MEMBER_FEES",
        categoryName: "සාමාජික මුදල්",
        description: "සාමාජික මුදල් (ජනවාරි - ජූනි එකතුව)",
        amount: 117650.00
    },
    {
        id: "tx-mem-pj-july",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-07-15",
        category: "MEMBER_FEES",
        categoryName: "සාමාජික මුදල්",
        description: "සාමාජික මුදල් ලැබීම් (ජූලි 1 සිට 31)",
        amount: 7200.00
    },

    // --- MEMBER FEES (MARANADHARA) ---
    {
        id: "tx-mem-mr-prior",
        type: "INCOME",
        fund: "MARANADHARA",
        date: "2026-06-30",
        category: "MEMBER_FEES",
        categoryName: "සාමාජික මුදල්",
        description: "මරණාධාර සාමාජික මුදල් (ජනවාරි - ජූනි එකතුව)",
        amount: 119500.00
    },
    {
        id: "tx-mem-mr-july",
        type: "INCOME",
        fund: "MARANADHARA",
        date: "2026-07-15",
        category: "MEMBER_FEES",
        categoryName: "සාමාජික මුදල්",
        description: "මරණාධාර සාමාජික මුදල් ලැබීම් (ජූලි 1 සිට 31)",
        amount: 6000.00
    },

    // --- OTHER RECEIPTS ---
    {
        id: "tx-inc-ditwa",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-03-10",
        category: "BANK_WITHDRAWAL",
        categoryName: "තැන්පතු ගැනීම් / DITWA DONATION",
        description: "තැන්පතු ගැනීම් / DITWA DONATION",
        amount: 325000.00
    },
    {
        id: "tx-inc-donation",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-05-15",
        category: "DONATION",
        categoryName: "පරිත්‍යාග - වෙසක්/මරණාධාර/පොසොන්/වෙනත්",
        description: "පරිත්‍යාග - වෙසක්/මරණාධාර/පොසොන්/වෙනත්",
        amount: 26800.00
    },
    {
        id: "tx-inc-ad",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-04-05",
        category: "ADVERTISEMENT",
        categoryName: "ප්‍රචාරක දැන්වීම් සඳහා ලැබීම්",
        description: "ප්‍රචාරක දැන්වීම් සඳහා ලැබීම්",
        amount: 40000.00
    },
    {
        id: "tx-inc-ny",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-04-12",
        category: "NEW_YEAR_INC",
        categoryName: "New Year Celebration Income",
        description: "New Year Celebration Income",
        amount: 205500.00
    },
    {
        id: "tx-inc-hopper",
        type: "INCOME",
        fund: "PRAJASEVA",
        date: "2026-05-24",
        category: "HOPPER_INC",
        categoryName: "Hopper's දන්සල සඳහා ලැබීම්",
        description: "Hopper's දන්සල සඳහා ලැබීම්",
        amount: 341500.00
    },

    // --- EXPENSES ---
    {
        id: "tx-exp-hall",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-02-10",
        category: "HALL_RENT",
        categoryName: "ශාලාව වෙන් කිරීම",
        description: "ශාලාව වෙන් කිරීම",
        amount: 15000.00
    },
    {
        id: "tx-exp-audit",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-02-20",
        category: "AUDIT_FEE",
        categoryName: "2025 - විගණන ගාස්තු",
        description: "2025 - විගණන ගාස්තු",
        amount: 15000.00
    },
    {
        id: "tx-exp-ent",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-03-05",
        category: "ENTERTAINMENT",
        categoryName: "සංග්‍රහ වියදම්",
        description: "සංග්‍රහ වියදම්",
        amount: 44040.00
    },
    {
        id: "tx-exp-hopper",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-05-25",
        category: "HOPPER_EXP",
        categoryName: "Hopper's දන්සල සඳහා වියදම්",
        description: "Hopper's දන්සල සඳහා වියදම්",
        amount: 206380.00
    },
    {
        id: "tx-exp-print",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-04-02",
        category: "PRINTING",
        categoryName: "මුද්‍රණ වියදම් (වාර්ෂික වාර්තා)",
        description: "මුද්‍රණ වියදම් (වාර්ෂික වාර්තා)",
        amount: 77780.00
    },
    {
        id: "tx-exp-vesak-july",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-07-08",
        category: "VESAK_EXP",
        categoryName: "වෙසක් උත්සවය සඳහා වියදම්",
        description: "වෙසක් උත්සවය සඳහා වියදම් (ජූලි ගෙවීම්)",
        amount: 25500.00
    },
    {
        id: "tx-exp-vandana",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-03-28",
        category: "VANDANA_EXP",
        categoryName: "Anuradhapura Vandana gamana - Expenses",
        description: "Anuradhapura Vandana gamana - Expenses",
        amount: 481000.00
    },
    {
        id: "tx-exp-scholarship",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-01-20",
        category: "SCHOLARSHIP",
        categoryName: "ශිෂ්‍යත්ව ප්‍රදාන",
        description: "ශිෂ්‍යත්ව ප්‍රදාන",
        amount: 50000.00
    },
    {
        id: "tx-exp-raffle",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-04-10",
        category: "RAFFLE_EXP",
        categoryName: "Gas Tank for Raffle draw",
        description: "Gas Tank for Raffle draw",
        amount: 23000.00
    },
    {
        id: "tx-exp-ny",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-04-14",
        category: "NEW_YEAR_EXP",
        categoryName: "New Year Celebration Expenses",
        description: "New Year Celebration Expenses",
        amount: 160034.00
    },
    {
        id: "tx-exp-labour",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-04-18",
        category: "LABOUR_COST",
        categoryName: "කම්කරු කුලී (බැනර්/සැරසිලි/වෙනත්)",
        description: "කම්කරු කුලී (බැනර්/සැරසිලි/වෙනත්)",
        amount: 14000.00
    },
    {
        id: "tx-exp-fn-prior",
        type: "EXPENSE",
        fund: "MARANADHARA",
        date: "2026-05-10",
        category: "FUNERAL_AID",
        categoryName: "අවමංගල්‍යාධාර ගෙවීම්",
        description: "අවමංගල්‍යාධාර ගෙවීම් (ජනවාරි - ජූනි)",
        amount: 55000.00
    },
    {
        id: "tx-exp-fn-july",
        type: "EXPENSE",
        fund: "MARANADHARA",
        date: "2026-07-20",
        category: "FUNERAL_AID",
        categoryName: "අවමංගල්‍යාධාර ගෙවීම්",
        description: "අවමංගල්‍යාධාර ගෙවීම් (ජූලි 1 සිට 31)",
        amount: 30000.00
    },
    {
        id: "tx-exp-bank-july",
        type: "EXPENSE",
        fund: "PRAJASEVA",
        date: "2026-07-28",
        category: "BANK_DEPOSIT",
        categoryName: "කොමර්ෂල් බැංකුව ඉතිරීම් / ජා.ඉ.බැ",
        description: "කොමර්ෂල් බැංකුව ඉතිරීම් / ජා.ඉ.බැ (ජූලි තැන්පතු)",
        amount: 30000.00
    }
];

const INITIAL_BANK_ACCOUNTS = [
    {
        id: "bank-001",
        bankName: "(ස්ථාවර) කොමර්ෂල් බැංකුව 3200044292",
        accNumber: "3200044292",
        accType: "FD",
        fund: "MARANADHARA",
        maturityDate: "2026-11-15",
        balance: 280115.00
    },
    {
        id: "bank-002",
        bankName: "(ස්ථාවර) කොමර්ෂල් බැංකුව 3200045714",
        accNumber: "3200045714",
        accType: "FD",
        fund: "MARANADHARA",
        maturityDate: "2026-12-20",
        balance: 494728.00
    },
    {
        id: "bank-003",
        bankName: "කල්පිරීම - 18-07-2027 (ජා.ඉ.බැ.) CG 140241",
        accNumber: "CG 140241",
        accType: "FD",
        fund: "PRAJASEVA",
        maturityDate: "2027-07-18",
        balance: 300000.00
    },
    {
        id: "bank-004",
        bankName: "(ඉතිරිකිරීම්) කොමර්ෂල් බැංකුව 31-07-2026",
        accNumber: "COM-SAVINGS",
        accType: "SAVINGS",
        fund: "BOTH",
        prajasevaShare: 80617.00,
        maranadharaShare: 40416.00,
        balance: 121033.00
    },
    {
        id: "bank-005",
        bankName: "ඉතිරි කිරීමේ බැංකුව 31-07-2026",
        accNumber: "NSB-SAVINGS",
        accType: "SAVINGS",
        fund: "PRAJASEVA",
        balance: 51728.00
    }
];

const INITIAL_MEMBERS = [
    {
        id: "mem-001",
        code: "MEM-001",
        name: "කේ. ඒ. ජයන්ත පෙරේරා",
        nic: "681245678V",
        profession: "ව්‍යාපාරික (Business Owner)",
        bloodGroup: "O+",
        birthday: "1968-07-24",
        address: "නො. 12, මහවත්ත පාර, එක්වත්ත",
        phone: "0771234567",
        spouse: "සුමනා පෙරේරා",
        children: [
            { name: "දිල්ශාන් පෙරේරා", birthday: "2002-07-15" }
        ],
        annualFee: 2400,
        lastPaidYear: "2026"
    },
    {
        id: "mem-002",
        code: "MEM-002",
        name: "එම්. ඩබ්. සුනිල් ශාන්ත",
        nic: "721456982V",
        profession: "ගුරු සේවය (Teacher)",
        bloodGroup: "A+",
        birthday: "1972-07-18",
        address: "නො. 45, එක්වත්ත පාර, මහවත්ත",
        phone: "0772345678",
        spouse: "නිල්මිණි ශාන්ත",
        children: [
            { name: "කවිඳු ශාන්ත", birthday: "2005-11-10" }
        ],
        annualFee: 2400,
        lastPaidYear: "2026"
    },
    {
        id: "mem-003",
        code: "MEM-003",
        name: "කේ. ඒ. ලාල් දිසානායක",
        nic: "651890234V",
        profession: "විශ්‍රාමික රාජ්‍ය නිලධාරී (Retd. Gov Officer)",
        bloodGroup: "B+",
        birthday: "1965-07-05",
        address: "නො. 88, ප්‍රජා මාවත, එක්වත්ත",
        phone: "0773456789",
        spouse: "කමලා දිසානායක",
        children: [],
        annualFee: 2400,
        lastPaidYear: "2026"
    },
    {
        id: "mem-004",
        code: "MEM-004",
        name: "පී. බී. ගුණවර්ධන",
        nic: "782345671V",
        profession: "ඉංජිනේරු (Engineer)",
        bloodGroup: "AB+",
        birthday: "1978-09-14",
        address: "නො. 102, මහවත්ත පාර",
        phone: "0714567890",
        spouse: "ශිරාණි ගුණවර්ධන",
        children: [],
        annualFee: 2400,
        lastPaidYear: "2025"
    }
];

const INITIAL_COMMITTEE = [
    {
        id: "com-01",
        memberCode: "MEM-001",
        name: "කේ. ඒ. ජයන්ත පෙරේරා",
        positionSi: "සභාපති (President)",
        positionEn: "President",
        roleCategory: "EXECUTIVE",
        photoImg: "",
        phone: "0771234567",
        area: "එක්වත්ත ප්‍රදේශය"
    },
    {
        id: "com-02",
        memberCode: "MEM-002",
        name: "එම්. ඩබ්. සුනිල් ශාන්ත",
        positionSi: "ලේකම් (Secretary)",
        positionEn: "Secretary",
        roleCategory: "EXECUTIVE",
        photoImg: "",
        phone: "0772345678",
        area: "මහවත්ත ප්‍රදේශය"
    },
    {
        id: "com-03",
        memberCode: "MEM-003",
        name: "කේ. ඒ. ලාල් දිසානායක",
        positionSi: "භාණ්ඩාගාරික (Treasurer)",
        positionEn: "Treasurer",
        roleCategory: "EXECUTIVE",
        photoImg: "",
        phone: "0773456789",
        area: "එක්වත්ත ප්‍රදේශය"
    },
    {
        id: "com-04",
        memberCode: "MEM-004",
        name: "පී. බී. ගුණවර්ධන",
        positionSi: "කාරක සභික (Committee Member)",
        positionEn: "Committee Member",
        roleCategory: "COMMITTEE",
        photoImg: "",
        phone: "0714567890",
        area: "මහවත්ත ප්‍රදේශය"
    },
    {
        id: "com-05",
        memberCode: "",
        name: "එස්. ඒ. මාලිනී පෙරේරා",
        positionSi: "කාරක සභික (Committee Member)",
        positionEn: "Committee Member",
        roleCategory: "COMMITTEE",
        photoImg: "",
        phone: "0755678901",
        area: "එක්වත්ත ප්‍රදේශය"
    }
];

const INITIAL_EQUIPMENT = [
    {
        id: "ast-01",
        itemName: "20x40 මාර්කී කූඩාරම් (Marquee Tent Set)",
        category: "TENT",
        totalQty: 2,
        purchaseDate: "2024-03-15",
        estimatedValue: 450000.00,
        conditionLocation: "යහපත් තත්ත්වයේ (පොදු ගබඩාව)"
    },
    {
        id: "ast-02",
        itemName: "ප්ලාස්ටික් පුටු (Plastic Arm Chairs)",
        category: "FURNITURE",
        totalQty: 250,
        purchaseDate: "2023-11-20",
        estimatedValue: 375000.00,
        conditionLocation: "යහපත් තත්ත්වයේ (පොදු ශාලාව)"
    },
    {
        id: "ast-03",
        itemName: "ශබ්ද විකාශන සහ ඇම්ප්ලිෆයර් පද්ධතිය (Sound System)",
        category: "ELECTRONICS",
        totalQty: 1,
        purchaseDate: "2025-01-10",
        estimatedValue: 180000.00,
        conditionLocation: "ක්‍රියාකාරී (ගබඩා කාමරය)"
    },
    {
        id: "ast-04",
        itemName: "පොදු පිසින සෙම්බු, තාච්චි සහ විශාල සැළි (Cooking Utensils)",
        category: "KITCHENWARE",
        totalQty: 18,
        purchaseDate: "2022-08-05",
        estimatedValue: 125000.00,
        conditionLocation: "යහපත් තත්ත්වයේ (දන්සල් ගබඩාව)"
    },
    {
        id: "ast-05",
        itemName: "කාර්යාලීය ලී මේස සහ අල්මාරි (Office Desks & Cupboards)",
        category: "OFFICE",
        totalQty: 3,
        purchaseDate: "2021-05-12",
        estimatedValue: 85000.00,
        conditionLocation: "පොදු කාර්යාලය"
    }
];

const INITIAL_FUNERAL_CLAIMS = [
    {
        id: "fn-001",
        claimNo: "FA-2026-01",
        memberCode: "MEM-002",
        memberName: "එම්. ඩබ්. සුනිල් ශාන්ත",
        deceasedRelation: "මෑණියන් (Mother)",
        payoutAmount: 30000.00,
        claimDate: "2026-07-20",
        voucherNo: "V-901",
        status: "APPROVED"
    }
];

const INITIAL_EVENTS = [
    {
        id: "ev-001",
        title: "2026 වාර්ෂික වෙසක්/පොසොන් ආප්ප දන්සල",
        date: "2026-05-24",
        description: "එක්වත්ත මහවත්ත ප්‍රජාසේවා පදනම මගින් 15 වෙනි වරටත් සංවිධානය කරන ලද මහා ආප්ප දන්සල. ප්‍රදේශවාසීන් සහ මඟතොට පිරිස 3,500 කට ආසන්න ප්‍රමාණයකට සාර්ථකව සංග්‍රහ කරන ලදී.",
        images: ["images/dansala.jpg", "images/hero.jpg"]
    },
    {
        id: "ev-002",
        title: "2026 වාර්ෂික අලුත් අවුරුදු කෙළි මංගල්‍යය",
        date: "2026-04-12",
        description: "ගම් ප්‍රදේශයේ දූ දරුවන් සහ ප්‍රදේශවාසීන් උදෙසා පැවැත්වූ සුරම්‍ය අලුත් අවුරුදු උත්සවය. ජයග්‍රාහකයින් සඳහා වටිනා තෑගි භාණ්ඩ සහ සහතික පත් ප්‍රදානය කරන ලදී.",
        images: ["images/newyear.jpg", "images/hero.jpg"]
    },
    {
        id: "ev-003",
        title: "2026 අනුරාධපුර පූජා නගර වාර්ෂික වන්දනා ගමන",
        date: "2026-02-18",
        description: "ප්‍රජාසේවා පදනමේ ජ්‍යෙෂ්ඨ සාමාජිකයින් සහ පවුල්වල පිරිස උදෙසා සංවිධානය කරන ලද වාර්ෂික අනුරාධපුර අටමස්ථාන වන්දනා ගමන.",
        images: ["images/hero.jpg", "images/dansala.jpg"]
    }
];

const CATEGORIES = {
    INCOME: [
        { code: "MEMBER_FEES", name: "සාමාජික මුදල් (Annual Member Fees)" },
        { code: "NEW_YEAR_INC", name: "අලුත් අවුරුදු උත්සව ලැබීම් (New Year Event)" },
        { code: "HOPPER_INC", name: "දන්සල් ලැබීම් & ආධාර (Dansala Fund)" },
        { code: "DONATION", name: "පොදු පරිත්‍යාග & ආධාර (Public Donations)" },
        { code: "BANK_WITHDRAWAL", name: "තැන්පතු ගැනීම් / DITWA DONATION" },
        { code: "ADVERTISEMENT", name: "ප්‍රචාරක දැන්වීම් සඳහා ලැබීම්" },
        { code: "OTHER_INCOME", name: "වෙනත් ලැබීම් (Other Income)" }
    ],
    EXPENSE: [
        { code: "FUNERAL_AID", name: "අවමංගල්‍යාධාර ගෙවීම් (Funeral Aid)" },
        { code: "NEW_YEAR_EXP", name: "අලුත් අවුරුදු උත්සව ගෙවීම් (New Year Expenses)" },
        { code: "HOPPER_EXP", name: "දන්සල් ගෙවීම් (Dansala Expenses)" },
        { code: "VANDANA_EXP", name: "වන්දනා ගමන් වියදම් (Pilgrimage Expenses)" },
        { code: "VESAK_EXP", name: "වෙසක් උත්සව වියදම්" },
        { code: "PRINTING", name: "මුද්‍රණ වියදම් (වාර්ෂික වාර්තා)" },
        { code: "AUDIT_FEE", name: "විගණන ගාස්තු" },
        { code: "SCHOLARSHIP", name: "ශිෂ්‍යත්ව ප්‍රදාන" },
        { code: "LABOUR_COST", name: "කම්කරු කුලී (බැනර්/සැරසිලි)" },
        { code: "BANK_DEPOSIT", name: "කොමර්ෂල් බැංකුව ඉතිරීම් / ජා.ඉ.බැ" },
        { code: "OTHER_EXPENSE", name: "වෙනත් ගෙවීම් (Other Expenses)" }
    ]
};
