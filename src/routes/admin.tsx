import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Trash2, Plus } from 'lucide-react'
import { checkAdminPassword, setAdminPassword, getPublicConfig, createLine, deleteLine, createStop, deleteStop } from '../server/config.functions'
import { listDrivers, createDriver, deleteDriver } from '../server/drivers.functions'
import { listAllTrips } from '../server/trips.functions'

export const Route = createFileRoute('/admin')({
  component: Admin,
})

type Tab = 'lines' | 'drivers' | 'trips' | 'security'

function Admin() {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('lines')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await checkAdminPassword({ data: { password } })
    if (res.ok) setAuthed(true)
    else setError('Contraseña incorrecta')
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="max-w-sm w-full">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/" className="text-gray-500 hover:text-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Administración</h1>
          </div>
          <form onSubmit={handleLogin} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 space-y-4">
            <div>
              <label className="text-sm text-gray-600">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="w-full bg-gray-800 text-white rounded-lg py-2 font-semibold">Ingresar</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/" className="text-gray-500 hover:text-gray-800">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Panel de administración</h1>
        </div>

        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {(['lines', 'drivers', 'trips', 'security'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
              }`}
            >
              {t === 'lines' ? 'Líneas' : t === 'drivers' ? 'Conductores' : t === 'trips' ? 'Viajes' : 'Seguridad'}
            </button>
          ))}
        </div>

        {tab === 'lines' && <LinesTab />}
        {tab === 'drivers' && <DriversTab />}
        {tab === 'trips' && <TripsTab />}
        {tab === 'security' && <SecurityTab />}
      </div>
    </div>
  )
}

function LinesTab() {
  const [config, setConfig] = useState<any>(null)
  const [newLineName, setNewLineName] = useState('')
  const [stopInputs, setStopInputs] = useState<Record<number, string>>({})

  const refresh = useCallback(async () => setConfig(await getPublicConfig()), [])
  useEffect(() => {
    refresh()
  }, [refresh])

  if (!config) return <p className="text-gray-400">Cargando...</p>

  async function addLine() {
    if (!newLineName) return
    await createLine({ data: { name: newLineName, color: '#2563eb' } })
    setNewLineName('')
    refresh()
  }

  async function addStop(lineId: number) {
    const stopName = stopInputs[lineId]
    if (!stopName) return
    await createStop({ data: { lineId, name: stopName, x: 0, y: 0 } })
    setStopInputs((s) => ({ ...s, [lineId]: '' }))
    refresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          value={newLineName}
          onChange={(e) => setNewLineName(e.target.value)}
          placeholder="Nueva línea"
          className="border border-gray-200 rounded-lg px-3 py-2 flex-1"
        />
        <button onClick={addLine} className="bg-blue-600 text-white px-4 rounded-lg flex items-center gap-1">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </div>

      {config.lines.map((l: any) => (
        <div key={l.id} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: l.color }} />
              <p className="font-semibold text-gray-900">{l.name}</p>
            </div>
            <button
              onClick={async () => {
                await deleteLine({ data: { id: l.id } })
                refresh()
              }}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
          <div className="space-y-1 mb-2">
            {l.stops.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between text-sm text-gray-600 pl-2">
                <span>{s.name}</span>
                <button
                  onClick={async () => {
                    await deleteStop({ data: { id: s.id } })
                    refresh()
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={stopInputs[l.id] || ''}
              onChange={(e) => setStopInputs((s) => ({ ...s, [l.id]: e.target.value }))}
              placeholder="Nueva parada"
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1"
            />
            <button
              onClick={() => addStop(l.id)}
              className="text-sm bg-gray-100 text-gray-700 px-3 rounded-lg"
            >
              Agregar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function DriversTab() {
  const [drivers, setDrivers] = useState<any[]>([])
  const [form, setForm] = useState({ name: '', pin: '', vehicleType: 'taxi', phone: '' })

  const refresh = useCallback(async () => setDrivers(await listDrivers()), [])
  useEffect(() => {
    refresh()
  }, [refresh])

  async function addDriver() {
    if (!form.name || !form.pin) return
    await createDriver({ data: form as any })
    setForm({ name: '', pin: '', vehicleType: 'taxi', phone: '' })
    refresh()
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 grid grid-cols-2 gap-2">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Nombre"
          className="border border-gray-200 rounded-lg px-3 py-2 col-span-2"
        />
        <input
          value={form.pin}
          onChange={(e) => setForm({ ...form, pin: e.target.value })}
          placeholder="PIN"
          className="border border-gray-200 rounded-lg px-3 py-2"
        />
        <select
          value={form.vehicleType}
          onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
          className="border border-gray-200 rounded-lg px-3 py-2"
        >
          <option value="taxi">Taxi</option>
          <option value="moto">Moto</option>
        </select>
        <input
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="Teléfono"
          className="border border-gray-200 rounded-lg px-3 py-2 col-span-2"
        />
        <button onClick={addDriver} className="col-span-2 bg-blue-600 text-white rounded-lg py-2 font-medium">
          Agregar conductor
        </button>
      </div>

      <div className="space-y-2">
        {drivers.map((d) => (
          <div key={d.id} className="bg-white rounded-lg shadow-sm p-3 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">{d.name}</p>
              <p className="text-xs text-gray-500">
                {d.vehicleType} · PIN {d.pin} · {d.online ? 'en línea' : 'desconectado'}
              </p>
            </div>
            <button
              onClick={async () => {
                await deleteDriver({ data: { id: d.id } })
                refresh()
              }}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function TripsTab() {
  const [trips, setTrips] = useState<any[]>([])

  const refresh = useCallback(async () => setTrips(await listAllTrips()), [])
  useEffect(() => {
    refresh()
    const id = setInterval(refresh, 5000)
    return () => clearInterval(id)
  }, [refresh])

  return (
    <div className="space-y-2">
      {trips.length === 0 && <p className="text-gray-400">No hay viajes todavía</p>}
      {trips
        .slice()
        .reverse()
        .map((t) => (
          <div key={t.id} className="bg-white rounded-lg shadow-sm p-3 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">
                #{t.id} · {t.kind} · {t.passengerName || 'sin nombre'}
              </p>
              <p className="text-xs text-gray-500">driver #{t.driverId ?? '—'}</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">{t.status}</span>
          </div>
        ))}
    </div>
  )
}

function SecurityTab() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState('')

  async function change() {
    setMsg('')
    try {
      await setAdminPassword({ data: { currentPassword: current, newPassword: next } })
      setMsg('Contraseña actualizada')
      setCurrent('')
      setNext('')
    } catch (e: any) {
      setMsg(e.message || 'Error')
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 space-y-4 max-w-sm">
      <div>
        <label className="text-sm text-gray-600">Contraseña actual</label>
        <input
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
        />
      </div>
      <div>
        <label className="text-sm text-gray-600">Nueva contraseña</label>
        <input
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2"
        />
      </div>
      {msg && <p className="text-sm text-gray-600">{msg}</p>}
      <button onClick={change} className="w-full bg-gray-800 text-white rounded-lg py-2 font-semibold">
        Cambiar contraseña
      </button>
    </div>
  )
}
