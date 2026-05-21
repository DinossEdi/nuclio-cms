const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:3001'

export interface Module {
  id: string
  siteId: string
  name: string
  version: string
  status: 'installed' | 'disabled'
  installedAt: Date
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  success?: boolean
  message?: string
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })

      if (!response.ok) {
        const error = await response.json()
        return { error: error.error || 'Request failed' }
      }

      const data = await response.json()
      return { data, success: true }
    } catch (error) {
      return { error: String(error) }
    }
  }

  async getModules(): Promise<ApiResponse<Module[]>> {
    return this.request<Module[]>('/api/modules')
  }

  async installModule(moduleName: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/modules/install', {
      method: 'POST',
      body: JSON.stringify({ moduleName }),
    })
  }

  async uninstallModule(moduleName: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/modules/uninstall', {
      method: 'POST',
      body: JSON.stringify({ moduleName }),
    })
  }

  async enableModule(moduleName: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/modules/enable', {
      method: 'POST',
      body: JSON.stringify({ moduleName }),
    })
  }

  async disableModule(moduleName: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/modules/disable', {
      method: 'POST',
      body: JSON.stringify({ moduleName }),
    })
  }

  async getHealth(): Promise<ApiResponse<{ status: string; timestamp: string }>> {
    return this.request<{ status: string; timestamp: string }>('/health')
  }
}

export const api = new ApiClient(API_URL)
