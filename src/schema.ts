import {
	integer,
	pgTable,
	primaryKey,
	serial,
	varchar
} from "drizzle-orm/pg-core";


export const Account = pgTable("Account", {
	id: serial("id").primaryKey(),

	pseudo: varchar("pseudo").notNull().unique(),
	name: varchar("name").notNull(),
	password: varchar("password").notNull(),
});

export const Project = pgTable("Project", {
	id: serial("id").primaryKey(),
	
	name: varchar("name").notNull(),
});

export const ProjectParticipation = pgTable(
	"ProjectParticipation",
	{
		accountId: integer("account_id")
			.notNull()
			.references(() => Account.id),

		projectId: integer("project_id")
			.notNull()
			.references(() => Project.id),
	},
	(table) => [
		primaryKey({
			columns: [table.accountId, table.projectId],
		}),
	]
);
