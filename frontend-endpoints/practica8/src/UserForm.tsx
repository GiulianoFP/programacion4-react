import { useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_URL

interface CreatedUserSummary {
  id: number
  name: string
}

interface UserFormProps {
  token: string
  onCreated: (user: CreatedUserSummary) => void
  onUnauthorized: () => void
}

interface CreateUserPayload {
  id?: number
  message?: string
  detail?: string
}

async function resolveCreateUserError(response: Response): Promise<string> {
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

  return `No se pudo crear el usuario (${response.status})`
}

function UserForm({ token, onCreated, onUnauthorized }: UserFormProps) {
  const [name, setName] = useState<string>('')
  const [age, setAge] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [countryId, setCountryId] = useState<string>('1')
  const [feedbackMessage, setFeedbackMessage] = useState<string>('')
  const [isErrorFeedback, setIsErrorFeedback] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedbackMessage('')
    setIsErrorFeedback(false)
    setIsSubmitting(true)

    const trimmedName = name.trim()

    try {
      const response = await fetch(`${API_BASE_URL}/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: trimmedName,
          age: Number(age),
          email,
          password,
          country_id: Number(countryId),
        }),
      })

      if (response.status === 401) {
        onUnauthorized()
        return
      }

      if (!response.ok) {
        const errorText = await resolveCreateUserError(response)
        throw new Error(errorText)
      }

      const data: CreateUserPayload = await response.json()
      const createdId = typeof data.id === 'number' ? data.id : Date.now()
      const apiMessage =
        typeof data.message === 'string' && data.message.trim()
          ? data.message
          : 'Usuario creado'

      onCreated({ id: createdId, name: trimmedName })
      setIsErrorFeedback(false)
      setFeedbackMessage(apiMessage)
      setName('')
      setAge('')
      setEmail('')
      setPassword('')
      setCountryId('1')
    } catch (err) {
      setIsErrorFeedback(true)
      setFeedbackMessage(
        err instanceof Error
          ? err.message
          : 'Error inesperado al crear el usuario'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Nuevo usuario</h3>
      <input
        type="text"
        placeholder="Nombre"
        value={name}
        onChange={(event) => setName(event.target.value)}
        disabled={isSubmitting}
        required
      />
      <input
        type="number"
        placeholder="Edad"
        value={age}
        onChange={(event) => setAge(event.target.value)}
        disabled={isSubmitting}
        required
      />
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
        minLength={4}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={isSubmitting}
        required
      />
      <select
        value={countryId}
        onChange={(event) => setCountryId(event.target.value)}
        disabled={isSubmitting}
      >
        <option value="1">Argentina</option>
        <option value="2">Brasil</option>
      </select>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creando...' : 'Crear'}
      </button>
      {feedbackMessage && (
        <p className={isErrorFeedback ? 'error' : undefined}>{feedbackMessage}</p>
      )}
    </form>
  )
}

export default UserForm