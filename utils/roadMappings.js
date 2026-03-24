// Comprehensive Nairobi Road Network Mappings
// Based on actual Nairobi geography and common routes

export const ZONE_COORDINATES = {
  'CBD': [-1.2864, 36.8172],
  'Westlands': [-1.2676, 36.8070],
  'Kilimani': [-1.2921, 36.7820],
  'Parklands': [-1.2630, 36.8270],
  'Upper Hill': [-1.2921, 36.8219],
  'Karen': [-1.3197, 36.7070],
  'Lavington': [-1.2833, 36.7667],
  'Kasarani': [-1.2197, 36.8970],
  'Roysambu': [-1.2364, 36.8697],
  'Ruaka': [-1.1833, 36.8333],
  'Kikuyu': [-1.2500, 36.6667],
  'Donholm': [-1.2833, 36.8833],
  'Umoja': [-1.2667, 36.8833],
  'Pipeline': [-1.3167, 36.8500],
  'South C': [-1.3167, 36.8333],
  'Mwiki': [-1.2000, 36.9000],
  'Githurai': [-1.1667, 36.9000],
  'JKIA': [-1.3192, 36.9278],
  'Langata': [-1.3520, 36.7650],
  'Rongai': [-1.3900, 36.7100],
  'Ngong': [-1.3520, 36.6520],
  // Extended zones
  'Embakasi': [-1.3200, 36.8900],
  'Eastleigh': [-1.2750, 36.8450],
  'Ngara': [-1.2750, 36.8300],
  'Pangani': [-1.2700, 36.8380],
  'Hurlingham': [-1.2980, 36.7850],
  'Hurling ham': [-1.2980, 36.7850],
  'Kileleshwa': [-1.2870, 36.7820],
  'Spring Valley': [-1.2600, 36.7900],
  'Loresho': [-1.2550, 36.7800],
  'Ridgeways': [-1.2200, 36.8600],
  'Gigiri': [-1.2350, 36.8050],
  'Rosslyn': [-1.2300, 36.8100],
  'Kitisuru': [-1.2450, 36.7900],
  'Kahawa': [-1.1900, 36.9100],
  'Zimmerman': [-1.2050, 36.8900],
  'Thome': [-1.2150, 36.8750],
  'Syokimau': [-1.3500, 36.9000],
  'Mlolongo': [-1.3700, 36.9100],
  'Athi River': [-1.4500, 36.9800],
  'Kitengela': [-1.4750, 36.9600],
  'Ruiru': [-1.1450, 36.9600],
  'Juja': [-1.1050, 37.0150],
  'Thika': [-1.0332, 37.0693],
  'Kiambu': [-1.1717, 36.8356],
  'Limuru': [-1.1117, 36.6417],
  'Banana': [-1.1600, 36.8000],
  'South B': [-1.3100, 36.8300],
  'Buruburu': [-1.2900, 36.8700],
  'Komarock': [-1.2750, 36.9000],
  'Kayole': [-1.2700, 36.9100],
  'Njiru': [-1.2600, 36.9300],
  'Makadara': [-1.2950, 36.8600],
  'Kariobangi': [-1.2550, 36.8800],
  'Mathare': [-1.2600, 36.8550],
  'Huruma': [-1.2500, 36.8600],
  'Dandora': [-1.2450, 36.8950],
  'Imara Daima': [-1.3350, 36.9000],
  'Nyayo Estate': [-1.3100, 36.8200],
  'Madaraka': [-1.3050, 36.8150],
  'Nairobi West': [-1.3100, 36.8100],
  'Adams Arcade': [-1.3000, 36.7800],
  'Runda': [-1.2100, 36.8200],
  'Muthaiga': [-1.2450, 36.8400],
  'Umoja': [-1.2667, 36.8833],
}

