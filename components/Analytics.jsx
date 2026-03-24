import { useState, useEffect } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, CircularProgress, Paper
} from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import axios from 'axios'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts'

const API_URL = import.meta.env.VITE_API_URL || '/api'

const MAROON_COLORS = [
  '#8B0000', '#DC143C', '#A52A2A', '#CD5C5C', '#F08080',
  '#FF6347', '#FF7F7F', '#E9967A', '#FA8072', '#FFA07A'
]

const CustomTooltip = ({ active, payload, label, unit = '' }) => {
  if (active && payload && payload.length) {
    return (
      <Paper sx={{ p: 1.5, border: '1px solid #ddd', fontSize: 13 }}>
        <Typography variant="caption" fontWeight="700">{label}</Typography>
        {payload.map((p, i) => (
          <Box key={i} sx={{ color: p.color }}>
            {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed ? p.value.toFixed(3) : p.value : p.value}{unit}</strong>
          </Box>
        ))}
      </Paper>
    )
  }
  return null
}

const HeatmapCell = ({ x, y, width, height, value }) => {
  const intensity = Math.min(value / 0.8, 1)
  const r = Math.round(139 + (220 - 139) * intensity)
  const g = Math.round(0 + (20 - 0) * (1 - intensity))
  const b = Math.round(0 + (60 - 0) * (1 - intensity))
  const fill = `rgb(${r},${g},${b})`
  return <rect x={x} y={y} width={width} height={height} fill={fill} stroke="#fff" strokeWidth={0.5} />
}

function SectionTitle({ children }) {
  return (
    <Typography variant="h6" fontWeight="700" sx={{ mb: 2, color: '#8B0000', borderLeft: '4px solid #DC143C', pl: 1.5 }}>
      {children}
    </Typography>
  )
}

