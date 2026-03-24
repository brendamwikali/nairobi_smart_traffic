import React from 'react'
import {
  Box,
  Paper,
  Typography,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material'

function levelColor(level) {
  if (level === 'High') return 'error'
  if (level === 'Moderate') return 'warning'
  if (level === 'Low') return 'success'
  return 'default'
}

function fmtDate(value) {
  if (!value) return 'N/A'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString()
}

function MyTrips({ user, tripHistory = [], historyLoading = false }) {
  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">Login to view your saved trips.</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2.5, height: '100%', boxSizing: 'border-box' }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        My Trips
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Saved trips for {user.username}
      </Typography>

      {historyLoading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={18} />
          <Typography variant="body2">Loading trips...</Typography>
        </Box>
      )}

      {!historyLoading && tripHistory.length === 0 && (
        <Alert severity="info">No saved trips yet. Run a prediction to save one.</Alert>
      )}

      {!historyLoading && tripHistory.length > 0 && (
        <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 240px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell>Route</TableCell>
                <TableCell>Road</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Weather</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Score</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tripHistory.map((trip) => (
                <TableRow key={trip.id} hover>
                  <TableCell>{trip.pickup_zone} {'->'} {trip.dropoff_zone}</TableCell>
                  <TableCell>{trip.dominant_road || 'N/A'}</TableCell>
                  <TableCell>{trip.trip_purpose || 'N/A'}</TableCell>
                  <TableCell>{trip.weather || 'N/A'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={trip.congestion_level || 'Unknown'}
                      color={levelColor(trip.congestion_level)}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{trip.congestion_score ?? 'N/A'}</TableCell>
                  <TableCell>{fmtDate(trip.trip_datetime || trip.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}

export default MyTrips
