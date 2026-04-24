import Database from "better-sqlite3";
import path from "path";

const dbPath = path.resolve(process.cwd(), "restaurant.db");
const db = new Database(dbPath, { verbose: console.log });

db.pragma("journal_mode = WAL");

const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      is_veg BOOLEAN DEFAULT 1,
      is_available BOOLEAN DEFAULT 1,
      FOREIGN KEY(category_id) REFERENCES menu_categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number INTEGER NOT NULL,
      status TEXT DEFAULT 'Pending',
      total_amount REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      menu_item_id INTEGER,
      quantity INTEGER DEFAULT 1,
      price_at_order REAL NOT NULL,
      FOREIGN KEY(order_id) REFERENCES orders(id),
      FOREIGN KEY(menu_item_id) REFERENCES menu_items(id)
    );
  `);

  // Seed data if empty
  const count = db.prepare("SELECT COUNT(*) as count FROM menu_categories").get() as { count: number };
  if (count.count === 0) {
    const insertCat = db.prepare("INSERT INTO menu_categories (name, display_order) VALUES (?, ?)");
    const { lastInsertRowid: startersId } = insertCat.run("Starters", 1);
    const { lastInsertRowid: mainsId } = insertCat.run("Main Course", 2);
    const { lastInsertRowid: breadsId } = insertCat.run("Breads", 3);
    const { lastInsertRowid: drinksId } = insertCat.run("Beverages", 4);
    const { lastInsertRowid: dessertsId } = insertCat.run("Desserts", 5);

    const insertItem = db.prepare(`
      INSERT INTO menu_items (category_id, name, description, price, is_veg)
      VALUES (?, ?, ?, ?, ?)
    `);

    // Starters
    insertItem.run(startersId, "Paneer Tikka", "Spiced cottage cheese chunks grilled in tandoor", 250, 1);
    insertItem.run(startersId, "Chicken Tikka", "Boneless chicken marinated in yogurt and spices", 320, 0);
    insertItem.run(startersId, "Samosa", "Crispy pastry filled with spiced potatoes", 60, 1);
    
    // Mains
    insertItem.run(mainsId, "Butter Chicken", "Tender chicken cooked in rich tomato gravy", 450, 0);
    insertItem.run(mainsId, "Palak Paneer", "Cottage cheese cubes in a creamy spinach curry", 350, 1);
    insertItem.run(mainsId, "Dal Makhani", "Slow-cooked black lentils", 280, 1);

    // Breads
    insertItem.run(breadsId, "Garlic Naan", "Soft flatbread flavored with garlic and butter", 70, 1);
    insertItem.run(breadsId, "Tandoori Roti", "Whole wheat bread baked in tandoor", 40, 1);

    // Beverages
    insertItem.run(drinksId, "Mango Lassi", "Sweet yogurt drink flavored with mango", 120, 1);
    insertItem.run(drinksId, "Masala Chai", "Indian spiced tea", 50, 1);

    // Desserts
    insertItem.run(dessertsId, "Gulab Jamun", "Deep fried milk balls in sugar syrup", 90, 1);
    insertItem.run(dessertsId, "Rasmalai", "Soft cheese patties in sweetened, thickened milk", 140, 1);
  }
};

initDb();

export default db;
