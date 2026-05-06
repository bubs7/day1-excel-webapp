import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts'
import { aggregateByField, formatNumber, getLabelFromColumn } from '../utils/dataProcessor'

const TOP_N = 15

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const val = payload[0].value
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
      <p style={{ color: val >= 0 ? '#44403c' : '#c2410c' }}>{formatNumber(val)}</p>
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

export default function CorporateChart({ rows, columnMap }) {
  // Use operatingProfit if found, otherwise fall back to sales
  const xCol = columnMap.corporation
  const yCol = columnMap.operatingProfit || columnMap.sales
  const data = (xCol && yCol) ? aggregateByField(rows, xCol, yCol, TOP_N) : []

  const xLabel = getLabelFromColumn(xCol)
  const yLabel = getLabelFromColumn(yCol)
  const title = xLabel && yLabel ? `${xLabel}별 ${yLabel} (상위 ${TOP_N})` : '항목별 집계'

  const hasNegative = data.some(d => d.value < 0)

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
        <EmptyState message={`${!xCol ? '항목' : '수치'} 컬럼을 찾을 수 없습니다`} />
      ) : data.length === 0 ? (
        <EmptyState message="표시할 데이터가 없습니다" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 56 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceae4" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: '#5f5f5d', fontFamily: 'inherit' }}
              angle={-40}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tickFormatter={formatNumber}
              tick={{ fontSize: 11, fill: '#5f5f5d', fontFamily: 'inherit' }}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(28,28,28,0.04)' }} />
            {hasNegative && <ReferenceLine y={0} stroke="rgba(28,28,28,0.3)" strokeWidth={1} />}
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.value >= 0 ? '#44403c' : '#c2410c'}
                  opacity={Math.max(0.45, 0.9 - i * 0.03)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
