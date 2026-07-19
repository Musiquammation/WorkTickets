import { drizzle } from "drizzle-orm/node-postgres";
import { eq, and, or, ilike, desc, isNull } from "drizzle-orm";
import { Pool } from "pg";
import * as schema from "./schema";



export class Database {
	private db: ReturnType<typeof drizzle> | null = null;
	private pool: Pool | null = null;

	connect(url: string) {
		this.pool = new Pool({ connectionString: url });
		this.db = drizzle(this.pool, { schema });
		console.log("Connected db at " + url);
	}

	private getDb() {
		if (this.db === null) throw new Error("Database not initialized");
		return this.db;
	}

	async close() {
		await this.pool?.end();
		this.pool = null;
		this.db = null;
	}

	// ==========================================
	// AUTHENTICATION
	// ==========================================
	
	async loginUser(name: string, password: string) {
		const db = this.getDb();
		const rows = await db.select().from(schema.Account).where(eq(schema.Account.name, name));
		const user = rows[0];
		if (!user || user.password !== password) return null;
		return user.pseudo;
	}

	async signinUser(name: string, password: string, pseudo: string) {
		const db = this.getDb();
		const existing = await db.select().from(schema.Account).where(or(eq(schema.Account.name, name), eq(schema.Account.pseudo, pseudo)));
		if (existing.length > 0) return null;

		const [user] = await db.insert(schema.Account).values({ name, password, pseudo }).returning({ pseudo: schema.Account.pseudo });
		return user.pseudo;
	}

	async getUserName(user: string) {
		const db = this.getDb();
		const [res] = await db.select({ name: schema.Account.name }).from(schema.Account).where(eq(schema.Account.pseudo, user));
		return res;
	}
}

