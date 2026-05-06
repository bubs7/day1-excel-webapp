import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { aggregateByField, formatNumber, getLabelFromColumn } from '../utils/dataProcessor'

const COLORS = ['#c2410c', '#d97706', '#b45309', '#92400e', '#78716c', '#57534e', '#a16207', '#44403c']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#f7f4ed',
      border: '1px solid #eceae4',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
      boxShadow: 'rgba(0,0,0,0.08) 0px 4px 12px',
    }}>
      <p style={{ fontWeight: 600, color: '#1c1c1c', marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#c2410c' }}>{formatNumber(payload[0].value)}</p>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div style={{
      height: 280,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      color: 'rgba(28,28,28,0.3)',
    }}>
      <span style={{ fontSize: 28 }}>📭</span>
      <span style={{ fontSize: 13 }}>{message}</span>
    </div>
  )
}

export default function RegionalSalesChart({ rows, columnMap }) {
  const xCol = columnMap.region
  const yCol = columnMap.sales
  const data = (xCol && yCol) ? aggregateByField(rows, xCol, yCol) : []

  const xLabel = getLabelFromColumn(xCol)
  const yLabel = getLabelFromColumn(yCol)
  const title = xLabel && yLabel ? `${xLabel}별 ${yLabel}` : '카테고리별 집계'

  return (
    <div style={{
      background: '#f7f4ed',
      border: '1px solid #eceae4',
      borderRadius: 12,
      padding: '20px 24px',
    }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: '#1c1c1c', marginBottom: 3 }}>{title}</h3>
      <p style={{ fontSize: 12, color: '#5f5f5d', marginBottom: 16 }}>
        {xCol && yCol ? `${xCol} · ${yCol}` : '컬럼을 자동으로 감지합니다'}
      </p>

      {!xCol || !yCol ? (
        <EmptyState message={`${!xCol ? '카테고리' : '수치'} 컬럼을 찾을 수 없습니다`} />
      ) : data.length === 0 ? (
        <EmptyState message="표시할 데이터가 없습니다" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: data.length > 5 ? 48 : 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceae4" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#5f5f5d', fontFamily: 'inherit' }}
              angle={data.length > 5 ? -35 : 0}
              textAnchor={data.length > 5 ? 'end' : 'middle'}
              interval={0}
            />
            <YAxis
              tickFormatter={formatNumber}
              tick={{ fontSize: 11, fill: '#5f5f5d', fontFamily: 'inherit' }}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(28,28,28,0.04)' }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={52}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
