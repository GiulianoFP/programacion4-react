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
}

async function resolveListError(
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
  } catch {
    // Si la respuesta no es JSON válido, devolvemos un mensaje con el estado HTTP
  }

  return `${fallbackMessage} (${response.status})`
}

function UserList({ token }: UserListProps) {
  const [users, setUsers] = useState<UserListItem[]>([])
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string>('')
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

      if (!response.ok) {
        const message = await resolveListError(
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
    fetchUsers(`/user/search/${encodeURIComponent(trimmedQuery)}`)
  }

  function handleClear() {
    setSearchQuery('')
    fetchUsers(onlyAdults ? '/user_mayores' : '/user')
  }

  function handleToggleAdults() {
    setOnlyAdults((currentValue) => !currentValue)
  }

  function handleCreatedUser(createdUser: UserListItem) {
    setUsers((previousUsers) => [...previousUsers, createdUser])
  }

  return (
    <div>
      <UserForm token={token} onCreated={handleCreatedUser} />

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

      {!isLoading && !errorMessage && (
        <ul>
          {users.map((user) => (
            <li
              key={user.id}
              onClick={() => setSelectedUserId(user.id)}
              style={{ cursor: 'pointer' }}
            >
              {user.name}
            </li>
          ))}
        </ul>
      )}

      {selectedUserId !== null && (
        <UserDetail id={selectedUserId} token={token} />
      )}
    </div>
  )
}

export default UserList