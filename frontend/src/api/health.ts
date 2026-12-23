import { client } from './client'

type HealthResponse = {
  api: 'ok'
  database: 'ok' | 'unavailable'
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const { data, status } = await client.get<HealthResponse>('/api/v1/health', {
    signal,
    validateStatus: (status) => status === 200 || status === 503,
  })

  if (data?.api !== 'ok' || data.database !== (status === 200 ? 'ok' : 'unavailable')) {
    throw new Error('Invalid health response')
  }
  return data
}
