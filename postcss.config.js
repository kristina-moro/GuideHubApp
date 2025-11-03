// postcss.config.js
import inlineSvg      from 'postcss-inline-svg'
import svgo           from 'postcss-svgo'
import tailwindPlugin from '@tailwindcss/postcss'
import autoprefixer   from 'autoprefixer'

export default {
  plugins: [
    inlineSvg(),
    svgo(),
    tailwindPlugin(),
    autoprefixer(),
  ],
}
