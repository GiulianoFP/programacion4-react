import { useEffect, useState } from 'react'
import Login from './Login'
import UserList from './UserList'

const API_BASE_URL = import.meta.env.VITE_API_URL

export interface AuthenticatedUser {
  id: number
  name: string
}

function App() {
  const [authToken, setAuthToken] = useState<string>(
    () => localStorage.getItem('token') ?? ''
  )
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null)
  const [isLoadingUser, setIsLoadingUser] = useState<boolean>(false)
  const [userError, setUserError] = useState<string>('')

  function handleLoginSuccess(newToken: string) {
    localStorage.setItem('token', newToken)
    setAuthToken(newToken)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setAuthToken('')
    setCurrentUser(null)
    setIsLoadingUser(false)
    setUserError('')
  }

  useEffect(() => {
    if (!authToken) {
      setCurrentUser(null)
      setIsLoadingUser(false)
      setUserError('')
      return
    }

    let isCancelled = false

    async function fetchAuthenticatedUser() {
      setIsLoadingUser(true)
      setUserError('')

      try {
        const headers = { Authorization: `Bearer ${authToken}` }

        const idResponse = await fetch(`${API_BASE_URL}/user/me/id`, {
          headers,
        })
        if (!idResponse.ok) {
          throw new Error(`No se pudo obtener el ID del usuario (${idResponse.status})`)
        }

        const idData: { id: number } = await idResponse.json()

        const profileResponse = await fetch(
          `${API_BASE_URL}/user/${idData.id}`,
          { headers }
        )
        if (!profileResponse.ok) {
          throw new Error(
            `No se pudo cargar el perfil del usuario (${profileResponse.status})`
          )
        }

        const profileData: AuthenticatedUser = await profileResponse.json()

        if (!isCancelled) {
          setCurrentUser(profileData)
        }
      } catch (err) {
        if (!isCancelled) {
          setCurrentUser(null)
          setUserError(
            err instanceof Error
              ? err.message
              : 'Error inesperado al cargar el usuario'
          )
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingUser(false)
        }
      }
    }

    fetchAuthenticatedUser()

    return () => {
      isCancelled = true
    }
  }, [authToken])

  if (!authToken) {
    return <Login onLogin={handleLoginSuccess} />
  }

  const greetingName = isLoadingUser
    ? 'Cargando...'
    : currentUser
      ? currentUser.name
      : 'Usuario'

  return (
    <main>
      <header>
        <h1>Hola, {greetingName}</h1>
        <button type="button" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </header>

      {userError && <p role="alert">Error: {userError}</p>}

      <UserList token={authToken} />
    </main>
  )
}

export default App