import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { generarId } from '../helpers/tokens.js'

const storage = multer.diskStorage({
    destination: function(req, file, cb){
        
        const carpeta = path.join(process.cwd(), './public/uploads/')

        //si no existe la carpeta, la creamos
        if(!fs.existsSync(carpeta)){
            fs.mkdirSync(carpeta, { recursive: true })
        }

        cb(null, carpeta)
        //cb(null, './public/uploads/')
    },
    filename: function(req, file, cb){
        cb(null, generarId() + path.extname(file.originalname))
    }
})

const upload = multer({ storage })

export default upload