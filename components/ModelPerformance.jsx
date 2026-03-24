import React, { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Divider,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material'
import {
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  Speed as SpeedIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material'
import axios from 'axios'

function ModelPerformance() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [metrics, setMetrics] = useState(null)

  useEffect(() => {
    fetchModelMetrics()
  }, [])

  const fetchModelMetrics = async () => {
    try {
      setLoading(true)
      const API_URL = import.meta.env.VITE_API_URL || '/api'
      const response = await axios.get(`${API_URL}/model/evaluation`)
      setMetrics(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load model performance metrics')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', p: 4 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    )
  }

  const getAccuracyColor = (value) => {
    if (value >= 85) return 'success'
    if (value >= 70) return 'warning'
    return 'error'
  }

  const topFeatures = Object.entries(metrics.feature_importance)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  return (
    <Box sx={{ p: 3, height: '100%', overflow: 'auto', bgcolor: '#f5f5f5' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AssessmentIcon fontSize="large" color="primary" />
          Model Performance Evaluation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Objective 2.2.4: Standard accuracy metrics for ML model evaluation
        </Typography>
      </Box>

      {/* Overall Performance Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Prediction Accuracy
              </Typography>
              <Typography variant="h4" color="primary">
                {metrics.overall.accuracy_percentage.toFixed(2)}%
              </Typography>
              <Chip 
                label={metrics.overall.accuracy_percentage >= 85 ? "Excellent" : "Good"} 
                color={getAccuracyColor(metrics.overall.accuracy_percentage)}
                size="small"
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                RMSE (Root Mean Squared Error)
              </Typography>
              <Typography variant="h4" color="primary">
                {metrics.overall.rmse.toFixed(4)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Lower is better
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                MAE (Mean Absolute Error)
              </Typography>
              <Typography variant="h4" color="primary">
                {metrics.overall.mae.toFixed(4)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Lower is better
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                R² Score
              </Typography>
              <Typography variant="h4" color="primary">
                {metrics.overall.r2_score.toFixed(4)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Closer to 1 is better
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Additional Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                MAPE (Mean Absolute Percentage Error)
              </Typography>
              <Typography variant="h5" color="primary">
                {metrics.overall.mape.toFixed(2)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={Math.min(100, metrics.overall.mape)} 
                sx={{ mt: 2 }}
                color={metrics.overall.mape < 10 ? "success" : "warning"}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Cross-Validation RMSE
              </Typography>
              <Typography variant="h5" color="primary">
                {metrics.overall.cv_rmse.toFixed(4)}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                5-fold cross-validation score
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance by Congestion Level */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrendingUpIcon />
          Performance by Congestion Level
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          {Object.entries(metrics.by_congestion_level).map(([level, data]) => (
            <Grid item xs={12} md={4} key={level}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom sx={{ textTransform: 'capitalize', fontWeight: 600 }}>
                    {level} Congestion
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">RMSE:</Typography>
                    <Typography variant="body2" fontWeight="600">{data.rmse.toFixed(4)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">MAE:</Typography>
                    <Typography variant="body2" fontWeight="600">{data.mae.toFixed(4)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Samples:</Typography>
                    <Typography variant="body2" fontWeight="600">{data.count.toLocaleString()}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Top Features */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SpeedIcon />
          Top 10 Most Important Features
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Rank</TableCell>
                <TableCell>Feature</TableCell>
                <TableCell align="right">Importance</TableCell>
                <TableCell align="right">Impact</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {topFeatures.map(([feature, importance], index) => (
                <TableRow key={feature}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</TableCell>
                  <TableCell align="right">{importance.toFixed(4)}</TableCell>
                  <TableCell align="right">
                    <LinearProgress 
                      variant="determinate" 
                      value={importance * 100} 
                      sx={{ width: 100 }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Model Information */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircleIcon />
          Model Information
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Model Type:</Typography>
              <Typography variant="body2" fontWeight="600">{metrics.model_info.type}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Number of Estimators:</Typography>
              <Typography variant="body2" fontWeight="600">{metrics.model_info.n_estimators}</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Max Depth:</Typography>
              <Typography variant="body2" fontWeight="600">{metrics.model_info.max_depth}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Training Samples:</Typography>
              <Typography variant="body2" fontWeight="600">{metrics.model_info.training_samples.toLocaleString()}</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  )
}

export default ModelPerformance
