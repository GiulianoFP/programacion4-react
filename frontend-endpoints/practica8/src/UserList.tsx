import { useEffect, useState } from 'react'
import UserDetail from './UserDetail'
import UserForm from './UserForm'

const API_BASE_URL = import.meta.env.VITE_API_URL

interface UserListItem {
  id: number
  name: string
}

interface UserListProps {
  token: string
  onUnauthorized: () => void
}

interface DeletePayload {
  msg?: string
  message?: string
  detail?: string
}

async function resolveApiMessage(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const data = await response.json()
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message
    }
    if (typeof data?.msg === 'string' && data.msg.trim()) {
      return data.msg
    }
  } catch {
    // Si la respuesta no es JSON válido, devolvemos un mensaje con el estado HTTP
  }

  return `${fallbackMessage} (${response.status})`
}

function UserList({ token, onUnauthorized }: UserListProps) {
  const [users, setUsers] = useState<UserListItem[]>([])
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [isStatusError, setIsStatusError] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [onlyAdults, setOnlyAdults] = useState<boolean>(false)

  async function fetchUsers(endpoint: string) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedUserId(null)

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        onUnauthorized()
        return
      }

      if (!response.ok) {
        const message = await resolveApiMessage(
          response,
          'No se pudo cargar el listado de usuarios'
        )
        throw new Error(message)
      }

      const data: UserListItem[] = await response.json()
      setUsers(data)
    } catch (err) {
      setUsers([])
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Error inesperado al obtener los usuarios'
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers(onlyAdults ? '/user_mayores' : '/user')
  }, [token, onlyAdults])

  function handleSearch() {
    const trimmedQuery = searchQuery.trim()
    if (!trimmedQuery) return
    setStatusMessage('')
    fetchUsers(`/user/search/${encodeURIComponent(trimmedQuery)}`)
  }

  function handleClear() {
    setSearchQuery('')
    setStatusMessage('')
    fetchUsers(onlyAdults ? '/user_mayores' : '/user')
  }

  function handleToggleAdults() {
    setStatusMessage('')
    setOnlyAdults((currentValue) => !currentValue)
  }

  function handleCreatedUser(createdUser: UserListItem) {
    setUsers((previousUsers) => [...previousUsers, createdUser])
  }

  async function handleDeleteUser(userId: number) {
    const confirmed = window.confirm('¿Seguro que querés borrar este usuario?')
    if (!confirmed) return

    setStatusMessage('')
    setIsStatusError(false)
    setDeletingUserId(userId)

    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        onUnauthorized()
        return
      }

      if (!response.ok) {
        const message = await resolveApiMessage(
          response,
          'No se pudo borrar el usuario'
        )
        throw new Error(message)
      }

      let successText = 'Usuario eliminado'
      try {
        const data: DeletePayload = await response.json()
        if (typeof data?.msg === 'string' && data.msg.trim()) {
          successText = data.msg
        } else if (typeof data?.message === 'string' && data.message.trim()) {
          successText = data.message
        } else if (typeof data?.detail === 'string' && data.detail.trim()) {
          successText = data.detail
        }
      } catch {
        // Si la respuesta DELETE viene vacía o sin JSON, usamos el texto por defecto
      }

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user.id !== userId)
      )

      if (selectedUserId === userId) {
        setSelectedUserId(null)
      }

      setIsStatusError(false)
      setStatusMessage(successText)
    } catch (err) {
      setIsStatusError(true)
      setStatusMessage(
        err instanceof Error
          ? err.message
          : 'Error inesperado al borrar el usuario'
      )
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <div>
      <UserForm
        token={token}
        onUnauthorized={onUnauthorized}
        onCreated={handleCreatedUser}
      />

      <h2>Usuarios</h2>

      <div>
        <input
          type="text"
          placeholder="Buscar por nombre"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
        <button type="button" onClick={handleSearch} disabled={isLoading}>
          Buscar
        </button>
        <button type="button" onClick={handleClear} disabled={isLoading}>
          Limpiar
        </button>
        <button type="button" onClick={handleToggleAdults} disabled={isLoading}>
          {onlyAdults ? 'Todos' : 'Solo mayores'}
        </button>
      </div>

      {isLoading && <p>Cargando...</p>}
      {errorMessage && <p className="error">{errorMessage}</p>}
      {statusMessage && (
        <p className={isStatusError ? 'error' : undefined}>{statusMessage}</p>
      )}

      {!isLoading && !errorMessage && (
        <ul>
          {users.map((user) => {
            const isDeletingThisUser = deletingUserId === user.id

            return (
              <li key={user.id}>
                <span
                  onClick={() => setSelectedUserId(user.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {user.name}
                </span>{' '}
                <button
                  type="button"
                  onClick={() => handleDeleteUser(user.id)}
                  disabled={isDeletingThisUser}
                >
                  {isDeletingThisUser ? 'Borrando...' : 'Borrar'}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {selectedUserId !== null && (
        <UserDetail
          id={selectedUserId}
          token={token}
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  )
}

export default UserList