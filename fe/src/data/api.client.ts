export class ApiClient {
  static async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const urlObj = new URL(url, window.location.origin)
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined) {
          urlObj.searchParams.append(key, String(params[key]))
        }
      })
    }
    const response = await fetch(urlObj.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }
    
    return response.json() as Promise<T>
  }
}
