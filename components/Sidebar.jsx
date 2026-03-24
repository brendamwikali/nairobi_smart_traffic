import React, { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Alert,
  Divider,
  Card,
  CardContent,
  Autocomplete
} from '@mui/material'
import DirectionsIcon from '@mui/icons-material/Directions'
import SpeedIcon from '@mui/icons-material/Speed'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import RouteIcon from '@mui/icons-material/Route'
import RecommendIcon from '@mui/icons-material/Recommend'
import axios from 'axios'
import { getRoadRecommendations, getAvailableRoads, getRecommendedRoad, ZONE_COORDINATES, ROAD_TO_TRAINING } from '../utils/roadMappings'

const NAIROBI_ZONES = [
  'CBD', 'Westlands', 'Kilimani', 'Parklands', 'Upper Hill',
  'Karen', 'Lavington', 'Kasarani', 'Roysambu', 'Ruaka',
  'Kikuyu', 'Donholm', 'Umoja', 'Pipeline', 'South C',
  'Mwiki', 'Githurai', 'JKIA',
  'Embakasi', 'Eastleigh', 'Ngara', 'Pangani', 'Hurling ham',
  'Kileleshwa', 'Langata', 'Runda', 'Muthaiga', 'Spring Valley',
  'Loresho', 'Ridgeways', 'Gigiri', 'Rosslyn', 'Kitisuru',
  'Kahawa', 'Zimmerman', 'Thome', 'Ngong', 'Rongai',
  'Syokimau', 'Mlolongo', 'Athi River', 'Kitengela', 'Ruiru',
  'Juja', 'Thika', 'Kiambu', 'Limuru', 'Banana',
  'South B', 'Buruburu', 'Komarock', 'Kayole', 'Njiru',
  'Makadara', 'Kariobangi', 'Mathare', 'Huruma', 'Dandora',
  'Imara Daima', 'Nyayo Estate', 'Madaraka', 'Nairobi West', 'Adams Arcade'
]

const WEATHER_OPTIONS = ['Clear', 'Cloudy', 'Rainy', 'Clear/Dry', 'Partly Cloudy']

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

const determineTripType = (pickup, dropoff) => {
  if (dropoff === 'JKIA' || pickup === 'JKIA') return 'Airport Route'
  if (dropoff === 'CBD') return 'Inbound to CBD'
  if (pickup === 'CBD') return 'Outbound from CBD'
  if (dropoff === 'Upper Hill' || pickup === 'Upper Hill') return 'Upper Hill Bound'
  return 'Cross-town'
}

