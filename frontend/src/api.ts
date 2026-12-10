import axios from 'axios'
import type { Application, Auth, Draft, ManagedUser, Preview, Product, Role, ScheduleRow } from './types'

export const client = axios.create({ baseURL: '/api' })
let token: string | null = null
export function setToken(value: string | null) { token = value }
client.interceptors.request.use(config => {
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Could not connect to the server. Please try again.'
    if (error.response.status === 401) return 'Your session has expired. Please sign in again.'
    const message = error.response.data?.message
    if (typeof message === 'string' && message.length < 180) return message
  }
  return 'Something went wrong. Please try again.'
}

export const api = {
  login: async (data: { email: string; password: string }) => (await client.post<Auth>('/auth/login', data)).data,
  register: async (data: { name: string; email: string; password: string }) => (await client.post<Auth>('/auth/register', data)).data,
  products: async () => (await client.get<Product[]>('/products')).data,
  createProduct: async (data: Omit<Product, 'id'>) => (await client.post<Product>('/products', data)).data,
  updateProduct: async (id: number, data: Omit<Product, 'id'>) => (await client.put<Product>(`/products/${id}`, data)).data,
  deleteProduct: async (id: number) => (await client.delete(`/products/${id}`)).data,
  users: async () => (await client.get<ManagedUser[]>('/users')).data,
  createUser: async (data: { name: string; email: string; role: Role; password: string }) => (await client.post<ManagedUser>('/users', data)).data,
  updateUser: async (id: number, data: { name: string; email: string; role: Role; password?: string }) => (await client.put<ManagedUser>(`/users/${id}`, data)).data,
  preview: async (data: Pick<Draft, 'productId' | 'amount' | 'tenureMonths'>) => (await client.post<Preview>('/loans/emi-preview', data)).data,
  myApplications: async () => (await client.get<Application[]>('/applications/me')).data,
  queue: async (status?: string) => (await client.get<Application[]>('/applications', { params: status ? { status } : {} })).data,
  application: async (id: number) => (await client.get<Application>(`/applications/${id}`)).data,
  createApplication: async (data: Draft) => (await client.post<Application>('/applications', data)).data,
  updateApplication: async (id: number, data: Draft) => (await client.put<Application>(`/applications/${id}`, data)).data,
  submit: async (id: number) => (await client.post<Application>(`/applications/${id}/submit`)).data,
  decision: async (id: number, action: 'review' | 'approve' | 'reject', comment: string) => (await client.post<Application>(`/applications/${id}/${action}`, { comment })).data,
  schedule: async (id: number) => (await client.get<ScheduleRow[]>(`/applications/${id}/schedule`)).data,
}
