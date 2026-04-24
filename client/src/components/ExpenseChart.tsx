import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "../components/ui/chart"
import { Bar, BarChart, XAxis } from 'recharts'

const chartConfig = {
  amount: {
    label: 'Amount',
    color: '#fff',
  },
} satisfies ChartConfig;

type ChartElement = {
    [key: string]: string | number
}

type Props = {
    chartData: ChartElement[]
    labelKey: string
}

const ExpenseChart = ({chartData, labelKey}: Props) => {
  return (
     <ChartContainer
      config={chartConfig}
      className="min-h-[200px] py-12 bg-zinc-900 rounded-xl my-4 p-4">
      <BarChart accessibilityLayer data={chartData}>
        <ChartTooltip
          content={<ChartTooltipContent />}
          cursor={false}
        />
        <XAxis
          dataKey={labelKey}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 30)}
        />

        <Bar
          dataKey="amount"
          fill="var(--color-amount)"
          radius={4}
        />
      </BarChart>
    </ChartContainer>
  )
}

export default ExpenseChart
