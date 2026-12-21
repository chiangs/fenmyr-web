import { get, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  home: '/',
  whatsNew: '/whats-new',
  licences: get('/licences.txt'),
})
