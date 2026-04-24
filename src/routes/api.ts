import { Router, Request, Response } from "express";
import db from "../db.js";
import QRCode from "qrcode";
import { Server } from "socket.io";

const router = Router();

// GET /api/menu -> all categories with items
router.get("/menu", (req: Request, res: Response) => {
  const categories = db.prepare("SELECT * FROM menu_categories ORDER BY display_order").all() as any[];
  const items = db.prepare("SELECT * FROM menu_items WHERE is_available = 1").all() as any[];

  const menu = categories.map(cat => ({
    ...cat,
    items: items.filter(img => img.category_id === cat.id)
  }));

  res.json(menu);
});

// POST /api/orders -> place new order
router.post("/orders", (req: Request, res: Response) => {
  const { table_number, items } = req.body;
  if (!table_number || !items || !items.length) {
     return res.status(400).json({ error: "Table number and items are required" });
  }

  const io = req.app.get("io") as Server;

  let total_amount = 0;
  
  try {
    db.transaction(() => {
      // Calculate total
      for (const item of items) {
        const menuItem = db.prepare("SELECT price FROM menu_items WHERE id = ?").get(item.menu_item_id) as { price: number };
        total_amount += menuItem.price * item.quantity;
      }

      // Insert order
      const orderResult = db.prepare("INSERT INTO orders (table_number, total_amount) VALUES (?, ?)").run(table_number, total_amount);
      const orderId = orderResult.lastInsertRowid;

      // Insert order items
      const insertOrderItem = db.prepare("INSERT INTO order_items (order_id, menu_item_id, quantity, price_at_order) VALUES (?, ?, ?, ?)");
      for (const item of items) {
        const menuItem = db.prepare("SELECT price FROM menu_items WHERE id = ?").get(item.menu_item_id) as { price: number };
        insertOrderItem.run(orderId, item.menu_item_id, item.quantity, menuItem.price);
      }

      const formattedItems = items.map((item: any) => {
        const menuItem = db.prepare("SELECT name FROM menu_items WHERE id = ?").get(item.menu_item_id) as { name: string };
        return { quantity: item.quantity, name: menuItem.name };
      });

      const newOrder = {
        id: orderId,
        table_number,
        status: "Pending",
        total_amount,
        created_at: new Date().toISOString(),
        items: formattedItems
      };

      // Emit socket event
      io.emit("new_order", newOrder);

      res.status(201).json(newOrder);
    })();
  } catch (error) {
    console.error("Order error", error);
    res.status(500).json({ error: "Failed to place order" });
  }
});

// GET /api/orders -> all orders (admin/kitchen)
router.get("/orders", (req: Request, res: Response) => {
  const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as any[];
  
  const formattedOrders = orders.map(order => {
    const items = db.prepare(`
      SELECT oi.quantity, mi.name 
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `).all(order.id);
    return { ...order, items };
  });

  res.json(formattedOrders);
});

// PATCH /api/orders/:id/status -> update order status
router.patch("/orders/:id/status", (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!["Pending", "Preparing", "Ready", "Served"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  
  const updatedOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  const io = req.app.get("io") as Server;
  io.emit("order_updated", updatedOrder);

  res.json(updatedOrder);
});

// GET /api/qr/:table -> generate QR code image for table number
router.get("/qr/:table", async (req: Request, res: Response) => {
  const { table } = req.params;
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const url = `${appUrl}/menu?table=${table}`;
  
  try {
    const qrImage = await QRCode.toDataURL(url);
    res.json({ qr_code: qrImage, url });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate QR" });
  }
});

// Admin menu management routes
router.post("/menu/items", (req: Request, res: Response) => {
  const { category_id, name, description, price, image_url, is_veg } = req.body;
  try {
    const result = db.prepare(`
      INSERT INTO menu_items (category_id, name, description, price, image_url, is_veg)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(category_id, name, description, price, image_url, is_veg ? 1 : 0);
    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: "Failed to add item" });
  }
});

router.put("/menu/items/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const { category_id, name, description, price, image_url, is_veg, is_available } = req.body;
  try {
    db.prepare(`
      UPDATE menu_items 
      SET category_id = ?, name = ?, description = ?, price = ?, image_url = ?, is_veg = ?, is_available = ?
      WHERE id = ?
    `).run(category_id, name, description, price, image_url, is_veg ? 1 : 0, is_available ? 1 : 0, id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update item" });
  }
});

router.delete("/menu/items/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    db.prepare("DELETE FROM menu_items WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete item" });
  }
});

export default router;
