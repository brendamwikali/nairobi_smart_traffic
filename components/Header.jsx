import { useState } from 'react'
import {
  AppBar, Toolbar, Typography, Box, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Alert, IconButton, Menu, MenuItem, Avatar
} from '@mui/material'
import TrafficIcon from '@mui/icons-material/Traffic'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import PersonIcon from '@mui/icons-material/Person'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function Header({ user, setUser }) {
  const [dialog, setDialog] = useState(null)
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      if (dialog === 'register') {
        await axios.post(`${API_URL}/auth/register`, form)
        setDialog('login')
        setError('')
        setForm(f => ({ ...f, password: '' }))
      } else {
        const res = await axios.post(`${API_URL}/auth/login`, {
          email: form.email,
          password: form.password
        })
        localStorage.setItem('token', res.data.token)
        setUser({ username: res.data.username, id: res.data.user_id, token: res.data.token })
        setDialog(null)
        setForm({ username: '', email: '', password: '' })
      }
    } catch (e) {
      setError(e.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      })
    } catch (_) {}
    localStorage.removeItem('token')
    setUser(null)
    setAnchorEl(null)
  }

  const openDialog = (type) => {
    setDialog(type)
    setError('')
    setForm({ username: '', email: '', password: '' })
  }

  return (
    <>
      <AppBar position="static" sx={{
        background: 'linear-gradient(90deg, #8B0000 0%, #A52A2A 50%, #DC143C 100%)',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <Toolbar>
          <TrafficIcon sx={{ mr: 2, fontSize: 32 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h5" fontWeight="600">Nairobi Smart Traffic System</Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>Real-time Traffic Prediction & Analytics</Typography>
          </Box>
          <Chip icon={<TrendingUpIcon />} label="ML Powered" color="success" sx={{ fontWeight: 600, mr: 2 }} />

          {user ? (
            <>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ color: '#fff' }}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: '#5C0000', fontSize: 14 }}>
                  {user.username[0].toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem disabled>
                  <Typography variant="body2" color="text.secondary">Signed in as <strong>{user.username}</strong></Typography>
                </MenuItem>
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="outlined" size="small" onClick={() => openDialog('login')}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff' } }}>
                Login
              </Button>
              <Button variant="contained" size="small" onClick={() => openDialog('register')}
                sx={{ bgcolor: '#5C0000', '&:hover': { bgcolor: '#3a0000' } }}>
                Register
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Dialog open={Boolean(dialog)} onClose={() => setDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>{dialog === 'register' ? 'Create Account' : 'Sign In'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          {error && <Alert severity="error">{error}</Alert>}
          {dialog === 'register' && (
            <TextField label="Username" size="small" value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))} fullWidth />
          )}
          <TextField label="Email" size="small" type="email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))} fullWidth />
          <TextField label="Password" size="small" type="password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            fullWidth onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
            {dialog === 'register'
              ? <>Already have an account? <Button size="small" onClick={() => openDialog('login')}>Sign in</Button></>
              : <>No account? <Button size="small" onClick={() => openDialog('register')}>Register</Button></>
            }
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading}
            sx={{ bgcolor: '#8B0000', '&:hover': { bgcolor: '#5C0000' } }}>
            {dialog === 'register' ? 'Create Account' : 'Sign In'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Header
