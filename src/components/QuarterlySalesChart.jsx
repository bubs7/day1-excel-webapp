import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import {
  aggregateByQuarter,
  detectWideQuarterlyColumns,
  formatNumber,
  getLabelFromColumn,
} from '../utils/dataProcessor'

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
      <p style={{ color: '#d97706' }}>{formatNumber(payload[0].value)}</p>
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

export default function QuarterlySalesChart({ rows, headers, columnMap }) {
  const salesCol = columnMap.sales

  // ① Long format: dedicated quarter/month column
  let data = []
  let subtitle = ''
  let isWide = false

  if (columnMap.quarter && salesCol) {
    data = aggregateByQuarter(rows, columnMap.quarter, salesCol)
    subtitle = `${columnMap.quarter} · ${salesCol}`
  }

  // ② Wide format: Q1매출, Q2매출, Q3매출, Q4매출 columns
  if (data.length === 0 && salesCol) {
    const wideCols = detectWideQuarterlyColumns(headers, salesCol)
    if (wideCols) {
      data = wideCols.map(({ label, col }) => ({
        name: label,
        value: rows.reduce((sum, row) => sum + (typeof row[col] === 'number' ? row[col] : 0), 0),
      }))
      subtitle = wideCols.map(c => c.col).join(' · ')
      isWide = true
    }
  }

  const yLabel = getLabelFromColumn(salesCol)
  const title = isWide
    ? `분기별 ${yLabel} 추이`
    : columnMap.quarter
      ? `${getLabelFromColumn(columnMap.quarter)}별 ${yLabel} 추이`
      : `시간별 ${yLabel} 추이`

  return (
    <div style={{
      background: '#f7f4ed',
      border: '1px solid #eceae4',
      borderRadius: 12,
      padding: '20px 24px',
    }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: '#1c1c1c', marginBottom: 3 }}>{title}</h3>
      <p style={{ fontSize: 12, color: '#5f5f5d', marginBottom: 16, wordBreak: 'break-all' }}>
        {subtitle || '컬럼을 자동으로 감지합니다'}
      </p>

      {!salesCol ? (
        <EmptyState message="수치 컬럼을 찾을 수 없습니다" />
      ) : data.length === 0 ? (
        <EmptyState message="시계열 컬럼을 찾을 수 없습니다" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 8 }}>
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d97706" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceae4" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#5f5f5d', fontFamily: 'inherit' }}
              interval={0}
            />
            <YAxis
              tickFormatter={formatNumber}
              tick={{ fontSize: 11, fill: '#5f5f5d', fontFamily: 'inherit' }}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(28,28,28,0.15)', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#d97706"
              strokeWidth={2.5}
              fill="url(#trendGradient)"
              dot={{ r: 4, fill: '#d97706', stroke: '#f7f4ed', strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
