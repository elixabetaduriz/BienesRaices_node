import { exit } from 'node:process'
import categorias from "./categorias.js"
// import Categoria  from "../models/Categoria.js"
import precios from './precios.js'
// import Precio from '../models/Precio.js'
import usuarios from './usuarios.js'
import db from '../config/db.js'

import {Categoria, Precio, Usuario} from '../models/index.js'

const importarDatos = async () => {
    try{
        //Autenticar
        await db.authenticate()

        //Generar las columnas
        await db.sync()

        //Insertamos los datos
        await Promise.all([
            Categoria.bulkCreate(categorias),
            Precio.bulkCreate(precios),
            Usuario.bulkCreate(usuarios)
        ])

        console.log('Datos importados correctamente')
        exit() //no da ningun error

    }catch(error){
        console.log(error)
        //process.exit(1) //finalizar todos los procesos
        exit(1) //ha habido un error
    }
}

const eliminarDatos = async() => {
    try{
        /* await Promise.all([
            Categoria.destroy({ where: {}, truncate:true }),
            Precio.destroy({ where: {}, truncate:true })
        ]) */
       
        await db.sync({ force: true })

        console.log('Datos eliminados correctamente')
    } catch(error){
        console.log(error)
        //process.exit(1) //finalizar todos los procesos
        exit(1) //ha habido un error
    }
}

if(process.argv[2] === "-i"){ //importar
    importarDatos();
}

if(process.argv[2] === "-e"){ //eliminar
    eliminarDatos();
}