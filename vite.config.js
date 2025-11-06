import { defineConfig } from 'vite'
import pug from 'vite-plugin-pug'
import { resolve } from 'path'

export default defineConfig({
    plugins: [pug()],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'src/pages/index.pug'),
                booking: resolve(__dirname, 'src/pages/booking.pug'),
                'monarque-kyiv-centr': resolve(__dirname, 'src/pages/restaurant/monarque-kyiv-centr.pug'),
                'monarque-podil': resolve(__dirname, 'src/pages/restaurant/monarque-podil.pug'),
                'monarque-pechersk': resolve(__dirname, 'src/pages/restaurant/monarque-pechersk.pug'),
                'monarque-shuliavka': resolve(__dirname, 'src/pages/restaurant/monarque-shuliavka.pug'),
                'monarque-poznyaky': resolve(__dirname, 'src/pages/restaurant/monarque-poznyaky.pug'),
                'monarque-zoloti-vorota': resolve(__dirname, 'src/pages/restaurant/monarque-zoloti-vorota.pug'),
                'monarque-lukianivska': resolve(__dirname, 'src/pages/restaurant/monarque-lukianivska.pug')
            }
        }
    }
})

