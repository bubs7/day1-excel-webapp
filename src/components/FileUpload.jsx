import { useState, useRef } from 'react'

export default function FileUpload({ onUpload }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      onUpload(file)
    }
  }

  const handleChange = (e) => {
    const file = e.target.files[0]
    if (file) onUpload(file)
    e.target.value = ''
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: '40px 24px',
      }}
    >
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          width: '100%',
          maxWidth: 560,
          border: `2px dashed ${isDragging ? 'rgba(28,28,28,0.4)' : '#eceae4'}`,
          borderRadius: 16,
          padding: '64px 40px',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragging ? 'rgba(28,28,28,0.03)' : '#f7f4ed',
          transition: 'all 0.2s ease',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleChange}
          style={{ display: 'none' }}
        />

        <div style={{ fontSize: 52, marginBottom: 20, lineHeight: 1 }}>📊</div>

        <p style={{
          fontSize: 22,
          fontWeight: 600,
          color: '#1c1c1c',
          letterSpacing: '-0.5px',
          marginBottom: 10,
        }}>
          엑셀 파일을 업로드하세요
        </p>

        <p style={{ fontSize: 14, color: '#5f5f5d', marginBottom: 28, lineHeight: 1.6 }}>
          .xlsx 파일을 드래그 앤 드롭하거나<br />클릭하여 선택하세요
        </p>

        <button
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
          style={{
            background: '#1c1c1c',
            color: '#fcfbf8',
            border: 'none',
            borderRadius: 6,
            padding: '10px 28px',
            fontSize: 15,
            fontFamily: 'inherit',
            cursor: 'pointer',
            boxShadow:
              'rgba(255,255,255,0.2) 0px 0.5px 0px 0px inset, rgba(0,0,0,0.2) 0px 0px 0px 0.5px inset, rgba(0,0,0,0.05) 0px 1px 2px 0px',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          파일 선택
        </button>
      </div>

      <p style={{ marginTop: 20, fontSize: 13, color: 'rgba(28,28,28,0.4)' }}>
        지원 형식: .xlsx, .xls
      </p>
    </div>
  )
}
