import { DatabaseSync } from "node:sqlite";
import { tool } from "@langchain/core/tools";
import * as z from "zod";

export function initTool(database: DatabaseSync) {
  const addExpense = tool(
    ({ title, amount }) => {
      console.log({ title, amount });
      // TODO : prepare args validation
      const date = new Date().toISOString().split('T')[0]

      const stmt = database.prepare(`INSERT INTO expenses (title, amount, date) VALUES(?,?,?)`);
      // TODO: add error handling
      stmt.run(title, amount, date);

      return JSON.stringify({ status: "success" });
    },
    {
      name: "add_expense",
      description: "Add the given expense to database",
      schema: z.object({
        title: z.string().describe("the expense title"),
        amount: z.number().describe("The amount spent"),
      }),
    }
  );

  return [
    addExpense
  ];
}
