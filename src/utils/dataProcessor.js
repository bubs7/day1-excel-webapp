import * as XLSX from 'xlsx'

const normalize = (str) => (str || '').toString().toLowerCase().replace(/[\s_\-()（）]/g, '')

// Keywords listed in priority order — earlier = higher priority match
const COLUMN_KEYWORDS = {
  corporation: [
    '법인명', '회사명', '사업장명', '발전소명', '설비명', '공장명',
    '법인', '회사', '사업체', '기업', '발전소', '사업장', '공장',
    'corp', 'company', 'plant',
  ],
  region: [
    '지역명', '지역', '권역', '지방', '국가명', '국가',
    'region', 'area', 'country',
  ],
  sector: [
    '사업부문', '사업유형', '사업영역', '사업분야', '부문', '유형', '분류', '구분', '종류',
    'sector', 'division', 'segment', 'type', 'category',
  ],
  quarter: [
    '분기명', '분기', '기간', '연월', '년월',
    '월', 'month', 'quarter', 'period',
  ],
  sales: [
    '연간매출', '연매출', '합계매출', '총매출',
    '매출액', '매출금액', '매출',
    '연간발전량', '연발전량', '합계발전량', '총발전량',
    '발전량', '생산량', '실적',
    'annualsales', 'totalsales', 'sales', 'revenue', 'generation', 'output',
  ],
  operatingProfit: [
    '연간영업이익', '연영업이익', '합계영업이익', '총영업이익',
    '영업이익액', '영업이익금액', '영업이익',
    'annualoperatingprofit', 'operatingprofit', 'operating',
  ],
}

// Iterate keywords by priority: return first header that matches each keyword in order
export const detectColumns = (headers) => {
  const result = {}
  for (const [key, keywords] of Object.entries(COLUMN_KEYWORDS)) {
    let found = null
    for (const keyword of keywords) {
      found = headers.find(h => normalize(h).includes(normalize(keyword)))
      if (found) break
    }
    result[key] = found || null
  }
  return result
}

const parseNumeric = (val) => {
  if (typeof val === 'number') return val
  if (!val) return NaN
  const str = val.toString()
    .replace(/,/g, '')
    .replace(/[원억만]/g, '')
    .replace(/\(([^)]+)\)/, '-$1')
    .trim()
  return parseFloat(str)
}

// Find the header row: the row (within first 10) with the most non-empty cells
const findHeaderRow = (rows) => {
  let bestIdx = 0
  let bestCount = 0
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const count = rows[i].filter(c => c !== '' && c !== null && c !== undefined).length
    if (count > bestCount) {
      bestCount = count
      bestIdx = i
    }
  }
  return bestIdx
}

export const parseExcelData = (arrayBuffer) => {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]

  const jsonData = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    raw: false,
  })

  if (jsonData.length < 2) return { headers: [], rows: [], columnMap: {}, sheetName }

  const headerRowIndex = findHeaderRow(jsonData)
  const headers = jsonData[headerRowIndex].map(h => h?.toString().trim() || '').filter(Boolean)

  const rows = []
  for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
    const row = jsonData[i]
    if (!row || row.every(c => c === '' || c === null)) continue
    const rowObj = {}
    headers.forEach((header, idx) => {
      const val = row[idx]
      const num = parseNumeric(val)
      rowObj[header] = isNaN(num) ? (val?.toString().trim() || '') : num
    })
    rows.push(rowObj)
  }

  const columnMap = detectColumns(headers)
  return { headers, rows, columnMap, sheetName }
}

