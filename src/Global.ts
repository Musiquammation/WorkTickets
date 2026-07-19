import { Database } from "./Database";
import crypto from "crypto";

export class Global {
	private accounts = new Map<string, string>();
	readonly db = new Database();

	getAccount(key: string) {
		return this.accounts.get(key) ?? null;
	}

	forceAccount(key: string) {
		const a = this.accounts.get(key);
		if (a === undefined)
			throw new Error("Account not found");

		return a;
	}


	connectDatabase(url: string) {
		this.db.connect(url)
	}

	async loginUser(name: string, password: string) {
		const pseudo = await this.db.loginUser(name, password);
		if (pseudo === null)
			return null;

		const key = crypto.randomBytes(16).toString("hex");
		this.accounts.set(key, pseudo);
		return key;
	}

	async signinClient(
		name: string,
		password: string,
		pseudo: string
	) {
		const realPseudo = await this.db.signinUser(name, password, pseudo);
		if (realPseudo === null)
			return null;

		const key = crypto.randomBytes(16).toString("hex");
		this.accounts.set(key, realPseudo);
		return key;

	}
}