// Realistic road waypoints based on actual Nairobi roads
// Updated with more accurate coordinates following actual road paths
export const ROAD_WAYPOINTS = {
  'Waiyaki Way': [
    [-1.2864, 36.8172], // CBD (Uhuru Highway junction)
    [-1.2820, 36.8120], // Museum Hill
    [-1.2780, 36.8080], // Westlands Roundabout approach
    [-1.2740, 36.8050], // ABC Place area
    [-1.2700, 36.8020], // Westlands center
    [-1.2676, 36.8070], // Westlands
    [-1.2650, 36.7950], // Kangemi direction
    [-1.2620, 36.7880], // Towards Kikuyu
    [-1.2600, 36.7800]  // Kikuyu direction
  ],
  
  'Thika Road': [
    [-1.2864, 36.8172], // CBD
    [-1.2820, 36.8220], // Pangani area
    [-1.2780, 36.8280], // Muthaiga area
    [-1.2720, 36.8360], // Garden Estate
    [-1.2650, 36.8450], // Garden City area
    [-1.2580, 36.8540], // Thome
    [-1.2500, 36.8630], // Roysambu area
    [-1.2420, 36.8720], // Kasarani approach
    [-1.2364, 36.8697], // Roysambu
    [-1.2280, 36.8800], // Kasarani
    [-1.2197, 36.8970], // Kasarani center
    [-1.2100, 36.8950], // Mwiki area
    [-1.2000, 36.9000], // Mwiki
    [-1.1850, 36.9000], // Githurai approach
    [-1.1667, 36.9000]  // Githurai
  ],
  
  'Mombasa Road': [
    [-1.2864, 36.8172], // CBD
    [-1.2900, 36.8220], // Industrial Area start
    [-1.2950, 36.8280], // Industrial Area
    [-1.3000, 36.8350], // Imara Daima approach
    [-1.3050, 36.8450], // Imara Daima
    [-1.3100, 36.8580], // Syokimau area
    [-1.3130, 36.8720], // Near JKIA approach
    [-1.3150, 36.8900], // JKIA vicinity
    [-1.3170, 36.9100], // JKIA approach
    [-1.3192, 36.9278]  // JKIA
  ],
  
  'Ngong Road': [
    [-1.2864, 36.8172], // CBD
    [-1.2880, 36.8100], // Kenyatta Hospital area
    [-1.2900, 36.8020], // Kenyatta Hospital
    [-1.2930, 36.7920], // Kilimani approach
    [-1.2950, 36.7850], // Kilimani
    [-1.2980, 36.7750], // Hurlingham
    [-1.3020, 36.7650], // Adams Arcade
    [-1.3080, 36.7500], // Ngong Road Forest
    [-1.3130, 36.7350], // Karen approach
    [-1.3180, 36.7200], // Karen
    [-1.3197, 36.7070]  // Karen center
  ],
  
  'Uhuru Highway': [
    [-1.2864, 36.8172], // CBD
    [-1.2875, 36.8180], // Nyayo House
    [-1.2890, 36.8195], // Nairobi Hospital area
    [-1.2905, 36.8210], // Upper Hill approach
    [-1.2921, 36.8219], // Upper Hill
    [-1.2940, 36.8235], // Bunyala Road junction
    [-1.2965, 36.8260], // Southern Bypass approach
    [-1.3000, 36.8300]  // Southern Bypass junction
  ],
  
  'Jogoo Road': [
    [-1.2864, 36.8172], // CBD
    [-1.2855, 36.8250], // Makadara approach
    [-1.2850, 36.8350], // Makadara
    [-1.2845, 36.8480], // Buruburu approach
    [-1.2840, 36.8600], // Buruburu
    [-1.2838, 36.8700], // Donholm approach
    [-1.2833, 36.8833], // Donholm
    [-1.2820, 36.8900], // Towards Umoja
    [-1.2750, 36.8870], // Umoja approach
    [-1.2667, 36.8833]  // Umoja
  ],
  
  'Outer Ring Road': [
    [-1.2833, 36.7667], // Lavington
    [-1.2780, 36.7750], // Westlands connection
    [-1.2720, 36.7850], // Parklands area
    [-1.2650, 36.7980], // Parklands
    [-1.2580, 36.8120], // Kasarani direction
    [-1.2500, 36.8280], // Ruaraka
    [-1.2420, 36.8450], // Roysambu approach
    [-1.2364, 36.8697], // Roysambu
    [-1.2280, 36.8850], // Kasarani approach
    [-1.2197, 36.8970]  // Kasarani
  ],
  
  'Southern Bypass': [
    [-1.3197, 36.7070], // Karen
    [-1.3220, 36.7250], // Langata approach
    [-1.3240, 36.7450], // Langata
    [-1.3220, 36.7650], // Nyayo Stadium area
    [-1.3200, 36.7850], // South B approach
    [-1.3180, 36.8050], // South B
    [-1.3167, 36.8333], // South C
    [-1.3160, 36.8500], // Pipeline
    [-1.3150, 36.8700]  // Towards Mombasa Road
  ],
  
  'Ring Road Kileleshwa': [
    [-1.2864, 36.8172], // CBD
    [-1.2855, 36.8050], // Milimani
    [-1.2870, 36.7950], // Kileleshwa approach
    [-1.2900, 36.7850], // Kileleshwa
    [-1.2921, 36.7820], // Kilimani
    [-1.2940, 36.7780], // Lavington direction
    [-1.2920, 36.7720], // Lavington approach
    [-1.2833, 36.7667]  // Lavington
  ],
  
  'Langata Road': [
    [-1.2864, 36.8172], // CBD
    [-1.2950, 36.8120], // Nyayo Stadium approach
    [-1.3000, 36.8100], // Nyayo Stadium
    [-1.3080, 36.8000], // Nairobi National Park gate
    [-1.3150, 36.7900], // Langata approach
    [-1.3200, 36.7800], // Langata
    [-1.3260, 36.7650], // Karen direction
    [-1.3320, 36.7500], // Towards Rongai
    [-1.3380, 36.7350], // Rongai approach
    [-1.3450, 36.7200], // Rongai
    [-1.3500, 36.7100]  // Rongai center
  ],
  
  'Magadi Road': [
    [-1.3500, 36.7100], // Rongai
    [-1.3470, 36.7150], // Rongai center
    [-1.3440, 36.7220], // Towards Ngong
    [-1.3400, 36.7320], // Ngong direction
    [-1.3360, 36.7450], // Ngong approach
    [-1.3330, 36.7580], // Karen area
    [-1.3280, 36.7720], // Towards Langata
    [-1.3250, 36.7800]  // Langata area
  ]
}

