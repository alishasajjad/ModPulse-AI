import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { theme } from '@/data/theme'

export function MiniSparkline({ data, color = theme.colors.reddit, positive = true }) {
  const strokeColor = positive ? color : theme.colors.danger ?? '#ef4444'

  return (
    <div className="h-10 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={strokeColor}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive
            animationDuration={1200}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
