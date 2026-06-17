import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { login } from '../../lib/adminAuth'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (login(password)) {
      navigate('/admin/dashboard', { replace: true })
    } else {
      setError(true)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-gray-100 px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="text-center">
          <div className="text-4xl">🛠️</div>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Beheerder</h1>
          <p className="text-sm text-gray-500">Log in om het spel te beheren</p>
        </div>

        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError(false)
          }}
          placeholder="Wachtwoord"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          required
        />

        {error && <p className="text-sm font-medium text-red-600">Onjuist wachtwoord.</p>}

        <Button type="submit" block>
          Inloggen
        </Button>

        <Link to="/" className="block text-center text-sm text-gray-400 hover:text-gray-600">
          ← Terug naar het spel
        </Link>
      </form>
    </div>
  )
}
