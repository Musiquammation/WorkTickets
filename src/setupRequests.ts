import { Request, Response, Express } from "express";
import { Global } from "./Global";





export class ClientError extends Error {
	public readonly statusCode: number;

	constructor(message: string, statusCode = 400, code?: string) {
		super(message);

		this.name = "ClientError";
		this.statusCode = statusCode;

		Object.setPrototypeOf(this, ClientError.prototype);
	}
}

export function setupRequests(global: Global, app: Express) {
	function serve<Q>(
		method: 'GET'
			| 'POST'
			| 'PUT'
			| 'PATCH'
			| 'DELETE'
			| 'OPTIONS'
			| 'HEAD',
		route: string,
		title: string,
		desc: string,
		call: (payload: Q) => any
	) {
		const handler = async (
			req: Request<{}, {}, Q>,
			res: Response
		) => {
			try {
				const subBody: any =
					method === "GET" || method === "HEAD"
						? { ...req.query }
						: { ...req.body };

				if ("user" in req) {
					subBody.user = req.user;
				}

				const r = await call(subBody);

				if (r === undefined) {
					return res.sendStatus(204);
				}

				return res.json(r);

			} catch (e) {
				if (e instanceof ClientError) {
					return res.status(e.statusCode).json({
						error: e.message
					});
				}

				const message = e instanceof Error
					? e.message
					: "Unknown error";

				console.error(e);

				return res.status(500).json({
					error: message,
				});
			}
		};

		(app as any)[method.toLowerCase()](route, handler);
	}
	
	serve<{
		name: string,
		password: string
	}>(
		'POST',
		"/account/login",
		"Login",
		"Login to account",
		async payload => {
			const id = await global.loginUser(payload.name, payload.password);
			if (id === null) {
				throw new ClientError("Invalid credentials", 401);
			}
			return {token: id};
		}
	);

	serve<{
		name: string,
		password: string,
		pseudo: string
	}>(
		'POST',
		"/account/signin",
		"Singin",
		"Create account if pseudo is not already taken",
		async payload => {
			const token = await global.signinClient(
				payload.name,
				payload.password,
				payload.pseudo
			);

			if (token === null) {
				throw new ClientError("Name already taken", 401);
			}
			return {token};
		}
	);

	serve<{
		user: string
	}>(
		'GET',
		"/auth/name",
		"Get name of the user",
		"Get name of the user",
		async payload => {
			return await global.db.getUserName(payload.user);
		}
	);
}

