import { useState, useEffect } from 'react'

const PAGE_SIZE = 20

export default function DataTable({ headers, rows }) {
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [rows])

  const totalPages = Math.ceil(rows.length / PAGE_SIZE)
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const formatCell = (val) => {
    if (val === '' || val === null || val === undefined) return '-'
    if (typeof val === 'number') return val.toLocaleString('ko-KR')
    return val.toString()
  }

  const isNumeric = (val) => typeof val === 'number'

  return (
    <div style={{
      border: '1px solid #eceae4',
      borderRadius: 12,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid #eceae4',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#1c1c1c' }}>원본 데이터</h3>
        <span style={{ fontSize: 13, color: '#5f5f5d' }}>
          {rows.length.toLocaleString('ko-KR')}개 행
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'rgba(28,28,28,0.03)' }}>
              {headers.map(h => (
                <th
                  key={h}
                  style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontWeight: 600,
                    fontSize: 12,
                    color: '#1c1c1c',
                    borderBottom: '1px solid #eceae4',
                    whiteSpace: 'nowrap',
                    letterSpacing: '0.2px',
                    textTransform: 'uppercase',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr
                key={i}
                style={{
                  borderBottom: '1px solid #eceae4',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(28,28,28,0.02)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {headers.map(h => (
                  <td
                    key={h}
                    style={{
                      padding: '10px 16px',
                      color: isNumeric(row[h]) ? '#1c1c1c' : '#5f5f5d',
                      textAlign: isNumeric(row[h]) ? 'right' : 'left',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatCell(row[h])}
                  </td>
                ))}
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  style={{ padding: '40px', textAlign: 'center', color: '#5f5f5d' }}
                >
                  검색 결과가 없습니다
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{
          padding: '14px 24px',
          borderTop: '1px solid #eceae4',
          display: 'flex',
          gap: 8,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <button
            onClick={() => setPage(1)}
            disabled={page === 1}
            style={paginationBtn(page === 1)}
          >«</button>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={paginationBtn(page === 1)}
          >‹</button>

          <span style={{ fontSize: 13, color: '#5f5f5d', margin: '0 8px' }}>
            {page} / {totalPages}
          </span>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={paginationBtn(page === totalPages)}
          >›</button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={page === totalPages}
            style={paginationBtn(page === totalPages)}
          >»</button>
        </div>
      )}
    </div>
  )
}

function paginationBtn(disabled) {
  return {
    background: 'transparent',
    border: '1px solid rgba(28,28,28,0.4)',
    borderRadius: 6,
    padding: '5px 10px',
    fontSize: 14,
    fontFamily: 'inherit',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.3 : 0.8,
    color: '#1c1c1c',
  }
}
