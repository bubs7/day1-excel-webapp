import { formatNumber, getLabelFromColumn } from '../utils/dataProcessor'

function MetricCard({ icon, title, value, sub }) {
  return (
    <div style={{
      flex: '1 1 170px',
      background: '#f7f4ed',
      border: '1px solid #eceae4',
      borderRadius: 12,
      padding: '20px 24px',
    }}>
      <div style={{ fontSize: 20, marginBottom: 12 }}>{icon}</div>
      <div style={{
        fontSize: 24,
        fontWeight: 600,
        color: '#1c1c1c',
        letterSpacing: '-0.6px',
        lineHeight: 1.1,
        marginBottom: 6,
      }}>
        {value}
      </div>
      <div style={{ fontSize: 13, color: '#5f5f5d', lineHeight: 1.4 }}>{title}</div>
      {sub && (
        <div style={{ fontSize: 11, color: 'rgba(28,28,28,0.35)', marginTop: 2 }}>{sub}</div>
      )}
    </div>
  )
}

export default function MetricCards({ metrics, columnMap }) {
  const salesLabel = getLabelFromColumn(columnMap.sales) || '매출'
  const profitLabel = getLabelFromColumn(columnMap.operatingProfit) || '영업이익'
  const regionLabel = getLabelFromColumn(columnMap.region) || '지역'
  const corpLabel = getLabelFromColumn(columnMap.corporation) || '법인'

  return (
    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 32 }}>
      <MetricCard
        icon="📋"
        title="총 데이터"
        value={metrics.totalRows.toLocaleString('ko-KR') + '행'}
      />
      {columnMap.sales && metrics.totalSales !== 0 && (
        <MetricCard
          icon="📊"
          title={`합계 ${salesLabel}`}
          value={formatNumber(metrics.totalSales)}
          sub={columnMap.sales}
        />
      )}
      {columnMap.operatingProfit && metrics.totalOperatingProfit !== 0 && (
        <MetricCard
          icon="📈"
          title={`합계 ${profitLabel}`}
          value={formatNumber(metrics.totalOperatingProfit)}
          sub={columnMap.operatingProfit}
        />
      )}
      {metrics.regionCount > 0 && (
        <MetricCard
          icon="🏷️"
          title={`${regionLabel} 수`}
          value={metrics.regionCount + '개'}
          sub={columnMap.region}
        />
      )}
      {metrics.corporationCount > 0 && (
        <MetricCard
          icon="🏭"
          title={`${corpLabel} 수`}
          value={metrics.corporationCount + '개'}
          sub={columnMap.corporation}
        />
      )}
    </div>
  )
}
