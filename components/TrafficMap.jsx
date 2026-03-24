import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { ZONE_COORDINATES } from '../utils/roadMappings'

const NAIROBI_CENTER = [-1.2921, 36.8219]
const TOMTOM_KEY = 'JrcVSQxJDk2Ta2r3TRvKiDummIguoPJE'

// Fetch real road-following route from TomTom Routing API
const fetchTomTomRoute = async (startCoords, endCoords) => {
  try {
    const [sLat, sLng] = startCoords
    const [eLat, eLng] = endCoords
    const url = `https://api.tomtom.com/routing/1/calculateRoute/${sLat},${sLng}:${eLat},${eLng}/json?key=${TOMTOM_KEY}&routeType=fastest&traffic=true&travelMode=car`
    const res = await fetch(url)
    const data = await res.json()
    if (data.routes && data.routes.length > 0) {
      // TomTom returns points as {latitude, longitude}
      const points = data.routes[0].legs[0].points
      return points.map(p => [p.latitude, p.longitude])
    }
  } catch (e) {
    console.error('TomTom routing failed:', e)
  }
  return null
}

function TrafficMap({ selectedZones, setSelectedZones, selectedTime, dominantRoad }) {
  const [zones, setZones] = useState([])
  const [routePath, setRoutePath] = useState([])
  const [routeLoading, setRouteLoading] = useState(false)

  useEffect(() => {
    setZones([])
  }, [selectedTime])

  useEffect(() => {
    if (selectedZones.pickup && selectedZones.dropoff) {
      const pickupCoords = ZONE_COORDINATES[selectedZones.pickup]
      const dropoffCoords = ZONE_COORDINATES[selectedZones.dropoff]

      if (pickupCoords && dropoffCoords) {
        setRouteLoading(true)
        fetchTomTomRoute(pickupCoords, dropoffCoords).then(path => {
          if (path && path.length > 0) {
            setRoutePath(path)
          } else {
            // Fallback to straight line if API fails
            setRoutePath([pickupCoords, dropoffCoords])
          }
          setRouteLoading(false)
        })
      }
    } else {
      setRoutePath([])
    }
  }, [selectedZones.pickup, selectedZones.dropoff])

  const handleZoneClick = (zoneName) => {
    if (!selectedZones.pickup) {
      setSelectedZones({ ...selectedZones, pickup: zoneName })
    } else if (!selectedZones.dropoff && zoneName !== selectedZones.pickup) {
      setSelectedZones({ ...selectedZones, dropoff: zoneName })
    } else {
      setSelectedZones({ pickup: zoneName, dropoff: '' })
    }
  }

  return (
    <MapContainer
      center={NAIROBI_CENTER}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
    >
      {/* TomTom map tiles - cleaner look */}
      <TileLayer
        url={`https://api.tomtom.com/map/1/tile/basic/main/{z}/{x}/{y}.png?key=${TOMTOM_KEY}`}
        attribution='&copy; <a href="https://www.tomtom.com">TomTom</a>'
        maxZoom={22}
      />

      {routePath.length > 0 && (
        <>
          {/* Shadow */}
          <Polyline positions={routePath} color="#000" weight={10} opacity={0.15} />
          {/* Main route - blue like Google Maps */}
          <Polyline positions={routePath} color="#1a73e8" weight={6} opacity={1} />
          {/* Center highlight */}
          <Polyline positions={routePath} color="#fff" weight={2} opacity={0.4} dashArray="1 8" />
        </>
      )}
    </MapContainer>
  )
}

export default TrafficMap
