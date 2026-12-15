import {readFileSync} from 'node:fs'
import test from 'ava'

const privacy = readFileSync(
  new URL('../../PRIVACY.md', import.meta.url),
  'utf8',
)

test('privacy policy names Monz Online LLC as controller', (t) => {
  t.regex(
    privacy,
    /### Controller\n\nMonz Online LLC {2}\n7901 4th St N #37795/,
  )
  t.regex(
    privacy,
    /### Verantwortlicher\n\nMonz Online LLC {2}\n7901 4th St N #37795/,
  )
  t.regex(privacy, /Philipp Alexander Monz/)
  t.notRegex(privacy, /Mähdergasse|Dornbirn|6850/)
})