// Roads that exist in the training dataset (exact values)
export const TRAINING_ROADS = [
  'Eastern Bypass',
  'Mombasa Road',
  'Ngong Road',
  'Northern Bypass',
  'Ring Road Kileleshwa',
  'Southern Bypass',
  'Thika Road',
  'Waiyaki Way',
  "['Hospital Road', 'Kenyatta Avenue']",
  "['Jogoo Road', 'Outer Ring Road']",
  "['Jogoo Road']",
  "['Limuru Road', \"Murang'a Road\"]",
  "['Mombasa Road', 'Muhoho Avenue']",
  "['Ngong Road', 'Argwings Kodhek']",
  "['Ngong Road', 'Langata Road']",
  "['Thika Road', 'Mwiki Road']",
  "['Thika Road']",
  "['Waiyaki Way', 'Parklands Road']",
]

// Display-friendly name → training dataset value
export const ROAD_TO_TRAINING = {
  'Eastern Bypass': 'Eastern Bypass',
  'Mombasa Road': 'Mombasa Road',
  'Ngong Road': 'Ngong Road',
  'Northern Bypass': 'Northern Bypass',
  'Ring Road Kileleshwa': 'Ring Road Kileleshwa',
  'Southern Bypass': 'Southern Bypass',
  'Thika Road': 'Thika Road',
  'Waiyaki Way': 'Waiyaki Way',
  'Jogoo Road': "['Jogoo Road']",
  'Outer Ring Road': "['Jogoo Road', 'Outer Ring Road']",
  'Langata Road': "['Ngong Road', 'Langata Road']",
  'Argwings Kodhek Road': "['Ngong Road', 'Argwings Kodhek']",
  'Limuru Road': "['Limuru Road', \"Murang'a Road\"]",
  "Murang'a Road": "['Limuru Road', \"Murang'a Road\"]",
  'Mwiki Road': "['Thika Road', 'Mwiki Road']",
  'Parklands Road': "['Waiyaki Way', 'Parklands Road']",
  'Hospital Road': "['Hospital Road', 'Kenyatta Avenue']",
  'Kenyatta Avenue': "['Hospital Road', 'Kenyatta Avenue']",
  'Muhoho Avenue': "['Mombasa Road', 'Muhoho Avenue']",
  // Unmapped roads → closest training road
  'Uhuru Highway': 'Mombasa Road',
  'Magadi Road': 'Ngong Road',
  'Haile Selassie Avenue': 'Ring Road Kileleshwa',
  'Valley Road': 'Ngong Road',
  'Gitanga Road': 'Ngong Road',
  'Mbagathi Way': 'Ngong Road',
  'Lenana Road': 'Ngong Road',
  'James Gichuru Road': 'Waiyaki Way',
  'Peponi Road': 'Waiyaki Way',
  'Riverside Drive': 'Waiyaki Way',
  'Westlands Road': 'Waiyaki Way',
  'Rhapta Road': 'Waiyaki Way',
  'Mpaka Road': 'Waiyaki Way',
  'Red Hill Road': 'Waiyaki Way',
  'Forest Road': 'Waiyaki Way',
  'Kiambu Road': 'Thika Road',
  'Kamiti Road': 'Thika Road',
  'Ruaraka Road': 'Thika Road',
  'Kasarani Road': 'Thika Road',
  'Baba Dogo Road': 'Thika Road',
  'Enterprise Road': 'Mombasa Road',
  'Lusaka Road': 'Mombasa Road',
  'Likoni Road': 'Mombasa Road',
  'Kangundo Road': 'Mombasa Road',
  'Outering Road': 'Ring Road Kileleshwa',
  'Inner Ring Road': 'Ring Road Kileleshwa',
  'Ngara Road': 'Ring Road Kileleshwa',
  'Racecourse Road': 'Ring Road Kileleshwa',
  'State House Road': 'Ngong Road',
  'Dennis Pritt Road': 'Ngong Road',
  'Elgeyo Marakwet Road': 'Ngong Road',
}
// Format: 'pickup-dropoff': [primary_road, alternative_roads...]
export const ROUTE_ROAD_MAPPINGS = {
  // CBD Routes
  'CBD-Westlands': {
    primary: 'Waiyaki Way',
    alternatives: ['Ring Road Kileleshwa', 'Outer Ring Road'],
    recommended: 'Waiyaki Way'
  },
  'CBD-JKIA': {
    primary: 'Mombasa Road',
    alternatives: ['Uhuru Highway'],
    recommended: 'Mombasa Road'
  },
  'CBD-Kasarani': {
    primary: 'Thika Road',
    alternatives: ['Outer Ring Road'],
    recommended: 'Thika Road'
  },
  'CBD-Karen': {
    primary: 'Ngong Road',
    alternatives: ['Southern Bypass'],
    recommended: 'Ngong Road'
  },
  'CBD-Upper Hill': {
    primary: 'Uhuru Highway',
    alternatives: ['Ngong Road'],
    recommended: 'Uhuru Highway'
  },
  'CBD-Kilimani': {
    primary: 'Ngong Road',
    alternatives: ['Ring Road Kileleshwa'],
    recommended: 'Ngong Road'
  },
  'CBD-Donholm': {
    primary: 'Jogoo Road',
    alternatives: ['Outer Ring Road'],
    recommended: 'Jogoo Road'
  },
  'CBD-Umoja': {
    primary: 'Jogoo Road',
    alternatives: ['Outer Ring Road'],
    recommended: 'Jogoo Road'
  },
  'CBD-Roysambu': {
    primary: 'Thika Road',
    alternatives: ['Outer Ring Road'],
    recommended: 'Thika Road'
  },
  'CBD-Githurai': {
    primary: 'Thika Road',
    alternatives: [],
    recommended: 'Thika Road'
  },
  'CBD-Parklands': {
    primary: 'Outer Ring Road',
    alternatives: ['Waiyaki Way'],
    recommended: 'Outer Ring Road'
  },
  'CBD-Lavington': {
    primary: 'Ring Road Kileleshwa',
    alternatives: ['Ngong Road'],
    recommended: 'Ring Road Kileleshwa'
  },
  'CBD-South C': {
    primary: 'Southern Bypass',
    alternatives: ['Uhuru Highway'],
    recommended: 'Southern Bypass'
  },
  'CBD-Pipeline': {
    primary: 'Southern Bypass',
    alternatives: ['Mombasa Road'],
    recommended: 'Southern Bypass'
  },
  
  // Westlands Routes
  'Westlands-Kasarani': {
    primary: 'Outer Ring Road',
    alternatives: ['Thika Road'],
    recommended: 'Outer Ring Road'
  },
  'Westlands-Karen': {
    primary: 'Waiyaki Way',
    alternatives: ['Ngong Road'],
    recommended: 'Waiyaki Way'
  },
  'Westlands-JKIA': {
    primary: 'Waiyaki Way',
    alternatives: ['Mombasa Road'],
    recommended: 'Waiyaki Way'
  },
  
  // JKIA Routes
  'JKIA-Westlands': {
    primary: 'Mombasa Road',
    alternatives: ['Southern Bypass'],
    recommended: 'Mombasa Road'
  },
  'JKIA-Kasarani': {
    primary: 'Mombasa Road',
    alternatives: ['Thika Road'],
    recommended: 'Mombasa Road'
  },
  
  // Karen Routes
  'Karen-Westlands': {
    primary: 'Ngong Road',
    alternatives: ['Waiyaki Way'],
    recommended: 'Ngong Road'
  },
  'Karen-JKIA': {
    primary: 'Southern Bypass',
    alternatives: ['Mombasa Road'],
    recommended: 'Southern Bypass'
  },
  
  // Langata Routes
  'Langata-Rongai': {
    primary: 'Langata Road',
    alternatives: ['Magadi Road', 'Ngong Road'],
    recommended: 'Langata Road'
  },
  'Langata-Ngong': {
    primary: 'Langata Road',
    alternatives: ['Ngong Road'],
    recommended: 'Langata Road'
  },
  'Langata-CBD': {
    primary: 'Langata Road',
    alternatives: ['Ngong Road'],
    recommended: 'Langata Road'
  },
  'Langata-Karen': {
    primary: 'Langata Road',
    alternatives: ['Ngong Road'],
    recommended: 'Langata Road'
  },
  
  // Rongai Routes
  'Rongai-Ngong': {
    primary: 'Magadi Road',
    alternatives: ['Langata Road'],
    recommended: 'Magadi Road'
  },
  'Rongai-CBD': {
    primary: 'Magadi Road',
    alternatives: ['Langata Road', 'Ngong Road'],
    recommended: 'Magadi Road'
  },
  'Rongai-Karen': {
    primary: 'Magadi Road',
    alternatives: ['Langata Road'],
    recommended: 'Magadi Road'
  }
}