// Detect wide-format quarterly columns (Q1매출, Q2매출, Q3매출, Q4매출)
// by matching quarter patterns + the base name of the salesCol
export const detectWideQuarterlyColumns = (headers, salesCol) => {
  if (!headers || !salesCol) return null

  const baseWord = normalize(salesCol)
    .replace(/^(연간?|합계|총|전체|annual|total)/, '')

  const quarterDefs = [
    { label: 'Q1', patterns: ['q1', '1분기', '1q'] },
    { label: 'Q2', patterns: ['q2', '2분기', '2q'] },
    { label: 'Q3', patterns: ['q3', '3분기', '3q'] },
    { label: 'Q4', patterns: ['q4', '4분기', '4q'] },
  ]

  const result = []
  for (const { label, patterns } of quarterDefs) {
    const col = headers.find(h => {
      const hn = normalize(h)
      const hasQuarter = patterns.some(p => hn.startsWith(p) || hn.includes(p))
      const hasBase = !baseWord || hn.includes(baseWord)
      return hasQuarter && hasBase
    })
    if (col) result.push({ label, col })
  }

  return result.length >= 2 ? result : null
}

export const aggregateByField = (rows, field, valueField, topN = 0) => {
  if (!field || !valueField) return []
  const map = {}
  rows.forEach(row => {
    const key = row[field]?.toString() || '기타'
    const val = typeof row[valueField] === 'number' ? row[valueField] : 0
    map[key] = (map[key] || 0) + val
  })
  let result = Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
  if (topN > 0 && result.length > topN) result = result.slice(0, topN)
  return result
}

export const aggregateByQuarter = (rows, quarterField, valueField) => {
  if (!quarterField || !valueField) return []
  const map = {}
  rows.forEach(row => {
    const key = row[quarterField]?.toString() || '기타'
    const val = typeof row[valueField] === 'number' ? row[valueField] : 0
    map[key] = (map[key] || 0) + val
  })
  return Object.entries(map)
    .sort(([a], [b]) => {
      const aN = a.match(/(\d{4})[^\d]*(\d{1,2})/) || a.match(/(\d+)/)
      const bN = b.match(/(\d{4})[^\d]*(\d{1,2})/) || b.match(/(\d+)/)
      if (aN && bN) {
        const diff = parseInt(aN[1]) - parseInt(bN[1])
        if (diff !== 0) return diff
        if (aN[2] && bN[2]) return parseInt(aN[2]) - parseInt(bN[2])
      }
      return a.localeCompare(b, 'ko')
    })
    .map(([name, value]) => ({ name, value }))
}

export const computeMetrics = (rows, columnMap) => {
  const metrics = {
    totalRows: rows.length,
    totalSales: 0,
    totalOperatingProfit: 0,
    regionCount: 0,
    corporationCount: 0,
  }
  const regions = new Set()
  const corps = new Set()

  rows.forEach(row => {
    if (columnMap.sales && typeof row[columnMap.sales] === 'number')
      metrics.totalSales += row[columnMap.sales]
    if (columnMap.operatingProfit && typeof row[columnMap.operatingProfit] === 'number')
      metrics.totalOperatingProfit += row[columnMap.operatingProfit]
    if (columnMap.region && row[columnMap.region]) regions.add(row[columnMap.region])
    if (columnMap.corporation && row[columnMap.corporation]) corps.add(row[columnMap.corporation])
  })

  metrics.regionCount = regions.size
  metrics.corporationCount = corps.size
  return metrics
}

export const filterRows = (rows, headers, search, filters) => {
  return rows.filter(row => {
    if (search) {
      const q = search.toLowerCase()
      if (!headers.some(h => row[h]?.toString().toLowerCase().includes(q))) return false
    }
    for (const [col, val] of Object.entries(filters)) {
      if (val && row[col]?.toString() !== val) return false
    }
    return true
  })
}

export const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '-'
  if (Math.abs(num) >= 100000000) return (num / 100000000).toFixed(1) + '억'
  if (Math.abs(num) >= 10000000) return (num / 10000000).toFixed(1) + '천만'
  if (Math.abs(num) >= 10000) return (num / 10000).toFixed(1) + '만'
  return num.toLocaleString('ko-KR')
}

export const getLabelFromColumn = (colName) => {
  if (!colName) return ''
  return colName.replace(/\(.*?\)/g, '').trim()
}
