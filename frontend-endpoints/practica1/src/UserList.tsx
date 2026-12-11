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

function UserList({ token }: UserListProps) {
  const [users, setUsers] = useState<UserListItem[]>([])
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)

  useEffect(() => {
    let isCancelled = false
    setSelectedUserId(null)

    async function fetchUsers() {
      const response = await fetch(`${API_BASE_URL}/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) return

      const data: UserListItem[] = await response.json()

      if (!isCancelled) {
        setUsers(data)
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

      {selectedUserId !== null && (
        <UserDetail id={selectedUserId} token={token} />
      )}
    </div>
  )
}

export default UserList