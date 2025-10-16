import { unlink } from 'node:fs/promises'
import { validationResult } from 'express-validator'
// import Precio from '../models/Precio.js'
// import Categoria from '../models/Categoria.js'
import { Precio, Categoria, Propiedad, Mensaje, Usuario } from '../models/index.js'
import { esVendedor, fromatearFecha } from '../helpers/index.js'

const admin = async(req, res) =>{
    //Leer QueryString
    const { pagina: paginaActual } = req.query
    //Contenga numeros: const expresion = /[0-9]/
    //Siempre iniciar y finalizar con digitos
    const expresion = /^[1-9]$/

    if(!expresion.test(paginaActual)){
        return res.redirect('/mis-propiedades?pagina=1')
    }

    try{
        const { id } = req.usuario
        //Limites y offset para el paginador
        const limit = 3;
        const offset = ((paginaActual * limit) - limit)

        const [propiedades, total] = await Promise.all([
            Propiedad.findAll({
                limit,
                offset,
                where: {
                    usuarioId : id
                },
                include: [
                    { model: Categoria, as: 'categoria' },
                    { model: Precio, as: 'precio' },
                    { model: Mensaje, as: 'mensajes' }
                ]
            }),
            Propiedad.count({
                where: {
                    usuarioId : id
                }
            })
        ])
        

        res.render('propiedades/admin',{
            pagina: 'Mis propiedades',
            propiedades,
            csrfToken: req.csrfToken(),
            paginas: Math.ceil(total / limit),
            paginaActual: Number(paginaActual),
            total,
            offset,
            limit
        })
    }catch(error){
        console.log(error)
    }
}

//Formulario para crear una nueva propiedad
const crear = async (req, res) =>{
    //consultar modelo de precio y categorias
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ])

    res.render('propiedades/crear', {
        pagina: 'Crear Propiedad',
        csrfToken: req.csrfToken(),
        categorias,
        precios,
        datos: {}
    })
}

const guardar = async(req, res) =>{
    //Validacion
    let resultado = validationResult(req)
    console.log('Errores de validación:', resultado.array())


    if(!resultado.isEmpty()){
        const [categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ])
        return res.render('propiedades/crear', {
            pagina: '',
            csrfToken: req.csrfToken(),
            categorias,
            precios,
            errores: resultado.array(),
            datos: req.body
        })
    }

    // Crear un registro
    const { titulo, descripcion, habitaciones, estacionamiento, wc, calle, lat, lng, precio: precioId, categoria: categoriaId } = req.body
    
    console.log(req.usuario)

    const { id: usuarioId } = req.usuario
    
    try{
        const propiedadGuardada = await Propiedad.create({
            //titulo: req.body.titulo,
            titulo,
            descripcion,
            habitaciones, 
            estacionamiento, 
            wc,
            calle, 
            lat, 
            lng, 
            precioId, 
            categoriaId, 
            usuarioId,
            imagen: ''
        })

        const { id } = propiedadGuardada
        res.redirect(`/propiedades/agregar-imagen/${id}`)
    }catch(error){
        console.log(error)
    }
}

const agregarImagen = async(req, res) => {
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }
    //validar que la propiedad no este publicada
    if(propiedad.publicado){
        return res.redirect('/mis-propiedades')
    }
    //validar que la propiedad pertenece a quien visita la pagina
    console.log(req.usuario)
    console.log(propiedad.usuarioId)

    if(req.usuario.id.toString() !== propiedad.usuarioId.toString()){
        return res.redirect('/mis-propiedades')
    }

    // res.send(`Agregando Imagen ${id}`)
    res.render('propiedades/agregar-imagen', {
        pagina: `Agregar Imagen: ${propiedad.titulo}`,
        csrfToken: req.csrfToken(),
        propiedad
    })
}

const almacenarImagen = async(req, res, next) => {
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }
    
    //validar que la propiedad no este publicada
    if(propiedad.publicado){
        return res.redirect('/mis-propiedades')
    }
    //validar que la propiedad pertenece a quien visita la pagina
    console.log(req.usuario)
    console.log(propiedad.usuarioId)

    if(req.usuario.id.toString() !== propiedad.usuarioId.toString()){
        return res.redirect('/mis-propiedades')
    }

    try{
        console.log(req.file)

        //almacenar la iamgen y publicar la propiedad
        propiedad.imagen = req.file.filename
        propiedad.publicado = 1
        await propiedad.save()
        //res.redirect('/mis-propiedades')
        next()
    } catch(error){
        console.log(error)
    }
}

const editar = async(req, res) => {
    const { id } = req.params
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }

    //Revisar que quien visita la url es quien creo la propiedad
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/mis-propiedades')
    }

    //Consultar model de precio y categorias
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ])

    res.render('propiedades/editar', {
        pagina: `Editar Propiedad: ${propiedad.titulo}`,
        csrfToken: req.csrfToken(),
        categorias,
        precios,
        datos: propiedad
    })
}

