import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Power, MessageCircle, CheckCircle2 } from 'lucide-react'
import { driverLogin, setDriverOnline, updateDriverLocation } from '../server/drivers.functions'
import { listTripsForDriver, acceptTrip, finishTrip } from '../server/trips.functions'

export const Route = createFileRoute('/driver')({
  component: Driver,
})

function Driver() {
  const [driver, setDriver] = useState<any>(null)
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [trips, setTrips] = useState<any[]>([])

  const refresh = useCallback(async () => {
    if (!driver) return
    const t = await listTripsForDriver({ data: { driverId: driver.id } })
    setTrips(t)
  }, [driver])

  useEffect(() => {
    if (!driver) return
    refresh()
    const id = setInterval(refresh, 4000)
    return () => clearInterval(id)
  }, [driver, refresh])

  useEffect(() => {
    if (!driver || !driver.online) return
    if (!navigator.geolocation) return
    const watchId = navigator.geolocation.watchPosition((pos) => {
      updateDriverLocation({
        data: { driverId: driver.id, lat: pos.coords.latitude, lng: pos.coords.longitude },
      })
    })
    return () => navigator.geolocation.clearWatch(watchId)
  }, [driver])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const d = await driverLogin({ data: { name, pin } })
      setDriver(d)
    } catch (err: any) {
      setError(err.message || 'Error al ingresar')
    }
  }

  async function toggleOnline() {
    const updated = await setDriverOnline({ data: { driverId: driver.id, online: !driver.online } })
    setDriver(updated)
  }

  async function handleAccept(tripId: number) {
    await acceptTrip({ data: { tripId, driverId: driver.id } })
    refresh()
  }

  async function handleFinish(tripId: number) {
    await finishTrip({ data: { tripId } })
    refresh()
  }

  if (!driver) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="max-w-sm w-full">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/" className="text-gray-500 hover:text-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Ingreso conductor</h1>
          </div>
          <form onSubmit={handleLogin} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 space-y-4">
            <div>
              <label className="text-sm text-gray-600">Nombre</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="w-full bg-emerald-600 text-white rounded-lg py-2 font-semibold">Ingresar</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button onClick={() => setDriver(null)} className="text-gray-500 hover:text-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{driver.name}</h1>
          </div>
          <button
            onClick={toggleOnline}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm ${
              driver.online ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
            }`}
          >
            <Power className="w-4 h-4" />
            {driver.online ? 'En línea' : 'Desconectado'}
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-3">Viajes asignados</p>
        <div className="space-y-3">
          {trips.length === 0 && <p className="text-sm text-gray-400">No tenés viajes activos</p>}
          {trips.map((t) => (
            <div key={t.id} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-900">Viaje #{t.id}</p>
                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">{t.status}</span>
              </div>
              <p className="text-sm text-gray-600">Pasajero: {t.passengerName || '—'}</p>
              <div className="flex gap-2 pt-1">
                {t.passengerPhone && (
                  <a
                    href={`https://wa.me/${t.passengerPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-sm text-emerald-600 font-medium"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                )}
                {t.status === 'assigned' && (
                  <button
                    onClick={() => handleAccept(t.id)}
                    className="ml-auto text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg"
                  >
                    Aceptar
                  </button>
                )}
                {t.status === 'in_progress' && (
                  <button
                    onClick={() => handleFinish(t.id)}
                    className="ml-auto flex items-center gap-1 text-sm bg-gray-800 text-white px-3 py-1.5 rounded-lg"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Finalizar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
