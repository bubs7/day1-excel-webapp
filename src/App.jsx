import { useState, useMemo, useCallback } from 'react'
import FileUpload from './components/FileUpload'
import MetricCards from './components/MetricCards'
import DataTable from './components/DataTable'
import SearchFilter from './components/SearchFilter'
import RegionalSalesChart from './components/RegionalSalesChart'
import QuarterlySalesChart from './components/QuarterlySalesChart'
import CorporateChart from './components/CorporateChart'
import { parseExcelData, computeMetrics, filterRows } from './utils/dataProcessor'

export default function App() {
  const [fileData, setFileData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({})

  const handleFileUpload = useCallback((file) => {
    setLoading(true)
    setError(null)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const result = parseExcelData(e.target.result)
        if (result.rows.length === 0) throw new Error('데이터 행을 찾을 수 없습니다.')
        setFileData({ ...result, fileName: file.name })
        setSearch('')
        setFilters({})
      } catch (err) {
        setError(err.message)
      }
      setLoading(false)
    }
    reader.onerror = () => {
      setError('파일을 읽을 수 없습니다. 올바른 엑셀 파일인지 확인하세요.')
      setLoading(false)
    }
    reader.readAsArrayBuffer(file)
  }, [])

  const handleFilter = useCallback((col, val) => {
    if (!col) return
    setFilters(prev => ({ ...prev, [col]: val }))
  }, [])

  const handleReset = () => {
    setFileData(null)
    setSearch('')
    setFilters({})
    setError(null)
  }

  const filteredRows = useMemo(() => {
    if (!fileData) return []
    return filterRows(fileData.rows, fileData.headers, search, filters)
  }, [fileData, search, filters])

  const metrics = useMemo(() => {
    if (!fileData) return null
    return computeMetrics(fileData.rows, fileData.columnMap)
  }, [fileData])

  return (
    <div style={{ minHeight: '100vh', background: '#f7f4ed' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #eceae4',
        background: '#f7f4ed',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>📊</span>
            <span style={{
              fontSize: 22,
              fontWeight: 600,
              color: '#1c1c1c',
              letterSpacing: '-0.6px',
            }}>
              Excel Dashboard
            </span>
          </div>

          {fileData && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, color: '#5f5f5d' }}>
                {fileData.fileName}
                {fileData.sheetName && (
                  <span style={{
                    marginLeft: 8,
                    padding: '2px 8px',
                    background: 'rgba(28,28,28,0.06)',
                    borderRadius: 9999,
                    fontSize: 11,
                  }}>
                    {fileData.sheetName}
                  </span>
                )}
              </span>
              <button
                onClick={handleReset}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(28,28,28,0.4)',
                  borderRadius: 6,
                  padding: '5px 14px',
                  fontSize: 13,
                  fontFamily: 'inherit',
                  color: '#1c1c1c',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.6'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                새 파일
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 64px' }}>

        {/* Error */}
        {error && (
          <div style={{
            background: 'rgba(194,65,12,0.08)',
            border: '1px solid rgba(194,65,12,0.25)',
            borderRadius: 8,
            padding: '12px 18px',
            marginBottom: 24,
            color: '#c2410c',
            fontSize: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span>⚠️ {error}</span>
            <button
              onClick={() => setError(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c2410c', fontSize: 16 }}
            >✕</button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            gap: 16,
            color: '#5f5f5d',
          }}>
            <div style={{
              width: 36,
              height: 36,
              border: '3px solid #eceae4',
              borderTopColor: '#1c1c1c',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
            <p style={{ fontSize: 14 }}>파일을 불러오는 중...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}

        {/* Upload */}
        {!loading && !fileData && (
          <FileUpload onUpload={handleFileUpload} />
        )}

        {/* Dashboard */}
        {!loading && fileData && (
          <>
            {/* Column detection info */}
            <div style={{
              marginBottom: 24,
              padding: '10px 16px',
              background: 'rgba(28,28,28,0.03)',
              borderRadius: 8,
              fontSize: 12,
              color: '#5f5f5d',
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
            }}>
              <span>🔍 자동 감지된 컬럼</span>
              {Object.entries(fileData.columnMap)
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <span key={k} style={{
                    padding: '2px 8px',
                    background: 'rgba(28,28,28,0.06)',
                    borderRadius: 9999,
                    color: '#1c1c1c',
                  }}>
                    {k}: <strong>{v}</strong>
                  </span>
                ))
              }
            </div>

            {/* Metrics */}
            <MetricCards metrics={metrics} columnMap={fileData.columnMap} />

            {/* Charts */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: 20,
              marginBottom: 32,
            }}>
              <RegionalSalesChart rows={filteredRows} columnMap={fileData.columnMap} />
              <QuarterlySalesChart
                rows={filteredRows}
                headers={fileData.headers}
                columnMap={fileData.columnMap}
              />
              <CorporateChart rows={filteredRows} columnMap={fileData.columnMap} />
            </div>

            <div style={{ borderTop: '1px solid #eceae4', marginBottom: 24 }} />

            {/* Search & Filter */}
            <SearchFilter
              rows={fileData.rows}
              search={search}
              onSearch={setSearch}
              filters={filters}
              onFilter={handleFilter}
              columnMap={fileData.columnMap}
            />

            {/* Table */}
            <DataTable
              key={`${search}::${JSON.stringify(filters)}`}
              headers={fileData.headers}
              rows={filteredRows}
            />
          </>
        )}
      </main>
    </div>
  )
}