const guardarCambios = async(req, res) =>{
    //Verificar la validación
    //Validacion
    let resultado = validationResult(req)
    console.log('Errores de validación:', resultado.array())


    if(!resultado.isEmpty()){
        const [categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ])
        return res.render('propiedades/editar', {
            pagina: 'Editar Propiedad',
            csrfToken: req.csrfToken(),
            categorias,
            precios,
            errores: resultado.array(),
            datos: req.body
        })
    }


    const { id } = req.params
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }

    //Revisar que quien visita la url es quien creo la propiedad
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/mis-propiedades')
    }

    //Reescribir el objeto y actualizarlo
    try{
        const {titulo, descripcion, habitaciones, estacionamiento, wc, calle, lat, lng, precio: precioId, categoria: categoriaId} = req.body
        propiedad.set({
            titulo,
            descripcion,
            habitaciones,
            estacionamiento,
            wc,
            calle,
            lat,
            lng,
            precioId,
            categoriaId
        })

        await propiedad.save();
        res.redirect('/mis-propiedades')

    }catch(error){
        console.log(error)
    }
    

    
    console.log("guardando cambios")
}

const eliminar = async(req, res) => {
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }

    if(req.usuario.id.toString() !== propiedad.usuarioId.toString()){
        return res.redirect('/mis-propiedades')
    }

    //Eliminar la imagen
    await unlink(`public/uploads/${propiedad.imagen}`)
    console.log(`Se eliminó la imagen ${propiedad.imagen}`)

    //Eliminar la propiedad
    await propiedad.destroy()
    res.redirect('/mis-propiedades')
}

//Modifica el estado de la propiedad
const cambiarEstado = async(req, res) => {
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }

    if(req.usuario.id.toString() !== propiedad.usuarioId.toString()){
        return res.redirect('/mis-propiedades')
    }

    propiedad.publicado = !propiedad.publicado
    //ESTO ES LO MISMO A ESTO OTRO: 
    /* if(propiedad.publicado){
        propiedad.publicado = 0
    }else{
        propiedad.publicado = 1
    } */
    
    await propiedad.save()
    res.json({
        resultado: 'ok'
    })
}

//Muestra una propiedad
const mostrarPropiedad = async(req, res) => {
    const { id } = req.params

    //Comprobar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [
            {model: Precio, as: 'precio' },
            {model: Categoria, as: 'categoria'}
        ]
    })
    if(!propiedad || !propiedad.publicado){
        return res.redirect('/404')
    }

    // console.log(esVendedor(req.usuario?.id, propiedad.usuarioId))

    res.render('propiedades/mostrar', {
        propiedad,
        pagina: propiedad.titulo,
        csrfToken: req.csrfToken(),
        usuario: req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId)
    })
}

//Enviar mensaje
const enviarMensaje = async(req, res) => {
    const { id } = req.params

    //Comprobar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [
            {model: Precio, as: 'precio' },
            {model: Categoria, as: 'categoria'}
        ]
    })
    if(!propiedad){
        return res.redirect('/404')
    }

    //Renderizar los errores
    //Validacion
    let resultado = validationResult(req)
    console.log('Errores de validación:', resultado.array())

    if(!resultado.isEmpty()){
        return res.render('propiedades/mostrar', {
            propiedad,
            pagina: propiedad.titulo,
            csrfToken: req.csrfToken(),
            usuario: req.usuario,
            esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
            errores: resultado.array()
        })
    }

    // console.log(req.body)
    // console.log(req.params)
    // console.log(req.usuario)

    // return;

    const { mensaje } = req.body
    const { id: propiedadId } = req.params
    const { id: usuarioId} = req.usuario

    //Almacenar el mensaje
    await Mensaje.create({
        mensaje, propiedadId, usuarioId
    })

    // console.log(esVendedor(req.usuario?.id, propiedad.usuarioId))

    res.redirect('/')
    /* res.render('propiedades/mostrar', {
        propiedad,
        pagina: propiedad.titulo,
        csrfToken: req.csrfToken(),
        usuario: req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
        errores: resultado.array()
    }) */
}

//Leer mensajes recibidos
const verMensajes = async (req, res) => {
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [
            { model: Mensaje, as: 'mensajes', 
                include: [
                    { model: Usuario.scope('eliminarPassword'), as: 'usuario' }
                ]
             }
        ]
    })

    if(!propiedad){
        return res.redirect('/mis-propiedades')
    }

    if(req.usuario.id.toString() !== propiedad.usuarioId.toString()){
        return res.redirect('/mis-propiedades')
    }
    
    res.render('propiedades/mensajes', {
        pagina: 'Mensajes',
        mensajes: propiedad.mensajes,
        fromatearFecha
    })
}

export {
    admin, crear, guardar, agregarImagen, almacenarImagen, editar, guardarCambios, eliminar, cambiarEstado, mostrarPropiedad, enviarMensaje, verMensajes
}