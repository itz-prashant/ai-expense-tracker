import { DatabaseSync } from "node:sqlite";
import { tool } from "@langchain/core/tools";
import * as z from "zod";

export function initTool(database: DatabaseSync) {
  const addExpense = tool(
    ({ title, amount }) => {
      // console.log({ title, amount });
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

  const getExpenses = tool(
    ({from,  to})=>{
        // TODO : prepare args validation

        const stmt = database.prepare(`SELECT * FROM expenses WHERE date BETWEEN ? AND ?`)

        const rows = stmt.all(from, to)
        return JSON.stringify(rows)
    },{
      name: 'get_expenses',
      description: 'Get the expenses from database given date range.',
      schema: z.object({
        from: z.string().describe('Start date in YYYY-MM-DD'),
        to: z.string().describe('End date in YYYY-MM-DD')
      })
    }
  )

  const generateChart = tool(
    ({from, to, groupBy})=>{
      console.log('args', {from, to, groupBy})
      let sqlGroupBy = ''

      switch(groupBy){
        case 'month':
            sqlGroupBy =`strftime('%Y-%m, date')`
            break;
        case "week":
            sqlGroupBy =`strftime('%Y-W%W, date')`
            break;
        case "date":
            sqlGroupBy =`date`
            break  
        default:
          sqlGroupBy = `strftime('%Y-%m, date')`       
      }

       const query = `
        SELECT ${sqlGroupBy} as period, SUM(amount) as total
        FROM expenses
        WHERE date BETWEEN ? AND ?
        GROUP BY period
        ORDER BY period
       `

       const stmt = database.prepare(query)

       const rows = stmt.all(from, to)

       const result = rows.map((row)=>{
        return {
          [groupBy]: row.period,
          amount: row.total
        }
       })

       return JSON.stringify({type: 'chart', data: result, labelKey: groupBy})
    },{
      name: "generate_expense_chart",
      description: 'generate expert chart by quering database and grouping expenses by month , week or date.',
      schema: z.object({
        from: z.string().describe('Start date in YYYY-MM-DD'),
        to: z.string().describe('End date in YYYY-MM-DD'),
        groupBy: z.enum(['month', 'week', 'date']).describe('How to group the date: by month, week or date')
      })
    }
  )

  return [
    addExpense, getExpenses, generateChart
  ];
}
