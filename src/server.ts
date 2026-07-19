import express, { Request, Response, NextFunction } from "express";

import cors from "cors";
import { setupRequests } from "./setupRequests";
import { Global } from "./Global";

import dotenv from "dotenv";
import dotenvExpand from "dotenv-expand";
const env = dotenv.config();
dotenvExpand.expand(env);


function init() {
	const app = express();

	app.use(cors({
		origin: "*",
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH", "HEAD"],
		allowedHeaders: ["Content-Type", "Authorization"],
	}));


	const global = new Global();

	/* -----------------------------
		Middleware auth (/auth/*)
	------------------------------ */

	function authMiddleware(
		req: Request,
		res: Response,
		next: NextFunction
	) {
		// only protect /auth routes
		if (!req.path.startsWith("/auth")) {
			return next();
		}

		const header = req.headers.authorization;

		const token = header?.startsWith("Bearer ")
			? header.slice(7)
			: undefined;

		if (!token) {
			return res.status(401).json({ error: "Missing token" });
		}

		const user = global.getAccount(token);

		if (!user) {
			return res.status(401).json({ error: "Invalid token" });
		}

		(req as any).user = user;

		next();
	}

	/* -----------------------------
		App setup
	------------------------------ */

	app.use(express.json());
	app.use(authMiddleware);


	if (process.env.DATABASE_URL === undefined) {
		throw new Error("DATABASE_URL is missing");
	}
	global.connectDatabase(process.env.DATABASE_URL);

	setupRequests(global, app);



	/* -----------------------------
		Start server
	------------------------------ */

	const PORT = +(process.env.PORT || 3000);
	app.listen(PORT, () => {
		console.log("Server running on http://localhost:" + PORT);
	});
}


init();