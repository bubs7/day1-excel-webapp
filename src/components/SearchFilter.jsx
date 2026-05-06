const inputStyle = {
  background: '#f7f4ed',
  border: '1px solid #eceae4',
  borderRadius: 6,
  padding: '8px 14px',
  fontSize: 14,
  color: '#1c1c1c',
  fontFamily: 'inherit',
  outline: 'none',
  cursor: 'pointer',
  transition: 'border-color 0.15s',
}

function getUniqueValues(rows, column) {
  if (!column) return []
  return [...new Set(rows.map(r => r[column]?.toString()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'ko')
  )
}

function FilterSelect({ label, value, onChange, options }) {
  if (!options.length) return null
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={inputStyle}
    >
      <option value="">{label} 전체</option>
      {options.map(v => <option key={v} value={v}>{v}</option>)}
    </select>
  )
}

export default function SearchFilter({ rows, search, onSearch, filters, onFilter, columnMap }) {
  const hasActiveFilter = search || Object.values(filters).some(Boolean)

  const handleReset = () => {
    onSearch('')
    Object.keys(filters).forEach(k => onFilter(k, ''))
  }

  return (
    <div style={{
      display: 'flex',
      gap: 10,
      flexWrap: 'wrap',
      alignItems: 'center',
      marginBottom: 20,
    }}>
      <input
        type="text"
        placeholder="🔍  데이터 검색..."
        value={search}
        onChange={e => onSearch(e.target.value)}
        style={{ ...inputStyle, minWidth: 220, cursor: 'text' }}
        onFocus={e => e.target.style.borderColor = 'rgba(28,28,28,0.4)'}
        onBlur={e => e.target.style.borderColor = '#eceae4'}
      />

      <FilterSelect
        label="지역"
        value={filters[columnMap.region] || ''}
        onChange={v => onFilter(columnMap.region, v)}
        options={getUniqueValues(rows, columnMap.region)}
      />

      <FilterSelect
        label="사업부문"
        value={filters[columnMap.sector] || ''}
        onChange={v => onFilter(columnMap.sector, v)}
        options={getUniqueValues(rows, columnMap.sector)}
      />

      <FilterSelect
        label="분기"
        value={filters[columnMap.quarter] || ''}
        onChange={v => onFilter(columnMap.quarter, v)}
        options={getUniqueValues(rows, columnMap.quarter)}
      />

      {hasActiveFilter && (
        <button
          onClick={handleReset}
          style={{
            ...inputStyle,
            cursor: 'pointer',
            border: '1px solid rgba(28,28,28,0.4)',
            color: '#5f5f5d',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          ✕ 초기화
        </button>
      )}
    </div>
  )
}
