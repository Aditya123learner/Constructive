const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'constructive.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initDatabase() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      tower TEXT,
      floor TEXT,
      zone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      tower TEXT,
      floor TEXT,
      zone TEXT,
      assigned_by TEXT,
      assigned_to TEXT,
      approver TEXT,
      department TEXT,
      priority TEXT DEFAULT 'Medium',
      status TEXT DEFAULT 'To Do',
      estimated_time REAL,
      actual_time REAL,
      start_date TEXT,
      due_date TEXT,
      blocked_by_task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
      execution_type TEXT DEFAULT 'Internal',
      delay_reason TEXT,
      delay_days INTEGER DEFAULT 0,
      photo_url TEXT,
      parent_task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      author TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as c FROM projects').get();
  if (count.c === 0) seedData(db);

  console.log('Database initialized.');
}

function seedData(db) {
  const insertProject = db.prepare(
    'INSERT INTO projects (name, tower, floor, zone) VALUES (?, ?, ?, ?)'
  );
  const insertTask = db.prepare(`
    INSERT INTO tasks
      (title, description, project_id, tower, floor, zone, assigned_by, assigned_to,
       approver, department, priority, status, estimated_time, actual_time,
       start_date, due_date, blocked_by_task_id, execution_type, delay_reason, delay_days)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertComment = db.prepare(
    'INSERT INTO comments (task_id, author, body) VALUES (?, ?, ?)'
  );

  const seedAll = db.transaction(() => {
    // --- Projects ---
    const p1 = insertProject.run('Pragati Heights', 'Tower A', '1-20', 'North Block').lastInsertRowid;
    const p2 = insertProject.run('Skyline Residency', 'Tower B', '1-15', 'South Block').lastInsertRowid;
    const p3 = insertProject.run('Anand Commercial Complex', 'Tower C', '1-10', 'East Wing').lastInsertRowid;

    // --- Tasks: Pragati Heights ---
    const t1 = insertTask.run(
      'Foundation Waterproofing – Zone A',
      'Apply bituminous waterproofing to foundation walls up to plinth level. Use STP Bituthene membrane.',
      p1, 'Tower A', 'Basement', 'North Block',
      'Priya Kulkarni', 'Mahesh Jadhav', 'Priya Kulkarni',
      'Civil', 'High', 'In Progress',
      5, 3, '2026-04-10', '2026-04-28',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t2 = insertTask.run(
      'Column Casting – Floor 3',
      'M30 grade RCC column casting for Floor 3. Shuttering to be removed after 48 hrs.',
      p1, 'Tower A', '3', 'North Block',
      'Suresh Patil', 'Mahesh Jadhav', 'Priya Kulkarni',
      'Civil', 'Critical', 'Delayed',
      3, 5, '2026-04-05', '2026-04-15',
      null, 'Internal', 'Material delay', 10
    ).lastInsertRowid;

    const t3 = insertTask.run(
      'Electrical Conduit Installation – Floor 2 to 5',
      'Lay PVC conduit pipes in walls and slabs. Coordinate with civil team before slab casting.',
      p1, 'Tower A', '2-5', 'North Block',
      'Priya Kulkarni', 'Sanjay Bhosale', 'Priya Kulkarni',
      'Electrical', 'Medium', 'To Do',
      7, null, '2026-05-01', '2026-05-15',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t4 = insertTask.run(
      'Plumbing Rough-in – Floor 2',
      'CPVC supply lines and UPVC drainage pipes for Floor 2 units. Test pressure before closing walls.',
      p1, 'Tower A', '2', 'North Block',
      'Suresh Patil', 'Rekha Desai', 'Suresh Patil',
      'Plumbing', 'High', 'Completed',
      4, 4, '2026-03-15', '2026-03-30',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t5 = insertTask.run(
      'Window Frame Installation – Floor 4 & 5',
      'UPVC window frame fixing as per approved drawing. Ensure proper weather sealant application.',
      p1, 'Tower A', '4-5', 'North Block',
      'Priya Kulkarni', 'Amit Thakur', 'Priya Kulkarni',
      'Finishing', 'Medium', 'Review',
      3, 3, '2026-04-18', '2026-04-25',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t6 = insertTask.run(
      'Procurement – Steel Reinforcement (Fe 500)',
      'Source 40 MT Fe 500 grade TMT bars from approved vendor. Get QA test report.',
      p1, 'Tower A', '3-6', 'North Block',
      'Priya Kulkarni', 'Ravi Kumar', 'Rajesh Mehta',
      'Procurement', 'Critical', 'Blocked',
      2, null, '2026-04-20', '2026-04-26',
      t2, 'Internal', 'Material delay', 0
    ).lastInsertRowid;

    // --- Tasks: Skyline Residency ---
    const t7 = insertTask.run(
      'Brick Masonry – Floor 5',
      '9-inch brick masonry with CM 1:6 mortar. Soak bricks before use. Leave openings for MEP.',
      p2, 'Tower B', '5', 'South Block',
      'Suresh Patil', 'Mahesh Jadhav', 'Suresh Patil',
      'Civil', 'High', 'In Progress',
      8, 4, '2026-04-15', '2026-04-30',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t8 = insertTask.run(
      'Main Electrical Panel Installation',
      '400A main LT panel installation in basement electrical room. Coordinate with MSEDCL for connection.',
      p2, 'Tower B', 'Basement', 'South Block',
      'Priya Kulkarni', 'Sanjay Bhosale', 'Priya Kulkarni',
      'Electrical', 'Critical', 'Delayed',
      4, 6, '2026-04-01', '2026-04-18',
      null, 'Sub-contractor', 'Equipment breakdown', 7
    ).lastInsertRowid;

    const t9 = insertTask.run(
      'Plumbing Vertical Stack – Tower B',
      'Install 4-inch SWR vertical stack pipe from basement to floor 10. Support clamps at every floor.',
      p2, 'Tower B', 'All Floors', 'South Block',
      'Suresh Patil', 'Rekha Desai', 'Suresh Patil',
      'Plumbing', 'High', 'In Progress',
      10, 6, '2026-04-08', '2026-04-30',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t10 = insertTask.run(
      'Plastering – Floor 3 & 4',
      '12mm thick internal plaster with CM 1:4 for walls. Sand face finish. Cure for 7 days.',
      p2, 'Tower B', '3-4', 'South Block',
      'Priya Kulkarni', 'Amit Thakur', 'Suresh Patil',
      'Finishing', 'Medium', 'To Do',
      12, null, '2026-05-05', '2026-05-25',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t11 = insertTask.run(
      'Lift Shaft Construction – Tower B',
      'RCC lift shaft walls as per structural drawing. Maintain ±5mm tolerance throughout.',
      p2, 'Tower B', 'Ground to Terrace', 'South Block',
      'Priya Kulkarni', 'Mahesh Jadhav', 'Priya Kulkarni',
      'Civil', 'High', 'Blocked',
      15, null, '2026-04-25', '2026-05-15',
      t7, 'Internal', null, 0
    ).lastInsertRowid;

    const t12 = insertTask.run(
      'Floor Tiling – Common Areas B1 & B2',
      '600×600 vitrified tiles for lobby and common areas. Use LATICRETE adhesive.',
      p2, 'Tower B', 'Basement', 'South Block',
      'Suresh Patil', 'Amit Thakur', 'Suresh Patil',
      'Finishing', 'Low', 'In Progress',
      6, 3, '2026-04-18', '2026-04-28',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t13 = insertTask.run(
      'Staircase Handrail Installation – Tower B',
      'SS 304 tubular handrail with MS brackets, powder coated black. All 15 floors.',
      p2, 'Tower B', '1-15', 'South Block',
      'Suresh Patil', 'Ravi Kumar', 'Suresh Patil',
      'Finishing', 'Low', 'Completed',
      5, 5, '2026-04-01', '2026-04-12',
      null, 'Internal', null, 0
    ).lastInsertRowid;

    // --- Tasks: Anand Commercial Complex ---
    const t14 = insertTask.run(
      'Basement Excavation – Phase 1',
      'Excavation up to -6.0m RL for 2-level basement. Dewatering pumps to be active throughout.',
      p3, 'Tower C', 'Basement', 'East Wing',
      'Rajesh Mehta', 'Mahesh Jadhav', 'Priya Kulkarni',
      'Civil', 'Critical', 'Completed',
      20, 18, '2026-01-15', '2026-03-01',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t15 = insertTask.run(
      'Retaining Wall Construction',
      '300mm thick RCC retaining wall along north and east boundary. Waterproofing coat required.',
      p3, 'Tower C', 'Basement', 'East Wing',
      'Priya Kulkarni', 'Mahesh Jadhav', 'Priya Kulkarni',
      'Civil', 'High', 'In Progress',
      14, 8, '2026-03-10', '2026-04-30',
      null, 'Internal', null, 0
    ).lastInsertRowid;

    const t16 = insertTask.run(
      'MEP Coordination – Tower C',
      'Detailed MEP drawings to be finalized. Clash detection in Revit before site execution.',
      p3, 'Tower C', 'All Floors', 'East Wing',
      'Rajesh Mehta', 'Deepak Nair', 'Priya Kulkarni',
      'Electrical', 'High', 'Delayed',
      10, 16, '2026-03-25', '2026-04-10',
      null, 'Internal', 'Design change', 14
    ).lastInsertRowid;

    const t17 = insertTask.run(
      'Glass Facade – East Elevation',
      'Structural glazing system with spider fittings. Use Saint Gobain 8mm toughened glass.',
      p3, 'Tower C', '1-10', 'East Wing',
      'Priya Kulkarni', 'Amit Thakur', 'Rajesh Mehta',
      'Finishing', 'High', 'To Do',
      30, null, '2026-05-15', '2026-06-30',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t18 = insertTask.run(
      'Fire Suppression System – Tower C',
      'Wet riser system as per NBC 2016. Sprinkler heads at 3m spacing. Test at 7 bar pressure.',
      p3, 'Tower C', 'All Floors', 'East Wing',
      'Suresh Patil', 'Rekha Desai', 'Suresh Patil',
      'Plumbing', 'Critical', 'In Progress',
      20, 10, '2026-04-05', '2026-05-10',
      null, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t19 = insertTask.run(
      'Procurement – Cement Supply (OPC 53 Grade)',
      '500 bags OPC 53 grade cement from UltraTech. Ensure BIS certification.',
      p3, 'Tower C', 'Basement', 'East Wing',
      'Rajesh Mehta', 'Ravi Kumar', 'Rajesh Mehta',
      'Procurement', 'Critical', 'Delayed',
      1, null, '2026-04-18', '2026-04-20',
      null, 'Internal', 'Payment pending', 5
    ).lastInsertRowid;

    const t20 = insertTask.run(
      'HVAC Installation – Floor 3 to 6',
      'Ducted split AC system. 5-ton units per floor. Condensate drain piping to terrace.',
      p3, 'Tower C', '3-6', 'East Wing',
      'Priya Kulkarni', 'Sanjay Bhosale', 'Priya Kulkarni',
      'Electrical', 'Medium', 'Blocked',
      25, null, '2026-05-01', '2026-06-01',
      t16, 'Sub-contractor', null, 0
    ).lastInsertRowid;

    const t21 = insertTask.run(
      'Labour Camp Setup – Site Office',
      'Temporary site office and labour quarters with potable water and sanitation.',
      p1, 'Tower A', 'Ground', 'North Block',
      'Suresh Patil', 'Ravi Kumar', 'Suresh Patil',
      'Civil', 'High', 'Completed',
      3, 4, '2026-01-20', '2026-02-01',
      null, 'Internal', null, 0
    ).lastInsertRowid;

    const t22 = insertTask.run(
      'DG Set Installation – Tower B',
      '500 KVA DG Set in basement. Acoustic enclosure required as per MPCB norms.',
      p2, 'Tower B', 'Basement', 'South Block',
      'Priya Kulkarni', 'Sanjay Bhosale', 'Priya Kulkarni',
      'Electrical', 'High', 'Delayed',
      5, 8, '2026-04-08', '2026-04-18',
      null, 'Sub-contractor', 'Labor shortage', 7
    ).lastInsertRowid;

    // --- Comments ---
    insertComment.run(t2, 'Priya Kulkarni', 'Supplier confirmed delivery of TMT bars by April 27. Proceed with shuttering meanwhile.');
    insertComment.run(t2, 'Mahesh Jadhav', 'Shuttering work started. Waiting for steel delivery to proceed with reinforcement binding.');
    insertComment.run(t2, 'Suresh Patil', 'Escalated to procurement. Steel bars critical for casting schedule.');
    insertComment.run(t8, 'Sanjay Bhosale', 'ABB panel board was damaged in transit. New unit ordered, ETA 5 days.');
    insertComment.run(t8, 'Priya Kulkarni', 'Confirm ABB replacement order number and provide new completion date.');
    insertComment.run(t5, 'Amit Thakur', 'All 24 window frames installed. Photo uploaded for approval. Please inspect sealant joint quality.');
    insertComment.run(t16, 'Deepak Nair', 'Architect has revised HVAC shaft locations. New drawings awaited from consultant.');
    insertComment.run(t16, 'Rajesh Mehta', 'Discussed with consultant. Revised drawings expected by April 28.');
    insertComment.run(t19, 'Ravi Kumar', 'Finance team has raised payment. Cheque dispatched to UltraTech. Delivery in 2 days.');
    insertComment.run(t1, 'Mahesh Jadhav', 'Waterproofing on north wall complete. South wall in progress, estimated 2 more days.');
  });

  seedAll();
  console.log('Seed data inserted.');
}

module.exports = { getDb, initDatabase };
