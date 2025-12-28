import { getDBConnection } from "../db/db.js";

export async function getCurrentUser(req, res) {
  try {
    const db = await getDBConnection();

    if (!req.session.userId) {
     return res.json({ isLoggedIn: false });
    }

    const user = await db.get(
      `SELECT name FROM users WHERE id = ?`,
      [req.session.userId]
    );
    res.status(200).json({ isLoggedIn: true, name: user.name });
  } catch (err) {
    console.error("getCurrentUser error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// //======== My decision =================
// import { getDBConnection } from "../db/db.js";

// export async function getCurrentUser(req, res) {
//   try {
//     const db = await getDBConnection();

//     if (!req.session || !req.session.userId) {
//       return res.status(200).json({ isLoggedIn: false });
//     }

//     const user = await db.get(
//       `SELECT name FROM users WHERE id = ?`,
//       [req.session.userId]
//     );
//     console.log(user.name);
//     res.status(200).json({ isLoggedIn: true, name: user.name });
//   } catch (err) {
//     console.error("getCurrentUser error:", err);
//     res.status(500).json({ error: "Internal server error" });
//   }
// }