function Analytics() {
  const [data, setData] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axios.get(`${API_URL}/analytics/charts`),
      axios.get(`${API_URL}/analytics/summary`)
    ]).then(([charts, sum]) => {
      setData(charts.data)
      setSummary(sum.data)
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress sx={{ color: '#8B0000' }} />
      </Box>
    )
  }

  if (!data) {
    return <Box sx={{ p: 3 }}><Typography color="error">Failed to load analytics</Typography></Box>
  }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const heatmapByHour = Array.from({ length: 24 }, (_, h) => {
    const row = { hour: `${h}:00` }
    days.forEach(d => {
      const cell = data.heatmap.find(c => c.day === d && c.hour === h)
      row[d] = cell ? cell.value : 0
    })
    return row
  })

  return (
    <Box sx={{ p: 3, overflowY: 'auto', height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <TrendingUpIcon sx={{ color: '#8B0000', fontSize: 32 }} />
        <Typography variant="h5" fontWeight="700" color="#8B0000">
          Traffic Analytics Dashboard
        </Typography>
        {summary && (
          <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
            {summary.total_trips?.toLocaleString()} total trips analysed
          </Typography>
        )}
      </Box>

      {summary && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {[
            { label: 'Total Trips', value: summary.total_trips?.toLocaleString(), color: '#8B0000' },
            { label: 'Avg Congestion', value: `${(summary.avg_congestion * 100).toFixed(1)}%`, color: '#DC143C' },
            { label: 'Avg Travel Time', value: `${summary.avg_travel_time?.toFixed(0)} min`, color: '#A52A2A' },
            { label: 'Avg Speed', value: `${summary.avg_speed?.toFixed(1)} km/h`, color: '#CD5C5C' },
          ].map(kpi => (
            <Grid item xs={6} md={3} key={kpi.label}>
              <Card sx={{ borderTop: `4px solid ${kpi.color}`, textAlign: 'center' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="h4" fontWeight="800" sx={{ color: kpi.color }}>{kpi.value}</Typography>
                  <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Grid container spacing={3}>

        {/* 1. Congestion by Zone - Horizontal Bar */}
        <Grid item xs={12} md={7}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Average Congestion by Zone</SectionTitle>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={data.zone_congestion} layout="vertical" margin={{ left: 80, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <YAxis type="category" dataKey="zone" tick={{ fontSize: 12 }} width={80} />
                  <Tooltip formatter={v => `${(v * 100).toFixed(1)}%`} />
                  <Bar dataKey="congestion" name="Congestion" radius={[0, 4, 4, 0]}>
                    {data.zone_congestion.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 2. Congestion Level Breakdown - Pie */}
        <Grid item xs={12} md={5}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Congestion Level Breakdown</SectionTitle>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie
                    data={data.congestion_levels}
                    cx="50%" cy="45%"
                    outerRadius={110}
                    innerRadius={55}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    labelLine={true}
                  >
                    {data.congestion_levels.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i * 2]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={v => v.toLocaleString()} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 3. Hourly Congestion Heatmap */}
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Hourly Congestion Heatmap (Hour × Day of Week)</SectionTitle>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Darker red = higher congestion. Shows traffic intensity patterns across the week.
              </Typography>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={heatmapByHour} margin={{ top: 5, right: 20, left: 40, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" interval={1} tick={{ fontSize: 10 }} label={{ value: 'Hour of Day', position: 'insideBottom', offset: -10 }} />
                  <YAxis domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {days.map((day, i) => (
                    <Bar key={day} dataKey={day} stackId="a" fill={MAROON_COLORS[i]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 4. Monthly Trends - Area Chart */}
        {data.monthly_trends.length > 0 && (
          <Grid item xs={12} md={8}>
            <Card elevation={2}>
              <CardContent>
                <SectionTitle>Monthly Trip Volume & Congestion Trend</SectionTitle>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={data.monthly_trends} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="tripsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B0000" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8B0000" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="congGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#DC143C" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#DC143C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                    <Tooltip />
                    <Legend />
                    <Area yAxisId="left" type="monotone" dataKey="trips" name="Trips" stroke="#8B0000" fill="url(#tripsGrad)" strokeWidth={2} />
                    <Area yAxisId="right" type="monotone" dataKey="avg_congestion" name="Avg Congestion" stroke="#DC143C" fill="url(#congGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* 5. Trip Type Distribution - Pie */}
        <Grid item xs={12} md={4}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Trip Type Distribution</SectionTitle>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={data.trip_type_distribution}
                    cx="50%" cy="45%"
                    outerRadius={90}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {data.trip_type_distribution.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={v => v.toLocaleString()} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 6. Weather vs Congestion */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Weather Impact on Congestion</SectionTitle>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.weather_congestion} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="weather" />
                  <YAxis domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <Tooltip formatter={v => `${(v * 100).toFixed(1)}%`} />
                  <Bar dataKey="congestion" name="Avg Congestion" radius={[4, 4, 0, 0]}>
                    {data.weather_congestion.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 7. Avg Speed by Road */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Average Speed by Road</SectionTitle>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.road_speed} layout="vertical" margin={{ left: 120, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" unit=" km/h" />
                  <YAxis type="category" dataKey="road" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip formatter={v => `${v} km/h`} />
                  <Bar dataKey="avg_speed" name="Avg Speed" radius={[0, 4, 4, 0]}>
                    {data.road_speed.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 8. Top Routes by Volume */}
        <Grid item xs={12} md={7}>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Top 10 Routes by Trip Volume</SectionTitle>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.top_routes} layout="vertical" margin={{ left: 160, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="route" tick={{ fontSize: 11 }} width={160} />
                  <Tooltip formatter={v => v.toLocaleString()} />
                  <Bar dataKey="trips" name="Trips" radius={[0, 4, 4, 0]}>
                    {data.top_routes.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 9. Peak vs Off-Peak + Travel Time by Type */}
        <Grid item xs={12} md={5}>
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <SectionTitle>Peak vs Off-Peak Trips</SectionTitle>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={data.peak_vs_offpeak} cx="50%" cy="50%" outerRadius={65} dataKey="trips" nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    <Cell fill="#8B0000" />
                    <Cell fill="#F08080" />
                  </Pie>
                  <Tooltip formatter={v => v.toLocaleString()} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card elevation={2}>
            <CardContent>
              <SectionTitle>Avg Travel Time by Trip Type</SectionTitle>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={data.travel_time_by_type} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                  <YAxis unit=" min" />
                  <Tooltip formatter={v => `${v} min`} />
                  <Bar dataKey="avg_time" name="Avg Time" radius={[4, 4, 0, 0]}>
                    {data.travel_time_by_type.map((_, i) => (
                      <Cell key={i} fill={MAROON_COLORS[i % MAROON_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 10. Weekly 24h Line Chart */}
        {summary?.weekly_hourly_flow && (
          <Grid item xs={12}>
            <Card elevation={2}>
              <CardContent>
                <SectionTitle>Weekly 24-Hour Traffic Flow Pattern</SectionTitle>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                  Average congestion level per hour for each day of the week
                </Typography>
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart
                    data={Array.from({ length: 24 }, (_, h) => {
                      const pt = { hour: `${h}:00` }
                      Object.entries(summary.weekly_hourly_flow).forEach(([day, hourly]) => {
                        pt[day] = hourly[h] || 0
                      })
                      return pt
                    })}
                    margin={{ top: 5, right: 30, left: 20, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" label={{ value: 'Hour of Day', position: 'insideBottom', offset: -10 }} />
                    <YAxis domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                    <Tooltip formatter={v => `${(v * 100).toFixed(1)}%`} />
                    <Legend />
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
                      <Line key={day} type="monotone" dataKey={day} stroke={MAROON_COLORS[i]} strokeWidth={2} dot={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

      </Grid>
    </Box>
  )
}

export default Analytics
