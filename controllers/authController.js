import validator from "validator";
import { getDBConnection } from "../db/db.js";
import bcrypt from "bcryptjs";

export async function registerUser(req, res) {
  let { name, email, username, password } = req.body;

  if (!name || !email || !username || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  name = name.trim();
  email = email.trim();
  username = username.trim();
  password = password.trim();

  if (!/^[a-zA-Z0-9_-]{1,20}$/.test(username)) {
    return res.status(400).json({
      error:
        "Username must be 1–20 characters, using letters, numbers, _ or -.",
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  try {
    const db = await getDBConnection();
    const hashed = await bcrypt.hash(password, 10);
    const existing = await db.get(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email, username]
    );
    if (existing) {
      return res.status(400).json({
        error: "Email or username already in use.",
      });
    }
    const result = await db.run(
      "INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)",
      [name, email, username, hashed]
    );
    console.log(result.lastID);

    req.session.userId = result.lastID;

    res.status(201).json({ message: " User registered." });
  } catch (err) {
    console.log(err);
  }
}

export async function loginUser(req, res) {
  let { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      error: "All fields are required",
    });
  }
  username = username.trim();
  password = password.trim();

  try {
    const db = await getDBConnection();
    const user = await db.get(
      `SELECT id, password FROM users WHERE username = ?`,
      [username]
    );

    if (!user) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        error: "Invalid credentials",
      });
    }
    req.session.userId = user.id;
    res.status(200).json({
      message: "Logged in",
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function logoutUser(req, res) {

    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({
                error: 'Logout failed'
            })
        }

        res.clearCookie('connect.sid')
        res.sendStatus(204);
    })
}



// export async function loginUser(req, res) {
//   let { username, password } = req.body;

//   if (!username || !password) {
//     return res.status(400).json({ error: "All fields are required" });
//   }

//   username = username.trim();
//   password = password.trim();

//   try {
//     const db = await getDBConnection();

//     const user = await db.get(
//       "SELECT id, password FROM users WHERE username = ?",
//       [username]
//     );

//     if (!user) {
//       return res.status(400).json({ error: "Invalid credentials" });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);

//     if (!isMatch) {
//       return res.status(400).json({ error: "Invalid credentials" });
//     }

//     // ✅ Привязываем пользователя к сессии
//     req.session.userId = user.id;

//     res.json({ message: "Login successful" });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// //======== My decision about correct username end email
// import validator from "validator";
// import { getDBConnection } from "../db/db.js";

// export async function registerUser(req, res) {

//   let { name, email, username, password } = req.body

//     if ( !name || !email || !username || !password) {
//         return res.status(400).json({ error: 'All fields are required'})
//     }

//     name = name.trim();
//     email = email.trim();
//     username = username.trim();

//     if (!/^[a-zA-Z0-9_-]{1,20}$/.test(username)) {
//         return res.status(400).json({ error: 'Username must be 1–20 characters, using letters, numbers, _ or -.'})
//     }

//     if (!validator.isEmail(email)) {
//         return res.status(400).json({ error: 'Invalid email format.'})
//     }

//     try {
//         const db = await getDBConnection();
//         const rows = await db.all(
//             "SELECT username, email FROM users"
//         );
//         const usernames = rows.map(row => row.username)
//         const emails = rows.map(row => row.email)

//         if (usernames.includes(username) || emails.includes(email)) {
//             return res.status(400).json({
//                 error: 'Email or username already in use.'
//             })
//         }

//         await db.run(
//             `INSERT INTO users (name, email,username, password)
//             VALUES(?, ?, ?, ?)`,
//             [name, email, username,password]
//         )
//         res.status(201).json({
//             message: "User registered"
//         })
//     } catch (err) {
//         console.log(err)
//     }
// }

//=======MY DECISION========
// export async function registerUser(req, res) {
//   try {
//     let { name, email, username, password } = req.body;
//     name = name?.trim();
//     email = email?.trim();
//     username = username?.trim();
//     password = password?.trim();

//     if (!name || !email || !username || !password) {
//       return res.status(400).json({
//         error: "All fields are required",
//       });
//     }

//     const nameReg = /^[a-zA-Z0-9_-]{1,20}$/;

//     if (!nameReg.test(username)) {
//       return res.status(400).json({
//         error:
//           'Name must be 1–20 characters and contain only letters, numbers, "_" or "-"',
//       });
//     }
//     if (!validator.isEmail(email)) {
//       return res.status(400).json({
//         error: "Please enter the correct email address",
//       });
//     }
//     console.log("Register data:", {
//       name,
//       email,
//       username,
//       password,
//     });

//     res.json({ message: "Registration data" });
//   } catch (err) {
//     res.status(500).json({
//       error: "Server error",
//     });
//   }
// }
