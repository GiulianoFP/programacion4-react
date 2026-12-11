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
}

function UserDetail({ id, token }: UserDetailProps) {
  const [userDetail, setUserDetail] = useState<UserDetailRecord | null>(null)

  useEffect(() => {
    let isCancelled = false
    setUserDetail(null)

    async function fetchUserDetail() {
      const response = await fetch(`${API_BASE_URL}/user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) return

      const data: UserDetailRecord = await response.json()

      if (!isCancelled) {
        setUserDetail(data)
      }
    }

    fetchUserDetail()

    return () => {
      isCancelled = true
    }
  }, [id, token])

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