function Sidebar({
  selectedZones,
  setSelectedZones,
  prediction,
  setPrediction,
  selectedTime,
  setSelectedTime,
  dominantRoad: propDominantRoad,
  setDominantRoad: propSetDominantRoad,
  setTripDetails,
  user,
  tripHistory = [],
  historyLoading = false
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [saveMessage, setSaveMessage] = useState('')
  const [weather, setWeather] = useState('Clear')
  const [tripPurpose, setTripPurpose] = useState('Commute')
  const [tripTypeDisplay, setTripTypeDisplay] = useState('')
  const [dominantRoad, setDominantRoad] = useState('')
  const [distance, setDistance] = useState(null)
  const [travelTime, setTravelTime] = useState(null)
  const [availableRoads, setAvailableRoads] = useState([])
  const [recommendedRoad, setRecommendedRoad] = useState('')
  const [roadStatus, setRoadStatus] = useState('') 

  useEffect(() => {
    if (propSetDominantRoad) {
      propSetDominantRoad(dominantRoad)
    }
  }, [dominantRoad, propSetDominantRoad])

  useEffect(() => {
    if (selectedZones.pickup && selectedZones.dropoff) {
      const pickupCoords = ZONE_COORDINATES[selectedZones.pickup]
      const dropoffCoords = ZONE_COORDINATES[selectedZones.dropoff]
      
      if (pickupCoords && dropoffCoords) {
        const dist = calculateDistance(
          pickupCoords[0], pickupCoords[1],
          dropoffCoords[0], dropoffCoords[1]
        )
        setDistance(parseFloat(dist.toFixed(1)))
        
        const roads = getAvailableRoads(selectedZones.pickup, selectedZones.dropoff)
        const recommended = getRecommendedRoad(selectedZones.pickup, selectedZones.dropoff)
        
        let baseSpeed = 30
        
        if (recommended) {
          if (recommended.includes('Highway') || recommended.includes('Bypass') || recommended.includes('Thika')) {
            baseSpeed = 50
          } else if (recommended.includes('Expressway')) {
            baseSpeed = 60
          } else if (recommended.includes('Road')) {
            baseSpeed = 35
          }
        }
        
        const hour = selectedTime.getHours()
        const isPeakHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)
        
        let congestionFactor = 1.0
        if (isPeakHour) {
          congestionFactor = 0.6
        } else if (hour >= 10 && hour <= 16) {
          congestionFactor = 0.85
        } else {
          congestionFactor = 1.0
        }
        
        const avgSpeed = baseSpeed * congestionFactor
        
        const estimatedTime = Math.round((dist / avgSpeed) * 60)
        setTravelTime(estimatedTime)
        
        const type = determineTripType(selectedZones.pickup, selectedZones.dropoff)
        setTripTypeDisplay(type)
        
        const finalRoads = roads && roads.length > 0 ? roads : [
          'Waiyaki Way', 'Thika Road', 'Mombasa Road', 'Ngong Road', 
          'Uhuru Highway', 'Jogoo Road', 'Outer Ring Road', 'Southern Bypass', 
          'Ring Road Kileleshwa', 'Langata Road', 'Magadi Road'
        ]
        
        setAvailableRoads(finalRoads)
        setRecommendedRoad(recommended || finalRoads[0])
        setDominantRoad(recommended || finalRoads[0])
        setRoadStatus('recommended')
        if (setTripDetails) {
          const spd = baseSpeed * congestionFactor
          setTripDetails({
            distance: parseFloat(dist.toFixed(1)),
            travelTime: Math.round((dist / spd) * 60),
            avgSpeed: parseFloat(spd.toFixed(1))
          })
        }      }
    } else {
      setDistance(null)
      setTravelTime(null)
      setAvailableRoads([])
      setRecommendedRoad('')
      setDominantRoad('')
      setTripTypeDisplay('')
      setRoadStatus('')
    }
  }, [selectedZones.pickup, selectedZones.dropoff, selectedTime])

  const handleRoadChange = (newRoad) => {
    setDominantRoad(newRoad)
    if (newRoad === recommendedRoad) {
      setRoadStatus('recommended')
    } else {
      setRoadStatus('alternative')
    }
  }

  const handlePredict = async () => {
    if (!selectedZones.pickup || !selectedZones.dropoff) {
      setError('Please select both pickup and dropoff zones')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const hour = selectedTime.getHours()
      const dayOfWeek = selectedTime.getDay()
      const month = selectedTime.getMonth() + 1
      const isPeakHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19) ? 1 : 0

      const weatherMapping = {
        'Clear': 'Clear',
        'Cloudy': 'Cloudy',
        'Rainy': 'Rainy',
        'Clear/Dry': 'Clear',
        'Partly Cloudy': 'Cloudy'
      }
      
      const mappedWeather = weatherMapping[weather] || 'Clear'

      const zoneMapping = {
        'Langata': 'Karen',
        'Rongai': 'Karen',
        'Ngong': 'Karen',
        'Embakasi': 'Pipeline',
        'Eastleigh': 'Donholm',
        'Ngara': 'CBD',
        'Pangani': 'Parklands',
        'Hurlingham': 'Kilimani',
        'Kileleshwa': 'Kilimani',
        'Spring Valley': 'Westlands',
        'Loresho': 'Westlands',
        'Ridgeways': 'Roysambu',
        'Gigiri': 'Westlands',
        'Rosslyn': 'Westlands',
        'Kitisuru': 'Westlands',
        'Kahawa': 'Kasarani',
        'Zimmerman': 'Kasarani',
        'Thome': 'Kasarani',
        'Syokimau': 'JKIA',
        'Mlolongo': 'JKIA',
        'Athi River': 'JKIA',
        'Kitengela': 'JKIA',
        'Ruiru': 'Githurai',
        'Juja': 'Githurai',
        'Thika': 'Githurai',
        'Kiambu': 'Ruaka',
        'Limuru': 'Kikuyu',
        'Banana': 'Kikuyu',
        'South B': 'South C',
        'Buruburu': 'Umoja',
        'Komarock': 'Umoja',
        'Kayole': 'Umoja',
        'Njiru': 'Pipeline',
        'Makadara': 'Donholm',
        'Kariobangi': 'Kasarani',
        'Mathare': 'Kasarani',
        'Huruma': 'Kasarani',
        'Dandora': 'Mwiki',
        'Imara Daima': 'JKIA',
        'Nyayo Estate': 'South C',
        'Madaraka': 'South C',
        'Nairobi West': 'Kilimani',
        'Adams Arcade': 'Kilimani',
        'Runda': 'Westlands',
        'Muthaiga': 'Parklands',
        'galleria mall': 'Westlands',
        'Hurling ham': 'Kilimani'
      }

      const mappedPickup = zoneMapping[selectedZones.pickup] || selectedZones.pickup
      const mappedDropoff = zoneMapping[selectedZones.dropoff] || selectedZones.dropoff

      console.log('Original zones:', selectedZones.pickup, '→', selectedZones.dropoff)
      console.log('Mapped zones:', mappedPickup, '→', mappedDropoff)

      const API_URL = import.meta.env.VITE_API_URL || '/api'

      const response = await axios.post(`${API_URL}/predict`, {
        weather: mappedWeather,
        trip_purpose: tripPurpose,
        trip_type: tripTypeDisplay,
        pickup_zone: mappedPickup,
        dropoff_zone: mappedDropoff,
        dominant_road: ROAD_TO_TRAINING[dominantRoad] || dominantRoad,
        trip_distance_km: distance || 10,
        travel_time_min: travelTime || 25,
        avg_speed_kmh: distance && travelTime ? (distance / travelTime) * 60 : 24,
        is_peak_hour: isPeakHour,
        hour: hour,
        day_of_week: dayOfWeek,
        month: month
      })

      setPrediction(response.data)

      const token = localStorage.getItem('token')
      if (token) {
        try {
          await axios.post(`${API_URL}/trips/save`, {
            pickup_zone: selectedZones.pickup,
            dropoff_zone: selectedZones.dropoff,
            dominant_road: dominantRoad,
            trip_type: tripTypeDisplay,
            weather: mappedWeather,
            trip_purpose: tripPurpose,
            distance_km: distance || 10,
            travel_time_min: travelTime || 25,
            avg_speed_kmh: distance && travelTime ? (distance / travelTime) * 60 : 24,
            congestion_level: response.data?.congestion_level || null,
            congestion_score: response.data?.congestion_score || null,
            trip_datetime: selectedTime.toISOString()
          }, {
            headers: { Authorization: `Bearer ${token}` }
          })
          setSaveMessage('Trip saved to your history.')
        } catch (_) {
          setSaveMessage('Prediction done, but trip could not be saved.')
        }
      } else {
        setSaveMessage('')
      }
    } catch (err) {
      console.error('Prediction error:', err)
      console.error('Error response:', err.response?.data)
      setError(err.response?.data?.detail || 'Failed to get prediction')
    } finally {
      setLoading(false)
    }
  }

  const formatDateTimeLocal = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const handleTimeChange = (e) => {
    const newDate = new Date(e.target.value)
    setSelectedTime(newDate)
  }

  return (
    <Paper
      elevation={3}
      sx={{
        width: '100%',
        minHeight: '100%',
        p: 2.5,
        overflowY: 'visible',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        background: 'linear-gradient(to bottom, #f8f9fa 0%, #ffffff 100%)',
        boxSizing: 'border-box',
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: '#f1f1f1',
        },
        '&::-webkit-scrollbar-thumb': {
          background: '#888',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: '#555',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <DirectionsIcon color="primary" />
        <Typography variant="h6" fontWeight="600">
          Trip Planner
        </Typography>
      </Box>

      <Card variant="outlined" sx={{ bgcolor: '#fff', zIndex: 1 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Autocomplete
            options={NAIROBI_ZONES}
            value={selectedZones.pickup}
            onChange={(event, newValue) => {
              setSelectedZones({ ...selectedZones, pickup: newValue || '' })
            }}
            freeSolo
            renderInput={(params) => (
              <TextField
                {...params}
                label="Pickup Zone"
                placeholder="Type any location in Nairobi..."
                size="small"
                helperText="Enter any place name (e.g., Galleria Mall, Sarit Centre)"
              />
            )}
            sx={{ mb: 1.5 }}
            disableClearable={false}
            openOnFocus={true}
            autoHighlight
            filterOptions={(options, { inputValue }) => {
              if (!inputValue) return options.slice(0, 10)
              return options.filter(option =>
                option.toLowerCase().includes(inputValue.toLowerCase())
              ).slice(0, 10)
            }}
          />

          <Autocomplete
            options={NAIROBI_ZONES}
            value={selectedZones.dropoff}
            onChange={(event, newValue) => {
              setSelectedZones({ ...selectedZones, dropoff: newValue || '' })
            }}
            freeSolo
            renderInput={(params) => (
              <TextField
                {...params}
                label="Dropoff Zone"
                placeholder="Type any location in Nairobi..."
                size="small"
                helperText="Enter any place name (e.g., Westgate Mall, Village Market)"
              />
            )}
            disableClearable={false}
            openOnFocus={true}
            autoHighlight
            filterOptions={(options, { inputValue }) => {
              if (!inputValue) return options.slice(0, 10)
              return options.filter(option =>
                option.toLowerCase().includes(inputValue.toLowerCase())
              ).slice(0, 10)
            }}
          />
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ bgcolor: '#fff', zIndex: 1 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTimeIcon fontSize="small" />
            Time & Conditions
          </Typography>

          <TextField
            label="Departure Time"
            type="datetime-local"
            value={formatDateTimeLocal(selectedTime)}
            onChange={handleTimeChange}
            fullWidth
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 1.5 }}
          />

          <TextField
            select
            label="Weather"
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            fullWidth
            size="small"
            sx={{ mb: 1.5 }}
          >
            {WEATHER_OPTIONS.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Trip Purpose"
            value={tripPurpose}
            onChange={(e) => setTripPurpose(e.target.value)}
            fullWidth
            size="small"
          >
            <MenuItem value="Commute">Commute</MenuItem>
            <MenuItem value="Business">Business</MenuItem>
            <MenuItem value="Leisure">Leisure</MenuItem>
            <MenuItem value="Airport">Airport</MenuItem>
            <MenuItem value="Shopping">Shopping</MenuItem>
          </TextField>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ bgcolor: '#e3f2fd', zIndex: 1 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="subtitle2" color="primary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <RouteIcon fontSize="small" />
            Auto-Generated Trip Details
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {selectedZones.pickup && selectedZones.dropoff ? (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'white', borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Trip Type:</Typography>
                  <Typography variant="body2" fontWeight="600">{tripTypeDisplay}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'white', borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Dominant Road:</Typography>
                  <Typography variant="body2" fontWeight="600" sx={{ color: '#8B0000' }}>
                    {dominantRoad} {dominantRoad === recommendedRoad ? '⭐' : ''}
                  </Typography>
                </Box>

                <TextField
                  select
                  label="Change Road"
                  value={dominantRoad}
                  onChange={(e) => handleRoadChange(e.target.value)}
                  fullWidth
                  size="small"
                >
                  {availableRoads.map((road) => (
                    <MenuItem key={road} value={road}>
                      {road} {road === recommendedRoad && '⭐'}
                    </MenuItem>
                  ))}
                </TextField>

                {roadStatus === 'alternative' && (
                  <Typography variant="caption" color="warning.main">
                    ⚠️ Alternative route selected
                  </Typography>
                )}
              </>
            ) : (
              <Box sx={{ p: 1, textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary">
                  Select pickup and dropoff to see details
                </Typography>
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      <Button
        variant="contained"
        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SpeedIcon />}
        onClick={handlePredict}
        disabled={loading || !selectedZones.pickup || !selectedZones.dropoff}
        fullWidth
        size="large"
        sx={{
          mt: 1,
          py: 1.5,
          color: '#ffffff',
          background: 'linear-gradient(45deg, #8B0000 30%, #DC143C 90%)',
          boxShadow: '0 3px 5px 2px rgba(139, 0, 0, .3)',
          zIndex: 1,
          '&:hover': {
            background: 'linear-gradient(45deg, #5C0000 30%, #8B0000 90%)',
          },
          '&.Mui-disabled': {
            color: 'rgba(255, 255, 255, 0.5)',
          }
        }}
      >
        Predict Traffic
      </Button>

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ zIndex: 1 }}>
          {error}
        </Alert>
      )}
      {saveMessage && (
        <Alert severity={saveMessage.includes('could not') ? 'warning' : 'success'} onClose={() => setSaveMessage('')} sx={{ zIndex: 1 }}>
          {saveMessage}
        </Alert>
      )}
    </Paper>
  )
}

export default Sidebar
