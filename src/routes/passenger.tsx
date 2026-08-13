import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Car, Bike, MapPin, CheckCircle2, Loader2 } from 'lucide-react'
import { getPublicConfig } from '../server/config.functions'
import { createTaxiTrip, createMotoTrip, getTrip } from '../server/trips.functions'

export const Route = createFileRoute('/passenger')({
  loader: async () => {
    const config = await getPublicConfig()
    return { config }
  },
  component: Passenger,
})

type Mode = 'choose' | 'taxi-line' | 'taxi-stop' | 'taxi-details' | 'moto-details' | 'waiting' | 'assigned'

function Passenger() {
  const { config } = Route.useLoaderData()
  const [mode, setMode] = useState<Mode>('choose')
  const [lineId, setLineId] = useState<number | null>(null)
  const [stopId, setStopId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [tripId, setTripId] = useState<number | null>(null)
  const [trip, setTrip] = useState<any>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [geoError, setGeoError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (tripId == null) return
    pollRef.current = setInterval(async () => {
      const t = await getTrip({ data: { id: tripId } })
      setTrip(t)
      if (t && t.status === 'assigned') setMode('assigned')
    }, 3000)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [tripId])

  const selectedLine = config.lines.find((l: any) => l.id === lineId)

  async function requestTaxi() {
    if (!lineId || !stopId) return
    setSubmitting(true)
    try {
      const t = await createTaxiTrip({ data: { lineId, stopId, passengerName: name, passengerPhone: phone } })
      setTripId(t.id)
      setTrip(t)
      setMode(t.status === 'assigned' ? 'assigned' : 'waiting')
    } finally {
      setSubmitting(false)
    }
  }

  function requestGeo() {
    setGeoError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoError('No se pudo obtener tu ubicación. Activá el GPS y volvé a intentar.'),
    )
  }

  async function requestMoto() {
    if (!coords) return
    setSubmitting(true)
    try {
      const t = await createMotoTrip({
        data: { passengerLat: coords.lat, passengerLng: coords.lng, passengerName: name, passengerPhone: phone },
      })
      setTripId(t.id)
      setTrip(t)
      setMode(t.status === 'assigned' ? 'assigned' : 'waiting')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/" className="text-gray-500 hover:text-gray-800">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Pedir un viaje</h1>
        </div>

        {mode === 'choose' && (
          <div className="space-y-4">
            <button
              onClick={() => setMode('taxi-line')}
              className="w-full flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 border border-gray-100"
            >
              <div className="bg-blue-500 p-3 rounded-lg">
                <Car className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900">Taxi por línea</p>
                <p className="text-sm text-gray-500">Elegí tu línea y parada</p>
              </div>
            </button>

            <button
              onClick={() => setMode('moto-details')}
              className="w-full flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 border border-gray-100"
            >
              <div className="bg-emerald-500 p-3 rounded-lg">
                <Bike className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900">Moto libre</p>
                <p className="text-sm text-gray-500">Un conductor cercano te busca</p>
              </div>
            </button>
          </div>
        )}

        {mode === 'taxi-line' && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500 mb-2">Elegí una línea</p>
            {config.lines.map((l: any) => (
              <button
                key={l.id}
                onClick={() => {
                  setLineId(l.id)
                  setMode('taxi-stop')
                }}
                className="w-full flex items-center gap-3 bg-white rounded-lg shadow-sm p-4 border border-gray-100 text-left"
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: l.color }} />
                <span className="font-medium text-gray-900">{l.name}</span>
              </button>
            ))}
          </div>
        )}

        {mode === 'taxi-stop' && selectedLine && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500 mb-2">Elegí tu parada en {selectedLine.name}</p>
            {selectedLine.stops.map((s: any) => (
              <button
                key={s.id}
                onClick={() => {
                  setStopId(s.id)
                  setMode('taxi-details')
                }}
                className="w-full flex items-center gap-3 bg-white rounded-lg shadow-sm p-4 border border-gray-100 text-left"
              >
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-gray-900">{s.name}</span>
              </button>
            ))}
          </div>
        )}

        {(mode === 'taxi-details' || mode === 'moto-details') && (
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 space-y-4">
            <div>
              <label className="text-sm text-gray-600">Tu nombre</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
                placeholder="Nombre"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Tu teléfono (WhatsApp)</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
                placeholder="549..."
              />
            </div>

            {mode === 'moto-details' && (
              <div>
                {!coords ? (
                  <button
                    onClick={requestGeo}
                    className="w-full bg-gray-100 text-gray-700 rounded-lg py-2 font-medium"
                  >
                    Compartir mi ubicación
                  </button>
                ) : (
                  <p className="text-sm text-emerald-600">Ubicación obtenida ✓</p>
                )}
                {geoError && <p className="text-sm text-red-500 mt-1">{geoError}</p>}
              </div>
            )}

            <button
              disabled={submitting || (mode === 'moto-details' && !coords) || !name}
              onClick={mode === 'taxi-details' ? requestTaxi : requestMoto}
              className="w-full bg-blue-600 text-white rounded-lg py-2 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Solicitar viaje
            </button>
          </div>
        )}

        {mode === 'waiting' && (
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
            <p className="font-semibold text-gray-900">Buscando conductor...</p>
            <p className="text-sm text-gray-500">Te avisamos apenas se asigne uno</p>
          </div>
        )}

        {mode === 'assigned' && trip && (
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <p className="font-semibold text-gray-900">¡Conductor asignado!</p>
            <p className="text-sm text-gray-500">Viaje #{trip.id} — se dirige hacia vos</p>
            <Link to="/" className="inline-block mt-4 text-blue-600 font-medium">
              Volver al inicio
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
