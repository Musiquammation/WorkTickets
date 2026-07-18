import { Database } from "./Database";
import crypto from "crypto";

export class Global {
	private accounts = new Map<string, number>();
	private db = new Database();


	getAccount(key: string) {
		return this.accounts.get(key) ?? null;
	}

	connectDatabase(url: string) {
		this.db.connect(url)
	}

	async loginUser(name: string, password: string) {
		const id = await this.db.loginUser(name, password);
		if (id === null)
			return null;

		const key = crypto.randomBytes(16).toString("hex");
		this.accounts.set(key, id);
		return key;
	}

	async signinClient(
		name: string,
		password: string,
		pseudo: string
	) {
		const id = await this.db.signinUser(name, password, pseudo);
		if (id === null)
			return null;

		const key = crypto.randomBytes(16).toString("hex");
		this.accounts.set(key, id);
		return key;

	}
}




