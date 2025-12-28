import { getDBConnection } from "../db/db.js";

export async function addToCart(req, res) {
  const productId = parseInt(req.body.productId, 10);
  if (Number.isNaN(productId)) {
    return res.status(400).json({
      error: "Invalid product_id",
    });
  }
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({
      error: "Not authenticated",
    });
  }

  try {
    const db = await getDBConnection();
    const item = await db.get(
      `SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?`,
      [userId, productId]
    );

    if (item) {
      await db.run(
        `UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?`,
        [item.id]
      );

      return res.json({
        message: "Added to cart",
      });
    }

    await db.run(
      `INSERT INTO cart_items (user_id, product_id, quantity)
            VALUES (?, ?, 1)`,
      [userId, productId]
    );

    res.json({ message: "Added to cart" });
  } catch (err) {
    console.log(err);
  }
}

export async function getCartCount(req, res) {
  if (!req.session || !req.session.userId) {
    return res.json({ totalItems: 0 });
  }
  const userId = req.session.userId;

  try {
    const db = await getDBConnection();

    const row = await db.get(
      `SELECT SUM(quantity) AS totalItems From cart_items WHERE user_id = ?`,
      [userId]
    );

    const totalItems = row.totalItems || 0;
    res.json({ totalItems });
  } catch (err) {
    console.error("getCartCount error: ", err);
    res.status(500).json({
      error: "Failt to get cart count",
    });
  }
}

export async function getAll(req, res) {
  if (!req.session.userId) {
    console.log("User not logged in");
    return res.json({ items: [] });
  }

  try {
    const db = await getDBConnection();
    const userId = req.session.userId;
    const items = await db.all(
      `SELECT ci.id AS cartItemId,
        ci.quantity,
        p.title,
        p.artist,
        p.price 
        FROM cart_items ci 
        JOIN products p ON p.id = ci.product_id 
        WHERE ci.user_id = ?`,
      [userId]
    );

    res.json({ items: items || [] }); // Всегда возвращаем массив
  } catch (err) {
    console.error("cart error:", err);
    res.status(500).json({ error: "Failed to load cart", items: [] });
  }
}

export async function deleteItem(req, res) {
  const db = await getDBConnection();
  const userId = req.session.userId;
  const itemId = parseInt(req.params.itemId, 10);

  if (isNaN(itemId)) {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const row = await db.get(
    "SELECT quantity FROM cart_items WHERE id = ? AND user_id = ?",
    [itemId, userId]
  );

  if (!row) {
    return res.status(400).json({ error: "Item not found" });
  }

  await db.run("DELETE FROM cart_items WHERE id = ? AND user_id = ?", [
    itemId,
    userId,
  ]);

  res.status(204).send();
}

export async function deleteAll(req, res) {
  const db = await getDBConnection();
  const rows = await db.all(
    `SELECT COUNT(*) FROM cart_items WHERE user_id = ?`,
    [req.session.userId]
  );

  if (!rows) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  await db.run(`DELETE FROM cart_items WHERE user_id = ?`,
    [req.session.userId]);
  res.status(204).send();
}
// export async function getAll(req, res) {
//   if (!req.session.userId) {
//     return res.json({ err: "not logged in" });
//   }
//   try {
//     const db = await getDBConnection();
//     const userId = req.session.userId;
//     const items = await db.all(
//       `SELECT ci.id AS cartItemId,
//         ci.quantity,
//         p.title,
//         p.price
//         FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.user_id = ?
//         `,
//       [userId]
//     );
//     console.log(items);
//     res.json({ items });
//   } catch (err) {
//     console.error("getAll cart error:", err);
//     res.status(500).json({ error: "Failed to load cart" });
//   }
// }

// export async function addToCart(req, res) {
//   const productId = parseInt(req.body.productId, 10);
//   if (Number.isNaN(productId)) {
//     return res.status(400).json({
//       error: "Invalid product_id",
//     });
//   }
//   const userId = req.session.userId;
//   if (!userId) {
//     return res.status(401).json({
//       error: "Not authenticated",
//     });
//   }

//   try {
//     const db = await getDBConnection();
//     const item = await db.get(
//       `SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?`,
//       [userId, productId]
//     );

//     if (item) {
//       await db.run(
//         `UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?`,
//         [item.id]
//       );

//       return res.json({
//         message: "Added to cart",
//       });
//     }

//     await db.run(
//       `INSERT INTO cart_items (user_id, product_id, quantity)
//             VALUES (?, ?, 1)`,
//       [userId, productId]
//     );

//     res.json({ message: "Added to cart" });
//   } catch (err) {
//     console.log(err);
//   }
// }
// export async function deleteAll(){}
//
