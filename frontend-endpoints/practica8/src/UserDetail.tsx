import { useEffect, useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_URL

interface NamedEntity {
  id: number
  name: string
}

interface UserDetailRecord {
  id: number
  name: string
  email: string
  age: number
  country: NamedEntity | null
  roles: NamedEntity[]
}

interface UserDetailProps {
  id: number
  token: string
  onUnauthorized: () => void
}

async function resolveDetailError(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const payload = await response.json()
    if (typeof payload?.detail === 'string' && payload.detail.trim()) {
      return payload.detail
    }
    if (typeof payload?.message === 'string' && payload.message.trim()) {
      return payload.message
    }
  } catch {
    // Si la respuesta no es JSON válido, devolvemos un mensaje con el código HTTP
  }

  return `${fallbackMessage} (${response.status})`
}

function UserDetail({ id, token, onUnauthorized }: UserDetailProps) {
  const [userDetail, setUserDetail] = useState<UserDetailRecord | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string>('')

  useEffect(() => {
    let isCancelled = false

    async function fetchUserDetail() {
      setIsLoading(true)
      setErrorMessage('')
      setUserDetail(null)

      try {
        const response = await fetch(`${API_BASE_URL}/user/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.status === 401) {
          if (!isCancelled) {
            onUnauthorized()
          }
          return
        }

        if (!response.ok) {
          const message = await resolveDetailError(
            response,
            'No se pudo obtener el detalle del usuario'
          )
          throw new Error(message)
        }

        const data: UserDetailRecord = await response.json()

        if (!isCancelled) {
          setUserDetail(data)
        }
      } catch (err) {
        if (!isCancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Error inesperado al cargar el detalle'
          )
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchUserDetail()

    return () => {
      isCancelled = true
    }
  }, [id, token, onUnauthorized])

  if (isLoading) {
    return <p>Cargando detalle...</p>
  }

  if (errorMessage) {
    return <p className="error">{errorMessage}</p>
  }

  if (!userDetail) {
    return null
  }

  return (
    <div
      style={{
        border: '1px solid #9bb4d1',
        borderRadius: 10,
        padding: 10,
        backgroundColor: 'white',
      }}
    >
      <h3>{userDetail.name}</h3>
      <p>Email: {userDetail.email}</p>
      <p>Edad: {userDetail.age}</p>
      <p>País: {userDetail.country ? userDetail.country.name : '-'}</p>
      <p>Roles: {userDetail.roles.map((role) => role.name).join(', ')}</p>
    </div>
  )
}

export default UserDetail