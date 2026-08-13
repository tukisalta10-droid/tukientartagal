import { createFileRoute, Link } from '@tanstack/react-router'
import { Car, Bike, ShieldCheck } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-blue-700">TUKii</h1>
          <p className="text-gray-500 mt-2">Viajes en Tartagal</p>
        </div>

        <div className="space-y-4">
          <Link
            to="/passenger"
            className="flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="bg-blue-500 p-3 rounded-lg">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Soy pasajero</p>
              <p className="text-sm text-gray-500">Pedir taxi o moto</p>
            </div>
          </Link>

          <Link
            to="/driver"
            className="flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="bg-emerald-500 p-3 rounded-lg">
              <Bike className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Soy conductor</p>
              <p className="text-sm text-gray-500">Ingresar con nombre y PIN</p>
            </div>
          </Link>

          <Link
            to="/admin"
            className="flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="bg-gray-700 p-3 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Administración</p>
              <p className="text-sm text-gray-500">Líneas, conductores y viajes</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
