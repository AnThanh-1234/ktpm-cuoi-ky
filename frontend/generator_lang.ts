const fs = require('fs')
const input = require('./src/i18n/languages/en.json')

type JsonObject = {
  [key: string]: string | JsonObject
}

const data = {}

function walk(obj: JsonObject, prefix: string, out: JsonObject) {
  Object.keys(obj).forEach((key) => {
    const newPath = prefix ? `${prefix}.${key}` : key
    if (typeof obj[key] === 'object') {
      out[key] = {}
      walk(obj[key], newPath, out[key])
    } else {
      out[key] = newPath
    }
  })
}

walk(input, '', data)
fs.writeFile(
  './src/i18n/lang.ts',
  `/* eslint-disable prettier/prettier */
export const Lang = ${
    JSON.stringify(data, null, 2)
      .replace(/"(\w+)"\s*:/g, '$1:') // remove the quotation marks from the key
      .replace(/"/g, "'") // change value " to '
  }  
    `,
  'utf8',
  (err: any) => {
    if (err) {
      return console.log(err)
    }
    console.log('Generator lang success')
  },
)
