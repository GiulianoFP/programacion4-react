import { useEffect, useState } from 'react'
import Login from './Login'
import UserList from './UserList'

const API_BASE_URL = import.meta.env.VITE_API_URL

interface RoleRecord {
  id: number
  name: string
}

interface AuthenticatedProfile {
  id: number
  name: string
  roles: RoleRecord[]
}

interface MeIdPayload {
  id: number
}

function App() {
  const [authToken, setAuthToken] = useState<string>(
    () => localStorage.getItem('token') ?? ''
  )
  const [currentUser, setCurrentUser] = useState<AuthenticatedProfile | null>(
    null
  )
  const [loginNotice, setLoginNotice] = useState<string>('')

  function handleLogin(newToken: string) {
    localStorage.setItem('token', newToken)
    setAuthToken(newToken)
    setLoginNotice('')
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setAuthToken('')
    setCurrentUser(null)
  }

  function handleUnauthorized() {
    handleLogout()
    setLoginNotice('Tu sesión venció')
  }

  useEffect(() => {
    if (!authToken) {
      setCurrentUser(null)
      return
    }

    let isCancelled = false

    async function fetchAuthenticatedUser() {
      try {
        const headers = {
          Authorization: `Bearer ${authToken}`,
        }

        const idResponse = await fetch(`${API_BASE_URL}/user/me/id`, {
          headers,
        })
        if (idResponse.status === 401) {
          if (!isCancelled) {
            handleUnauthorized()
          }
          return
        }
        if (!idResponse.ok) return

        const idPayload: MeIdPayload = await idResponse.json()

        const userResponse = await fetch(
          `${API_BASE_URL}/user/${idPayload.id}`,
          { headers }
        )
        if (userResponse.status === 401) {
          if (!isCancelled) {
            handleUnauthorized()
          }
          return
        }
        if (!userResponse.ok) return

        const userData: AuthenticatedProfile = await userResponse.json()

        if (!isCancelled) {
          setCurrentUser(userData)
        }
      } catch {
        if (!isCancelled) {
          setCurrentUser(null)
        }
      }
    }

    fetchAuthenticatedUser()

    return () => {
      isCancelled = true
    }
  }, [authToken])

  if (!authToken) {
    return <Login onLogin={handleLogin} mensaje={loginNotice} />
  }

  const greetingLabel = currentUser
    ? `${currentUser.name} (${currentUser.roles
        .map((role) => role.name)
        .join(', ')})`
    : '...'

  return (
    <div>
      <h1>Hola, {greetingLabel}</h1>
      <button type="button" onClick={handleLogout}>
        Cerrar sesión
      </button>
      <UserList token={authToken} onUnauthorized={handleUnauthorized} />
    </div>
  )
}

export default App