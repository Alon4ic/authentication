import express from "express";
import { addToCart, deleteAll, deleteItem, getAll, getCartCount } from "../controllers/cartController.js";
import { registerAuth } from "../middleware/registerAuth.js";

export const cartRouter = express.Router();
cartRouter.post("/add", addToCart);
cartRouter.get("/cart-count", getCartCount);
cartRouter.get("/", registerAuth, getAll);
cartRouter.delete("/all", deleteAll)
cartRouter.delete("/:itemId", deleteItem)
