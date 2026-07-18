import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
import * as schema from "./schema";

export class Database {
	private db: ReturnType<typeof drizzle> | null = null;
	private pool: Pool | null = null;

	connect(url: string) {
		this.pool = new Pool({
			connectionString: url,
		});

		this.db = drizzle(this.pool);

		console.log("Connected db at " + url);
	}

	private getDb() {
		if (this.db === null)
			throw new Error("Database not initialized");

		return this.db;
	}

	async loginUser(name: string, password: string) {
		const db = this.getDb();
		
		const rows = await (
			db.select({
				id: schema.Account.id,
				password: schema.Account.password,
			})
			.from(schema.Account)
			.where(eq(schema.Account.name, name))
		);
			
		const user = rows[0];

		if (!user) return null;
		if (user.password !== password) return null;

		return user.id;
	}

	async signinUser(
		name: string,
		password: string,
		pseudo: string
	) {
		const db = this.getDb();

		const existing = await db
			.select({ id: schema.Account.id })
			.from(schema.Account)
			.where(eq(schema.Account.name, name));

		if (existing.length > 0) {
			return null;
		}

		const [user] = await db
			.insert(schema.Account)
			.values({
				name,
				password,
				pseudo,
			})
			.returning({
				id: schema.Account.id,
			});

		return user.id;
	}

	async close() {
		await this.pool?.end();
		this.pool = null;
		this.db = null;
	}
}