// ─── Smart coordinate-based road recommendation ───────────────────────────────
// Determines the correct road based on actual geography of pickup/dropoff zones.
// Each road is defined by its corridor (bounding box + direction).

const ROAD_CORRIDORS = [
  // name, minLat, maxLat, minLng, maxLng, direction ('EW'=east-west, 'NS'=north-south, 'any')
  { name: 'Thika Road',           minLat: -1.29, maxLat: -1.10, minLng: 36.81, maxLng: 36.92, dir: 'NS' },
  { name: 'Mombasa Road',         minLat: -1.45, maxLat: -1.28, minLng: 36.81, maxLng: 36.95, dir: 'NS' },
  { name: 'Ngong Road',           minLat: -1.33, maxLat: -1.27, minLng: 36.70, maxLng: 36.82, dir: 'EW' },
  { name: 'Waiyaki Way',          minLat: -1.29, maxLat: -1.25, minLng: 36.75, maxLng: 36.83, dir: 'EW' },
  { name: 'Southern Bypass',      minLat: -1.35, maxLat: -1.29, minLng: 36.70, maxLng: 36.88, dir: 'EW' },
  { name: 'Eastern Bypass',       minLat: -1.32, maxLat: -1.20, minLng: 36.88, maxLng: 36.98, dir: 'NS' },
  { name: 'Northern Bypass',      minLat: -1.22, maxLat: -1.16, minLng: 36.78, maxLng: 36.92, dir: 'EW' },
  { name: 'Ring Road Kileleshwa', minLat: -1.30, maxLat: -1.27, minLng: 36.76, maxLng: 36.83, dir: 'any' },
  { name: 'Langata Road',         minLat: -1.36, maxLat: -1.28, minLng: 36.73, maxLng: 36.82, dir: 'any' },
  { name: 'Outer Ring Road',      minLat: -1.30, maxLat: -1.22, minLng: 36.84, maxLng: 36.92, dir: 'NS' },
  { name: 'Jogoo Road',           minLat: -1.30, maxLat: -1.26, minLng: 36.82, maxLng: 36.90, dir: 'EW' },
  { name: 'Magadi Road',          minLat: -1.42, maxLat: -1.32, minLng: 36.68, maxLng: 36.76, dir: 'NS' },
]

