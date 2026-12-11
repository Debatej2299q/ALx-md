import { spawn } from 'node:child_process'
import ffmpegPath from 'ffmpeg-static'

export const convertToM4a = (buffer, bitrate = '128k') =>
  new Promise((resolve, reject) => {
    if (!ffmpegPath) {
      reject(new Error('ffmpeg is not available'))
      return
    }
    const process = spawn(ffmpegPath, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      'pipe:0',
      '-vn',
      '-c:a',
      'aac',
      '-b:a',
      bitrate,
      '-f',
      'mp4',
      'pipe:1'
    ])
    const chunks = []
    const errors = []
    process.stdout.on('data', (chunk) => chunks.push(chunk))
    process.stderr.on('data', (chunk) => errors.push(chunk))
    process.on('error', reject)
    process.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(Buffer.concat(errors).toString().trim() || `ffmpeg exited with ${code}`))
        return
      }
      resolve(Buffer.concat(chunks))
    })
    process.stdin.end(buffer)
  })

export default convertToM4a
