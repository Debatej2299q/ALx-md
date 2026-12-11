import { http } from '../../src/utils/http.js'
import { settings } from '../../src/config.js'
import { formatNumber } from '../../src/utils/format.js'

const headers = () => {
  const token = settings.get('api.githubToken')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default {
  info: {
    name: 'github',
    alias: ['gh'],
    desc: 'Look up a GitHub user or repository',
    usage: '{prefix}github <user> | {prefix}github repo <owner/name>',
    example: '{prefix}github repo WhiskeySockets/Baileys'
  },

  async execute(ctx) {
    const args = [...ctx.args]
    const isRepo = args[0]?.toLowerCase() === 'repo'
    if (isRepo) args.shift()
    const query = args.join(' ').trim()
    if (!query) return ctx.reply(`🐙 Give me a GitHub user or *repo owner/name*.\nExample: ${ctx.prefix}github repo WhiskeySockets/Baileys`)

    if (isRepo || query.includes('/')) {
      const [owner, repo] = query.split('/')
      if (!owner || !repo) return ctx.reply('❌ Repository must be in the form owner/name.')
      const res = await http.get(`https://api.github.com/repos/${owner}/${repo}`, { headers: headers() })
      const data = res.data
      return ctx.reply(
        [
          '╭━━━〔 GITHUB REPO 〕━━━⬣',
          `┃ ✦ Name : ${data.full_name}`,
          `┃ ✦ Description : ${data.description || '-'}`,
          `┃ ✦ Stars : ${formatNumber(data.stargazers_count)}`,
          `┃ ✦ Forks : ${formatNumber(data.forks_count)}`,
          `┃ ✦ Issues : ${formatNumber(data.open_issues_count)}`,
          `┃ ✦ Language : ${data.language || '-'}`,
          `┃ ✦ License : ${data.license?.spdx_id || '-'}`,
          `┃ ✦ URL : ${data.html_url}`,
          '╰━━━━━━━━━━━━━━⬣'
        ].join('\n')
      )
    }

    const res = await http.get(`https://api.github.com/users/${encodeURIComponent(query)}`, {
      headers: headers()
    })
    const data = res.data
    return ctx.reply(
      [
        '╭━━━〔 GITHUB USER 〕━━━⬣',
        `┃ ✦ Name : ${data.name || data.login}`,
        `┃ ✦ Username : @${data.login}`,
        `┃ ✦ Bio : ${data.bio || '-'}`,
        `┃ ✦ Repos : ${formatNumber(data.public_repos)}`,
        `┃ ✦ Followers : ${formatNumber(data.followers)}`,
        `┃ ✦ Following : ${formatNumber(data.following)}`,
        `┃ ✦ Location : ${data.location || '-'}`,
        `┃ ✦ URL : ${data.html_url}`,
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n')
    )
  }
}
