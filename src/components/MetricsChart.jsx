import React from 'react'

export function MetricsChart({ metrics }) {
  if (!metrics || metrics.length === 0) {
    return (
      <div className="chart-empty">
        No metrics data available
      </div>
    )
  }

  // Group metrics by name
  const groupedMetrics = metrics.reduce((acc, m) => {
    if (!acc[m.metric_name]) acc[m.metric_name] = []
    acc[m.metric_name].push({ epoch: m.epoch, value: m.metric_value })
    return acc
  }, {})

  const metricNames = Object.keys(groupedMetrics)
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

  // Find min/max for scaling
  const allValues = metrics.map(m => m.metric_value)
  const minVal = Math.min(...allValues)
  const maxVal = Math.max(...allValues)

  const chartWidth = 400
  const chartHeight = 200
  const padding = 40

  const xScale = (epoch) => {
    const maxEpoch = Math.max(...metrics.map(m => m.epoch))
    return padding + (epoch / maxEpoch) * (chartWidth - padding * 2)
  }

  const yScale = (value) => {
    return chartHeight - padding - ((value - minVal) / (maxVal - minVal || 1)) * (chartHeight - padding * 2)
  }

  const createPath = (dataPoints) => {
    if (dataPoints.length === 0) return ''
    return dataPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.epoch)} ${yScale(p.value)}`)
      .join(' ')
  }

  return (
    <div className="chart-container">
      <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="chart">
        {/* Grid lines */}
        <g className="grid">
          {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
            const y = padding + t * (chartHeight - padding * 2)
            return (
              <line
                key={i}
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
            )
          })}
        </g>

        {/* Y-axis labels */}
        <g className="y-axis">
          {[maxVal, minVal].map((v, i) => (
            <text
              key={i}
              x={padding - 10}
              y={padding + i * (chartHeight - padding * 2)}
              textAnchor="end"
              alignmentBaseline="middle"
              fontSize="10"
              fill="#6b7280"
            >
              {v.toFixed(2)}
            </text>
          ))}
        </g>

        {/* Data lines */}
        {metricNames.map((name, i) => (
          <g key={name}>
            <path
              d={createPath(groupedMetrics[name])}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth="2"
            />
          </g>
        ))}

        {/* X-axis label */}
        <text
          x={chartWidth / 2}
          y={chartHeight - 10}
          textAnchor="middle"
          fontSize="11"
          fill="#6b7280"
        >
          Epoch
        </text>
      </svg>

      {/* Legend */}
      <div className="chart-legend">
        {metricNames.map((name, i) => (
          <div key={name} className="legend-item">
            <span
              className="legend-color"
              style={{ backgroundColor: colors[i % colors.length] }}
            />
            <span className="legend-text">{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