// Score how well a road corridor fits a route between two coordinates
const scoreRoad = (road, pLat, pLng, dLat, dLng) => {
  const midLat = (pLat + dLat) / 2
  const midLng = (pLng + dLng) / 2
  const dLat_ = Math.abs(dLat - pLat)
  const dLng_ = Math.abs(dLng - pLng)

  // Check if midpoint falls within corridor
  const inBox = midLat >= road.minLat && midLat <= road.maxLat &&
                midLng >= road.minLng && midLng <= road.maxLng

  if (!inBox) return 0

  // Bonus if travel direction matches road direction
  let dirBonus = 1
  if (road.dir === 'NS' && dLat_ > dLng_) dirBonus = 1.5
  if (road.dir === 'EW' && dLng_ > dLat_) dirBonus = 1.5

  // Score based on how central the midpoint is in the corridor
  const latCenter = (road.minLat + road.maxLat) / 2
  const lngCenter = (road.minLng + road.maxLng) / 2
  const dist = Math.sqrt(Math.pow(midLat - latCenter, 2) + Math.pow(midLng - lngCenter, 2))

  return (1 / (dist + 0.01)) * dirBonus
}

export const getRecommendedRoad = (pickup, dropoff) => {
  // First check explicit route mappings
  const routeKey = `${pickup}-${dropoff}`
  const reverseKey = `${dropoff}-${pickup}`
  if (ROUTE_ROAD_MAPPINGS[routeKey]) return ROUTE_ROAD_MAPPINGS[routeKey].recommended
  if (ROUTE_ROAD_MAPPINGS[reverseKey]) return ROUTE_ROAD_MAPPINGS[reverseKey].recommended

  // Fall back to coordinate-based scoring
  const pCoords = ZONE_COORDINATES[pickup]
  const dCoords = ZONE_COORDINATES[dropoff]
  if (!pCoords || !dCoords) return 'Ngong Road'

  const [pLat, pLng] = pCoords
  const [dLat, dLng] = dCoords

  let best = null
  let bestScore = 0
  for (const road of ROAD_CORRIDORS) {
    const score = scoreRoad(road, pLat, pLng, dLat, dLng)
    if (score > bestScore) {
      bestScore = score
      best = road.name
    }
  }

  return best || 'Ngong Road'
}

