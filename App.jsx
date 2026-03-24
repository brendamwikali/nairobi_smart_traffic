import { useEffect, useState } from 'react'
import { Box, CssBaseline, ThemeProvider, createTheme, Tabs, Tab, Typography, Divider, Alert, Snackbar } from '@mui/material'
import axios from 'axios'
import TrafficMap from './components/TrafficMap'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Analytics from './components/Analytics'
import ModelPerformance from './components/ModelPerformance'
import MyTrips from './components/MyTrips'

const theme = createTheme({
  palette: {
    primary: {
      main: '#8B0000',
      light: '#A52A2A',
      dark: '#5C0000',
    },
    secondary: {
      main: '#DC143C',
    },
  },
})

function App() {
  const API_URL = import.meta.env.VITE_API_URL || '/api'
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [tripHistory, setTripHistory] = useState([])
  const [toast, setToast] = useState('')
  const [selectedZones, setSelectedZones] = useState({
    pickup: '',
    dropoff: ''
  })
  const [prediction, setPrediction] = useState(null)
  const [selectedTime, setSelectedTime] = useState(new Date())
  const [activeTab, setActiveTab] = useState(0)
  const [dominantRoad, setDominantRoad] = useState('Waiyaki Way')
  const [tripDetails, setTripDetails] = useState({ distance: null, travelTime: null, avgSpeed: null })

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setAuthLoading(false)
        return
      }
      try {
        const res = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setUser({
          id: res.data.user_id,
          username: res.data.username,
          email: res.data.email,
          token
        })
      } catch (_) {
        localStorage.removeItem('token')
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }
    restoreSession()
  }, [API_URL])

  useEffect(() => {
    const loadHistory = async () => {
      if (!user?.token) {
        setTripHistory([])
        return
      }
      setHistoryLoading(true)
      try {
        const res = await axios.get(`${API_URL}/trips/history`, {
          headers: { Authorization: `Bearer ${user.token}` }
        })
        const history = Array.isArray(res.data) ? res.data : []
        setTripHistory(history)
        if (history.length > 0) {
          const latest = history[0]
          setSelectedZones({ pickup: latest.pickup_zone || '', dropoff: latest.dropoff_zone || '' })
          setDominantRoad(latest.dominant_road || 'Waiyaki Way')
          setToast(`Welcome back, ${user.username}. Loaded your latest route.`)
        } else {
          setToast(`Welcome back, ${user.username}. Start by selecting your route.`)
        }
      } catch (_) {
        setTripHistory([])
      } finally {
        setHistoryLoading(false)
      }
    }
    loadHistory()
  }, [API_URL, user?.id, user?.token, user?.username])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Header user={user} setUser={setUser} />
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f5f5f5' }}>
          <Tabs 
            value={activeTab} 
            onChange={(e, newValue) => setActiveTab(newValue)}
            sx={{ px: 2 }}
          >
            <Tab label="Traffic Prediction" />
            <Tab label="Analytics Dashboard" />
            <Tab label="Model Performance" />
            <Tab label="My Trips" />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', height: '100%' }}>
            <Box sx={{
              width: 380,
              flexShrink: 0,
              height: '100%',
              overflow: 'auto',
              zIndex: 10,
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-thumb': { background: '#888', borderRadius: '4px' },
            }}>
              <Sidebar
                user={user}
                selectedZones={selectedZones}
                setSelectedZones={setSelectedZones}
                prediction={prediction}
                setPrediction={setPrediction}
                selectedTime={selectedTime}
                setSelectedTime={setSelectedTime}
                dominantRoad={dominantRoad}
                setDominantRoad={setDominantRoad}
                setTripDetails={setTripDetails}
                tripHistory={tripHistory}
                historyLoading={historyLoading}
              />
            </Box>

            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
                <TrafficMap
                  selectedZones={selectedZones}
                  setSelectedZones={setSelectedZones}
                  selectedTime={selectedTime}
                  dominantRoad={dominantRoad}
                />
              </Box>

              {prediction && (
                <Box sx={{
                  flexShrink: 0,
                  borderTop: '3px solid #8B0000',
                  bgcolor: '#fff',
                  p: 2,
                  display: 'flex',
                  gap: 3,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  boxShadow: '0 -2px 8px rgba(0,0,0,0.1)'
                }}>
                  <Box sx={{ width: '100%', mb: 0.5 }}>
                    <Typography variant="subtitle1" fontWeight="700" color="#8B0000">
                      🚦 Prediction Results — {selectedZones.pickup} → {selectedZones.dropoff}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Based on current time, weather and road conditions
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                      width: 56, height: 56, borderRadius: '50%',
                      bgcolor: prediction.congestion_level === 'Low' ? '#4caf50' :
                               prediction.congestion_level === 'Moderate' ? '#ff9800' : '#f44336',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexDirection: 'column'
                    }}>
                      <Typography variant="caption" sx={{ color: '#fff', fontWeight: 700, fontSize: 10, lineHeight: 1 }}>
                        {(prediction.congestion_score * 100).toFixed(0)}%
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Congestion</Typography>
                      <Typography variant="h6" fontWeight="700" sx={{
                        color: prediction.congestion_level === 'Low' ? '#4caf50' :
                               prediction.congestion_level === 'Moderate' ? '#ff9800' : '#f44336'
                      }}>
                        {prediction.congestion_level}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  <Box>
                    <Typography variant="caption" color="text.secondary">Route</Typography>
                    <Typography variant="body1" fontWeight="600">
                      {selectedZones.pickup} → {selectedZones.dropoff}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{dominantRoad}</Typography>
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  {[
                    { label: 'Distance', value: tripDetails.distance ? `${tripDetails.distance} km` : 'N/A' },
                    { label: 'Est. Time', value: tripDetails.travelTime ? `${tripDetails.travelTime} min` : 'N/A' },
                    { label: 'Avg Speed', value: tripDetails.avgSpeed ? `${tripDetails.avgSpeed} km/h` : 'N/A' },
                  ].map(stat => (
                    <Box key={stat.label}>
                      <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                      <Typography variant="body1" fontWeight="600">{stat.value}</Typography>
                    </Box>
                  ))}

                  <Divider orientation="vertical" flexItem />

                  <Box sx={{ flex: 1, minWidth: 180 }}>
                    {prediction.congestion_level === 'High' && (
                      <Alert severity="error" sx={{ py: 0.5 }}>High congestion — consider alternative routes or times.</Alert>
                    )}
                    {prediction.congestion_level === 'Moderate' && (
                      <Alert severity="warning" sx={{ py: 0.5 }}>Moderate traffic expected. Plan accordingly.</Alert>
                    )}
                    {prediction.congestion_level === 'Low' && (
                      <Alert severity="success" sx={{ py: 0.5 }}>Clear roads ahead. Good time to travel.</Alert>
                    )}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {activeTab === 1 && (
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <Analytics />
          </Box>
        )}

        {activeTab === 2 && (
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <ModelPerformance />
          </Box>
        )}

        {activeTab === 3 && (
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            <MyTrips user={user} tripHistory={tripHistory} historyLoading={historyLoading} />
          </Box>
        )}
      </Box>
      {!authLoading && (
        <Snackbar
          open={Boolean(toast)}
          autoHideDuration={4000}
          onClose={() => setToast('')}
          message={toast}
        />
      )}
    </ThemeProvider>
  )
}

export default App
