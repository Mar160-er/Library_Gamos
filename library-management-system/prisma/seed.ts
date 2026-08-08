import 'dotenv/config'
import { PrismaClient, UserRole, TransactionStatus, NotificationType } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { addDays } from 'date-fns'

// Prisma v7 requires a driver adapter for SQLite
const dbUrl = process.env.DATABASE_URL ?? 'file:./dev.db'
const adapter = new PrismaBetterSqlite3({ url: dbUrl })
const prisma = new PrismaClient({ adapter })

// ─── Helpers ─────────────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  return addDays(new Date(), -n)
}

function daysFromNow(n: number): Date {
  return addDays(new Date(), n)
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱  Seeding database…')

  // ── 1. Shelf Locations ──────────────────────────────────────────────────────
  // Sections A–C, rows 1–3, shelves 1–4, positions 1–8
  const shelfData = [
    { section: 'A', row: 1, shelf: 1, position: 1, label: 'A-1-1-1' },
    { section: 'A', row: 1, shelf: 1, position: 2, label: 'A-1-1-2' },
    { section: 'A', row: 1, shelf: 2, position: 1, label: 'A-1-2-1' },
    { section: 'A', row: 2, shelf: 1, position: 3, label: 'A-2-1-3' },
    { section: 'A', row: 2, shelf: 2, position: 4, label: 'A-2-2-4' },
    { section: 'B', row: 1, shelf: 1, position: 1, label: 'B-1-1-1' },
    { section: 'B', row: 1, shelf: 2, position: 2, label: 'B-1-2-2' },
    { section: 'B', row: 2, shelf: 3, position: 5, label: 'B-2-3-5' },
    { section: 'B', row: 3, shelf: 4, position: 6, label: 'B-3-4-6' },
    { section: 'C', row: 1, shelf: 1, position: 7, label: 'C-1-1-7' },
    { section: 'C', row: 2, shelf: 2, position: 8, label: 'C-2-2-8' },
    { section: 'C', row: 3, shelf: 3, position: 2, label: 'C-3-3-2' },
  ]

  const shelves: { id: number }[] = []
  for (const s of shelfData) {
    const shelf = await prisma.shelfLocation.upsert({
      where: { id: shelves.length + 1 },
      update: {},
      create: s,
    })
    shelves.push(shelf)
  }

  // ── 2. Books (≥ 10, ≥ 5 categories) ────────────────────────────────────────
  const bookData = [
    // Fiction
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '978-0-7432-7356-5',
      category: 'Fiction',
      publisher: 'Scribner',
      yearPublished: 1925,
      description: 'A story of the fabulously wealthy Jay Gatsby and his love for Daisy Buchanan.',
      totalCopies: 3,
      availableCopies: 2,
      shelfLocationId: shelves[0].id,
    },
    {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '978-0-06-112008-4',
      category: 'Fiction',
      publisher: 'HarperCollins',
      yearPublished: 1960,
      description: 'A gripping, heart-wrenching, and wholly remarkable tale of coming-of-age in a South poisoned by virulent prejudice.',
      totalCopies: 4,
      availableCopies: 3,
      shelfLocationId: shelves[1].id,
    },
    {
      title: '1984',
      author: 'George Orwell',
      isbn: '978-0-452-28423-4',
      category: 'Fiction',
      publisher: 'Signet Classic',
      yearPublished: 1949,
      description: 'A dystopian novel set in a totalitarian society ruled by Big Brother.',
      totalCopies: 5,
      availableCopies: 4,
      shelfLocationId: shelves[2].id,
    },
    // Science
    {
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      isbn: '978-0-553-38016-3',
      category: 'Science',
      publisher: 'Bantam Books',
      yearPublished: 1988,
      description: 'Hawking examines the history of astronomy and modern physics, covering topics such as space, time, the Big Bang, black holes, and the theory of relativity.',
      totalCopies: 3,
      availableCopies: 2,
      shelfLocationId: shelves[3].id,
    },
    {
      title: 'The Selfish Gene',
      author: 'Richard Dawkins',
      isbn: '978-0-19-857519-1',
      category: 'Science',
      publisher: 'Oxford University Press',
      yearPublished: 1976,
      description: 'A book on evolution by biologist Richard Dawkins, arguing that natural selection takes place at the gene level.',
      totalCopies: 2,
      availableCopies: 2,
      shelfLocationId: shelves[4].id,
    },
    // History
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      isbn: '978-0-06-231609-7',
      category: 'History',
      publisher: 'Harper',
      yearPublished: 2015,
      description: 'A survey of the history of humankind from the Stone Age to the present.',
      totalCopies: 4,
      availableCopies: 3,
      shelfLocationId: shelves[5].id,
    },
    {
      title: 'The Diary of a Young Girl',
      author: 'Anne Frank',
      isbn: '978-0-553-57712-5',
      category: 'History',
      publisher: 'Bantam Books',
      yearPublished: 1947,
      description: 'The wartime diary of Anne Frank, a Jewish girl who hid with her family in Nazi-occupied Amsterdam.',
      totalCopies: 3,
      availableCopies: 3,
      shelfLocationId: shelves[6].id,
    },
    // Technology
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0-13-235088-4',
      category: 'Technology',
      publisher: 'Prentice Hall',
      yearPublished: 2008,
      description: 'A handbook of agile software craftsmanship, presenting principles, patterns, and practices of writing clean code.',
      totalCopies: 3,
      availableCopies: 2,
      shelfLocationId: shelves[7].id,
    },
    {
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt, David Thomas',
      isbn: '978-0-13-595705-9',
      category: 'Technology',
      publisher: 'Addison-Wesley',
      yearPublished: 2019,
      description: 'A guide to best practices in software development, covering topics from personal responsibility to career development.',
      totalCopies: 2,
      availableCopies: 1,
      shelfLocationId: shelves[8].id,
    },
    // Philosophy
    {
      title: 'Meditations',
      author: 'Marcus Aurelius',
      isbn: '978-0-14-044140-6',
      category: 'Philosophy',
      publisher: 'Penguin Classics',
      yearPublished: 180,
      description: 'A series of personal writings by the Roman Emperor Marcus Aurelius, exploring Stoic philosophy.',
      totalCopies: 2,
      availableCopies: 2,
      shelfLocationId: shelves[9].id,
    },
    {
      title: 'Thus Spoke Zarathustra',
      author: 'Friedrich Nietzsche',
      isbn: '978-0-14-044118-5',
      category: 'Philosophy',
      publisher: 'Penguin Classics',
      yearPublished: 1883,
      description: "A philosophical novel in which Nietzsche presents his concept of the Übermensch and the will to power.",
      totalCopies: 2,
      availableCopies: 2,
      shelfLocationId: shelves[10].id,
    },
    // Self-Help
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      isbn: '978-0-73-521129-2',
      category: 'Self-Help',
      publisher: 'Avery',
      yearPublished: 2018,
      description: 'An easy and proven way to build good habits and break bad ones.',
      totalCopies: 5,
      availableCopies: 4,
      shelfLocationId: shelves[11].id,
    },
  ]

  const books: { id: number }[] = []
  for (const b of bookData) {
    const book = await prisma.book.create({ data: b })
    books.push(book)
  }

  // ── 3. Users (1 ADMIN, 1 STAFF, 3+ MEMBERs) ─────────────────────────────────
  const adminUser = await prisma.user.create({
    data: {
      firstName: 'Eleanor',
      lastName: 'Whitmore',
      email: 'eleanor.whitmore@hearthside.lib',
      studentId: 'EMP-0001',
      phone: '+1-555-100-0001',
      address: '12 Oak Lane, Springfield, IL 62701',
      role: UserRole.ADMIN,
      isActive: true,
    },
  })

  const staffUser = await prisma.user.create({
    data: {
      firstName: 'Marcus',
      lastName: 'Chen',
      email: 'marcus.chen@hearthside.lib',
      studentId: 'EMP-0002',
      phone: '+1-555-100-0002',
      address: '34 Maple Drive, Springfield, IL 62702',
      role: UserRole.STAFF,
      isActive: true,
    },
  })

  const member1 = await prisma.user.create({
    data: {
      firstName: 'Sofia',
      lastName: 'Ramirez',
      email: 'sofia.ramirez@university.edu',
      studentId: 'STU-20240001',
      phone: '+1-555-200-0001',
      address: '101 Elm Street, Springfield, IL 62703',
      role: UserRole.MEMBER,
      isActive: true,
    },
  })

  const member2 = await prisma.user.create({
    data: {
      firstName: 'James',
      lastName: 'Okafor',
      email: 'james.okafor@university.edu',
      studentId: 'STU-20240002',
      phone: '+1-555-200-0002',
      address: '202 Pine Avenue, Springfield, IL 62704',
      role: UserRole.MEMBER,
      isActive: true,
    },
  })

  const member3 = await prisma.user.create({
    data: {
      firstName: 'Yuki',
      lastName: 'Tanaka',
      email: 'yuki.tanaka@university.edu',
      studentId: 'STU-20240003',
      phone: '+1-555-200-0003',
      address: '303 Cedar Boulevard, Springfield, IL 62705',
      role: UserRole.MEMBER,
      isActive: true,
    },
  })

  const member4 = await prisma.user.create({
    data: {
      firstName: 'Oliver',
      lastName: 'Bennett',
      email: 'oliver.bennett@university.edu',
      studentId: 'STU-20240004',
      phone: '+1-555-200-0004',
      address: '404 Birch Court, Springfield, IL 62706',
      role: UserRole.MEMBER,
      isActive: true,
    },
  })

  // ── 4. Borrow Transactions (≥ 15, all statuses) ──────────────────────────────
  //
  // Statuses to cover:
  //   PENDING, APPROVED, BORROWED, RETURNED, OVERDUE, REJECTED, CANCELLED

  // --- PENDING (2) ---
  const tx1 = await prisma.borrowTransaction.create({
    data: {
      userId: member1.id,
      bookId: books[0].id,   // The Great Gatsby
      status: TransactionStatus.PENDING,
      requestedAt: daysAgo(1),
    },
  })

  const tx2 = await prisma.borrowTransaction.create({
    data: {
      userId: member2.id,
      bookId: books[3].id,   // A Brief History of Time
      status: TransactionStatus.PENDING,
      requestedAt: daysAgo(2),
    },
  })

  // --- APPROVED (2) ---
  const tx3 = await prisma.borrowTransaction.create({
    data: {
      userId: member3.id,
      bookId: books[1].id,   // To Kill a Mockingbird
      status: TransactionStatus.APPROVED,
      requestedAt: daysAgo(5),
      approvedAt: daysAgo(4),
    },
  })

  const tx4 = await prisma.borrowTransaction.create({
    data: {
      userId: member4.id,
      bookId: books[7].id,   // Clean Code
      status: TransactionStatus.APPROVED,
      requestedAt: daysAgo(3),
      approvedAt: daysAgo(2),
    },
  })

  // --- BORROWED (3) ---
  const tx5 = await prisma.borrowTransaction.create({
    data: {
      userId: member1.id,
      bookId: books[5].id,   // Sapiens
      status: TransactionStatus.BORROWED,
      requestedAt: daysAgo(20),
      approvedAt: daysAgo(19),
      borrowedAt: daysAgo(18),
      dueDate: daysFromNow(10),
    },
  })

  const tx6 = await prisma.borrowTransaction.create({
    data: {
      userId: member2.id,
      bookId: books[8].id,   // The Pragmatic Programmer
      status: TransactionStatus.BORROWED,
      requestedAt: daysAgo(15),
      approvedAt: daysAgo(14),
      borrowedAt: daysAgo(13),
      dueDate: daysFromNow(1),
    },
  })

  const tx7 = await prisma.borrowTransaction.create({
    data: {
      userId: member3.id,
      bookId: books[11].id,  // Atomic Habits
      status: TransactionStatus.BORROWED,
      requestedAt: daysAgo(10),
      approvedAt: daysAgo(9),
      borrowedAt: daysAgo(8),
      dueDate: daysFromNow(6),
    },
  })

  // --- RETURNED (3) ---
  const tx8 = await prisma.borrowTransaction.create({
    data: {
      userId: member4.id,
      bookId: books[9].id,   // Meditations
      status: TransactionStatus.RETURNED,
      requestedAt: daysAgo(40),
      approvedAt: daysAgo(39),
      borrowedAt: daysAgo(38),
      dueDate: daysAgo(24),
      returnedAt: daysAgo(26),  // returned 2 days early → no fine
      fineAmount: 0,
      finePaid: false,
    },
  })

  const tx9 = await prisma.borrowTransaction.create({
    data: {
      userId: member1.id,
      bookId: books[2].id,   // 1984
      status: TransactionStatus.RETURNED,
      requestedAt: daysAgo(60),
      approvedAt: daysAgo(59),
      borrowedAt: daysAgo(58),
      dueDate: daysAgo(44),
      returnedAt: daysAgo(40),  // returned 4 days late → fine = ceil(4 - 2/24) * 5 = 4*5=20
      fineAmount: 20.0,
      finePaid: true,
    },
  })

  const tx10 = await prisma.borrowTransaction.create({
    data: {
      userId: member2.id,
      bookId: books[6].id,   // Diary of a Young Girl
      status: TransactionStatus.RETURNED,
      requestedAt: daysAgo(35),
      approvedAt: daysAgo(34),
      borrowedAt: daysAgo(33),
      dueDate: daysAgo(19),
      returnedAt: daysAgo(18),  // 1 day late → fine = ceil(1 day - 2h) * 5 = 1*5 = 5
      fineAmount: 5.0,
      finePaid: false,
    },
  })

  // --- OVERDUE (2) ---
  const tx11 = await prisma.borrowTransaction.create({
    data: {
      userId: member3.id,
      bookId: books[4].id,   // The Selfish Gene
      status: TransactionStatus.OVERDUE,
      requestedAt: daysAgo(40),
      approvedAt: daysAgo(39),
      borrowedAt: daysAgo(38),
      dueDate: daysAgo(24),
      fineAmount: 25.0,     // 5 days overdue (after grace) × $5
      finePaid: false,
    },
  })

  const tx12 = await prisma.borrowTransaction.create({
    data: {
      userId: member4.id,
      bookId: books[10].id,  // Thus Spoke Zarathustra
      status: TransactionStatus.OVERDUE,
      requestedAt: daysAgo(50),
      approvedAt: daysAgo(49),
      borrowedAt: daysAgo(48),
      dueDate: daysAgo(34),
      fineAmount: 50.0,     // 10 days overdue × $5
      finePaid: false,
    },
  })

  // --- REJECTED (2) ---
  const tx13 = await prisma.borrowTransaction.create({
    data: {
      userId: member1.id,
      bookId: books[8].id,   // Pragmatic Programmer (different copy attempted)
      status: TransactionStatus.REJECTED,
      requestedAt: daysAgo(7),
      adminNotes: 'All copies currently checked out.',
    },
  })

  const tx14 = await prisma.borrowTransaction.create({
    data: {
      userId: member3.id,
      bookId: books[9].id,   // Meditations
      status: TransactionStatus.REJECTED,
      requestedAt: daysAgo(12),
      adminNotes: 'User has unpaid fines over $50. Please clear balance first.',
    },
  })

  // --- CANCELLED (2) ---
  const tx15 = await prisma.borrowTransaction.create({
    data: {
      userId: member2.id,
      bookId: books[5].id,   // Sapiens (different request, cancelled)
      status: TransactionStatus.CANCELLED,
      requestedAt: daysAgo(25),
      adminNotes: 'Cancelled by member before approval.',
    },
  })

  const tx16 = await prisma.borrowTransaction.create({
    data: {
      userId: member4.id,
      bookId: books[11].id,  // Atomic Habits
      status: TransactionStatus.CANCELLED,
      requestedAt: daysAgo(30),
      adminNotes: 'No longer needed.',
    },
  })

  // ── 5. Notifications ──────────────────────────────────────────────────────────
  // NEW_REQUEST → notify admin/staff for every PENDING transaction
  await prisma.notification.createMany({
    data: [
      // tx1 — PENDING for Sofia (book: The Great Gatsby)
      {
        userId: adminUser.id,
        type: NotificationType.NEW_REQUEST,
        title: 'New Borrow Request',
        message: 'Sofia Ramirez has requested "The Great Gatsby".',
        metadata: JSON.stringify({ transactionId: tx1.id, bookId: books[0].id }),
        isRead: false,
      },
      {
        userId: staffUser.id,
        type: NotificationType.NEW_REQUEST,
        title: 'New Borrow Request',
        message: 'Sofia Ramirez has requested "The Great Gatsby".',
        metadata: JSON.stringify({ transactionId: tx1.id, bookId: books[0].id }),
        isRead: false,
      },
      // tx2 — PENDING for James (book: A Brief History of Time)
      {
        userId: adminUser.id,
        type: NotificationType.NEW_REQUEST,
        title: 'New Borrow Request',
        message: 'James Okafor has requested "A Brief History of Time".',
        metadata: JSON.stringify({ transactionId: tx2.id, bookId: books[3].id }),
        isRead: false,
      },
      {
        userId: staffUser.id,
        type: NotificationType.NEW_REQUEST,
        title: 'New Borrow Request',
        message: 'James Okafor has requested "A Brief History of Time".',
        metadata: JSON.stringify({ transactionId: tx2.id, bookId: books[3].id }),
        isRead: true,
      },
      // tx3 — APPROVED for Yuki (To Kill a Mockingbird)
      {
        userId: member3.id,
        type: NotificationType.REQUEST_APPROVED,
        title: 'Request Approved',
        message: 'Your request for "To Kill a Mockingbird" has been approved. Please collect it within 3 days.',
        metadata: JSON.stringify({ transactionId: tx3.id, bookId: books[1].id }),
        isRead: false,
      },
      // tx4 — APPROVED for Oliver (Clean Code)
      {
        userId: member4.id,
        type: NotificationType.REQUEST_APPROVED,
        title: 'Request Approved',
        message: 'Your request for "Clean Code" has been approved. Please collect it within 3 days.',
        metadata: JSON.stringify({ transactionId: tx4.id, bookId: books[7].id }),
        isRead: true,
      },
      // tx5, tx6, tx7 — BORROWED notifications
      {
        userId: member1.id,
        type: NotificationType.BOOK_BORROWED,
        title: 'Book Borrowed',
        message: 'You have borrowed "Sapiens". Due date: in 10 days.',
        metadata: JSON.stringify({ transactionId: tx5.id, bookId: books[5].id }),
        isRead: true,
      },
      {
        userId: member2.id,
        type: NotificationType.BOOK_BORROWED,
        title: 'Book Borrowed',
        message: 'You have borrowed "The Pragmatic Programmer". Due date: tomorrow.',
        metadata: JSON.stringify({ transactionId: tx6.id, bookId: books[8].id }),
        isRead: false,
      },
      {
        userId: member3.id,
        type: NotificationType.BOOK_BORROWED,
        title: 'Book Borrowed',
        message: 'You have borrowed "Atomic Habits". Due date: in 6 days.',
        metadata: JSON.stringify({ transactionId: tx7.id, bookId: books[11].id }),
        isRead: false,
      },
      // Return reminder for James (tx6 due soon)
      {
        userId: member2.id,
        type: NotificationType.RETURN_REMINDER,
        title: 'Return Reminder',
        message: '"The Pragmatic Programmer" is due tomorrow. Please return it on time.',
        metadata: JSON.stringify({ transactionId: tx6.id, bookId: books[8].id }),
        isRead: false,
      },
      // tx8, tx9, tx10 — RETURNED notifications
      {
        userId: member4.id,
        type: NotificationType.BOOK_RETURNED,
        title: 'Book Returned',
        message: 'You have successfully returned "Meditations". No fine assessed.',
        metadata: JSON.stringify({ transactionId: tx8.id, bookId: books[9].id }),
        isRead: true,
      },
      {
        userId: member1.id,
        type: NotificationType.BOOK_RETURNED,
        title: 'Book Returned',
        message: 'You have returned "1984". A fine of $20.00 was assessed and has been paid.',
        metadata: JSON.stringify({ transactionId: tx9.id, bookId: books[2].id }),
        isRead: true,
      },
      {
        userId: member1.id,
        type: NotificationType.FINE_ASSESSED,
        title: 'Fine Assessed',
        message: 'A fine of $20.00 was assessed for the late return of "1984".',
        metadata: JSON.stringify({ transactionId: tx9.id, bookId: books[2].id }),
        isRead: true,
      },
      {
        userId: member2.id,
        type: NotificationType.BOOK_RETURNED,
        title: 'Book Returned',
        message: 'You have returned "The Diary of a Young Girl". A fine of $5.00 was assessed.',
        metadata: JSON.stringify({ transactionId: tx10.id, bookId: books[6].id }),
        isRead: false,
      },
      {
        userId: member2.id,
        type: NotificationType.FINE_ASSESSED,
        title: 'Fine Assessed',
        message: 'A fine of $5.00 has been assessed for the late return of "The Diary of a Young Girl".',
        metadata: JSON.stringify({ transactionId: tx10.id, bookId: books[6].id }),
        isRead: false,
      },
      // tx11, tx12 — OVERDUE notifications
      {
        userId: member3.id,
        type: NotificationType.OVERDUE_DETECTED,
        title: 'Book Overdue',
        message: '"The Selfish Gene" is overdue. Current fine: $25.00. Please return it immediately.',
        metadata: JSON.stringify({ transactionId: tx11.id, bookId: books[4].id }),
        isRead: false,
      },
      {
        userId: adminUser.id,
        type: NotificationType.OVERDUE_DETECTED,
        title: 'Overdue Book Detected',
        message: 'Yuki Tanaka has an overdue book: "The Selfish Gene". Fine: $25.00.',
        metadata: JSON.stringify({ transactionId: tx11.id, bookId: books[4].id }),
        isRead: false,
      },
      {
        userId: member4.id,
        type: NotificationType.OVERDUE_DETECTED,
        title: 'Book Overdue',
        message: '"Thus Spoke Zarathustra" is overdue. Current fine: $50.00. Please return it immediately.',
        metadata: JSON.stringify({ transactionId: tx12.id, bookId: books[10].id }),
        isRead: false,
      },
      {
        userId: adminUser.id,
        type: NotificationType.OVERDUE_DETECTED,
        title: 'Overdue Book Detected',
        message: 'Oliver Bennett has an overdue book: "Thus Spoke Zarathustra". Fine: $50.00.',
        metadata: JSON.stringify({ transactionId: tx12.id, bookId: books[10].id }),
        isRead: true,
      },
      // tx13, tx14 — REJECTED notifications
      {
        userId: member1.id,
        type: NotificationType.REQUEST_REJECTED,
        title: 'Request Rejected',
        message: 'Your request for "The Pragmatic Programmer" was rejected. Reason: All copies currently checked out.',
        metadata: JSON.stringify({ transactionId: tx13.id, bookId: books[8].id }),
        isRead: true,
      },
      {
        userId: member3.id,
        type: NotificationType.REQUEST_REJECTED,
        title: 'Request Rejected',
        message: 'Your request for "Meditations" was rejected. Reason: User has unpaid fines over $50.',
        metadata: JSON.stringify({ transactionId: tx14.id, bookId: books[9].id }),
        isRead: false,
      },
    ],
  })

  console.log('✅  Seed complete!')
  console.log(`   Shelf locations : ${shelves.length}`)
  console.log(`   Books           : ${books.length}`)
  console.log(`   Users           : 6 (1 ADMIN, 1 STAFF, 4 MEMBERs)`)
  console.log(`   Transactions    : 16 (PENDING×2, APPROVED×2, BORROWED×3, RETURNED×3, OVERDUE×2, REJECTED×2, CANCELLED×2)`)
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
