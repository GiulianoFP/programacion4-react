import { useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_URL

interface LoginProps {
  onLogin: (token: string) => void
  mensaje: string
}

async function resolveLoginError(response: Response): Promise<string> {
  try {
    const payload = await response.json()
    if (typeof payload?.detail === 'string' && payload.detail.trim()) {
      return payload.detail
    }
    if (typeof payload?.message === 'string' && payload.message.trim()) {
      return payload.message
    }
  } catch {
    // Si la respuesta no es JSON válido, devolvemos un mensaje con el estado HTTP
  }

  return `No se pudo iniciar sesión (${response.status})`
}

function Login({ onLogin, mensaje }: LoginProps) {
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const message = await resolveLoginError(response)
        throw new Error(message)
      }

      const data: { token?: string } = await response.json()
      if (!data.token) {
        throw new Error('La respuesta no incluyó un token válido')
      }

      onLogin(data.token)
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Error inesperado al iniciar sesión'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayedNotice = errorMessage || mensaje

  return (
    <form onSubmit={handleSubmit}>
      <h2>Iniciar sesión</h2>
      {displayedNotice && <p className="error">{displayedNotice}</p>}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={isSubmitting}
        required
      />
      <input
        type="password"
        placeholder="Contraseña"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={isSubmitting}
        required
      />
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Ingresando...' : 'Entrar'}
      </button>
    </form>
  )
}

export default Login