export const getAvailableRoads = (pickup, dropoff) => {
  const routeKey = `${pickup}-${dropoff}`
  const reverseKey = `${dropoff}-${pickup}`
  if (ROUTE_ROAD_MAPPINGS[routeKey]) {
    const r = ROUTE_ROAD_MAPPINGS[routeKey]
    return [r.primary, ...r.alternatives]
  }
  if (ROUTE_ROAD_MAPPINGS[reverseKey]) {
    const r = ROUTE_ROAD_MAPPINGS[reverseKey]
    return [r.primary, ...r.alternatives]
  }

  // Return all roads scored for this route, sorted by relevance
  const pCoords = ZONE_COORDINATES[pickup]
  const dCoords = ZONE_COORDINATES[dropoff]
  if (!pCoords || !dCoords) return Object.keys(ROAD_TO_TRAINING)

  const [pLat, pLng] = pCoords
  const [dLat, dLng] = dCoords

  const scored = ROAD_CORRIDORS
    .map(r => ({ name: r.name, score: scoreRoad(r, pLat, pLng, dLat, dLng) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(r => r.name)

  return scored.length > 0 ? scored : ['Ngong Road', 'Mombasa Road', 'Thika Road', 'Waiyaki Way', 'Southern Bypass']
}

export const getRoadRecommendations = (pickup, dropoff) => {
  const roads = getAvailableRoads(pickup, dropoff)
  return { primary: roads[0], alternatives: roads.slice(1), recommended: roads[0] }
}
