import { useEffect, useState } from 'react'
import UserDetail from './UserDetail'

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

  useEffect(() => {
    let isCancelled = false

    async function fetchUsers() {
      setIsLoading(true)
      setErrorMessage('')
      setSelectedUserId(null)

      try {
        const response = await fetch(`${API_BASE_URL}/user`, {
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

        if (!isCancelled) {
          setUsers(data)
        }
      } catch (err) {
        if (!isCancelled) {
          setUsers([])
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Error inesperado al obtener los usuarios'
          )
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchUsers()

    return () => {
      isCancelled = true
    }
  }, [token])

  return (
    <div>
      <h2>Usuarios</h2>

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