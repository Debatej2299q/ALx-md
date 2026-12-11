import axios from 'axios'
import { sleep } from './format.js'

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const client = axios.create({
  timeout: 30_000,
  maxContentLength: 100 * 1024 * 1024,
  maxBodyLength: 100 * 1024 * 1024,
  headers: {
    'User-Agent': USER_AGENT,
    Accept: '*/*'
  }
})

const shouldRetry = (error) => {
  const status = error?.response?.status
  if (!status) return true
  return status === 429 || status === 408 || status >= 500
}

const request = async (method, url, dataOrConfig = {}, maybeConfig = {}) => {
  const isGet = method === 'get' || method === 'delete'
  const data = isGet ? undefined : dataOrConfig
  const config = isGet ? dataOrConfig || {} : maybeConfig || {}
  let lastError

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      return await client.request({ method, url, data, ...config })
    } catch (error) {
      lastError = error
      if (attempt >= 2 || !shouldRetry(error)) break
      await sleep(750 * attempt)
    }
  }
  throw lastError
}

export const http = {
  client,
  get: (url, config = {}) => request('get', url, config),
  post: (url, data, config = {}) => request('post', url, data, config),
  request
}

export const getBuffer = async (url, config = {}) => {
  const response = await http.get(url, {
    responseType: 'arraybuffer',
    ...config
  })
  return Buffer.from(response.data)
}

export const getJson = async (url, config = {}) => {
  const response = await http.get(url, config)
  return response.data
}

export const getText = async (url, config = {}) => {
  const response = await http.get(url, config)
  return typeof response.data === 'string' ? response.data : JSON.stringify(response.data)
}

export default http
