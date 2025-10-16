import {check, validationResult} from 'express-validator'
import bcrypt from 'bcrypt'
import Usuario from '../models/Usuario.js'
import { generarJWT, generarId } from '../helpers/tokens.js'
import { emailRegistro, emailOlvidePassword } from '../helpers/emails.js'

const formulariologin = (req, res)=>{
    res.render('auth/login', {
        pagina: 'Iniciar Sesion',
        csrfToken: req.csrfToken()
    });
};

const autenticar = async (req, res) =>{
    //Validación
    await check('email').isEmail().withMessage('Campo email es obligatorio').run(req)
    await check('password').notEmpty().withMessage('El password es obligatorio').run(req)

    let resultado = validationResult(req)

    //verificar que el resultado este vacio
    if(!resultado.isEmpty()){ 
        //hay errores. no se crea el usuario
        return res.render('auth/login', {
            pagina: 'Iniciar Sesion',
            errores: resultado.array()
        })
    }

    const { email, password } = req.body
    //Comprobar si el usuario existe
    const usuario = await Usuario.findOne({ where: { email } })

    if(!usuario){ 
        //hay errores. no se crea el usuario
        return res.render('auth/login', {
            pagina: 'Iniciar Sesion',
            errores: [{msg: 'El usuario no existe'}]
        })
    }
    
    //Comprobar si el usuario esta confirmado
    if(!usuario.confirmado){ 
        //hay errores. no se crea el usuario
        return res.render('auth/login', {
            pagina: 'Iniciar Sesion',
            errores: [{msg: 'Tu cuenta no ha sido confirmada'}]
        })
    }

    //Revisar el password
    if(!usuario.verificarPassword(password)){
        return res.render('auth/login', {
            pagina: 'Iniciar Sesion',
            errores: [{msg: 'EL password es incorrecto'}]
        })
    }

    //Autentificar usuario
    //const token = generarJWT(usuario.id)
    const token = generarJWT({ id: usuario.id, nombre: usuario.nombre })
    console.log(token)

    //Almacenar en un cookie
    return res.cookie('_token', token, {
        httpOnly: true,
        //secure: true,
        secure: false,
        sameSite: true,
    }).redirect('/mis-propiedades')
}

const cerrarsesion = (req, res) => {
    //res.send('cerrando sesion')
    return res.clearCookie('_token').status(200).redirect('/auth/login')
}

const formularioregistro = (req, res)=>{
    //console.log(req.csrfToken())
    res.render('auth/registro', {
        pagina: 'Crear Cuenta',
        csrfToken: req.csrfToken()
    })
}

const registrar = async (req, res) => {
    console.log(req.body)
    //validación
    await check('nombre').notEmpty().withMessage('Campo nombre es obligatorio').run(req)
    await check('email').isEmail().withMessage('Campo email es obligatorio').run(req)
    await check('password').isLength({min: 6}).withMessage('El password debe de tener 6 caracteres o más').run(req)
    await check('repetirpassword').custom((value, { req }) => {
        if (value !== req.body.password){
            throw new Error('El password no coincide');
        }
        return true;
    }).run(req)

    //Este da error y no se porque
    //-await check('repetirpassword').equals('password').withMessage('El password no coincide').run(req)

    let resultado = validationResult(req)

    //verificar que el resultado este vacio
    if(!resultado.isEmpty()){ 
        //hay errores. no se crea el usuario
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            errores: resultado.array(),
            usuario:{
                nombre: req.body.nombre,
                email: req.body.email
            }
        })
    }

    //Extraer datos
    const {nombre, email, password} = req.body


    //Verificar que el usuario no este duplicado
    //OPCION 1:
    //const existeUsuario = await Usuario.findOne({ where : { email: req.body.email }})
    //OPCION 2:
    const existeUsuario = await Usuario.findOne({ where : { email }})

    if (existeUsuario) { 
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            csrfToken: req.csrfToken(),
            errores: [{msg: 'El usuario ya esta registrado'}],
            usuario:{
                nombre: req.body.nombre,
                email: req.body.email
            }
        })
    }

    //Almacenar un usuario
    const usuario = await Usuario.create({
        nombre,
        email,
        password,
        token: generarId()
    })

    // console.log('este es el usuario que acabamos de dar de alta: ' + usuario + req.body)

    //Enviar email de confirmación
    await emailRegistro({
        nombre: usuario.nombre,
        email: usuario.email,
        token: usuario.token
    })

    //Mostrar mensaje de confirmación
    res.render('templates/mensaje', {
        pagina: 'Cuenta creada correctamente',
        mensaje: 'Hemos enviado un email de confirmación'
    })

    //console.log(existeUsuario)
    //return;

    /* res.json(resultado.array());
    const usuario = await Usuario.create(req.body)
    res.json(usuario) */
}

//Funcion que comprueba una cuenta
const confirmar = async (req, res) =>{
    const { token } = req.params; 
    //console.log(token)

    //verificar si el token es valido
    const usuario = await Usuario.findOne({ where: { token } })
    if(!usuario){
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Error al confirmar tu cuenta',
            mensaje: 'Hubo un error al confirmar tu cuenta, intentalo de nuevo',
            error: true
        })
    }

    //Confirmar la cuenta
    usuario.token = null;
    usuario.confirmado = true;
    await usuario.save();
    res.render('auth/confirmar-cuenta', {
        pagina: 'Cuenta confirmada',
        mensaje: 'La cuenta se confirmo correctamente'
    })

    console.log(usuario)
}

const formularioolvidepassword = (req, res)=>{
    res.render('auth/olvide-password', {
        pagina: 'Recupera tu acceso',
        csrfToken: req.csrfToken(),
    })
}

//validar email para resetearlo
const resetPassword = async (req, res) => {
    console.log(req.body);

    await check('email').isEmail().withMessage('Campo email es obligatorio').run(req)

    let resultado = validationResult(req)

    //verificar que el resultado este vacio
    if(!resultado.isEmpty()){ 
        //hay errores. no se crea el usuario
        return res.render('auth/olvide-password', {
            pagina: 'Recupera tu acceso',
            csrfToken: req.csrfToken(),
            errores: resultado.array()
        })
    }

    //Buscar el usuario
    const { email } = req.body

    const usuario = await Usuario.findOne({ where: {email} })
    if(!usuario){
        return res.render('auth/olvide-password', {
            pagina: 'Recupera tu acceso',
            csrfToken: req.csrfToken(),
            errores: [{msg: 'El email no pertenece a ningun usuario'}]
        })
    }

    //Generar token y enviar el email
    usuario.token = generarId();
    await usuario.save();

    //Enviar un email
    emailOlvidePassword({
        email: usuario.email,
        nombre: usuario.nombre,
        token: usuario.token
    })

    //Renderizar un mensaje
    res.render('templates/mensaje', {
        pagina: 'Reestablece tu password',
        mensaje: 'Hemos enviado un email con las instrucciones'
    })
}

const compobarToken = async (req, res) =>{
    const { token } = req.params;
    const usuario = await Usuario.findOne({ where: {token}})
    if(!usuario){
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Reestablece tu password',
            mensaje: 'Hubo un error al validar tu información, intentalo de nuevo',
            error: true
        })
    }

    //Mostrar formulario para modificar el password
    res.render('auth/reset-password', {
        pagina: 'Reestablece tu password',
        csrfToken: req.csrfToken()
    })
}

const nuevoToken = async (req, res) =>{
    console.log('guardando password')
    //Validar el password
    await check('password').isLength({min: 6}).withMessage('El password debe de tener 6 caracteres o más').run(req)
    
    let resultado = validationResult(req)

    //verificar que el resultado este vacio
    if(!resultado.isEmpty()){ 
        //hay errores. no se crea el usuario
        return res.render('auth/reset-password', {
            pagina: 'Reestablece tu password',
            csrfToken: req.csrfToken(),
            errores: resultado.array()
        })
    }

    const { token } = req.params
    const { password } = req.body;

    //Identificar quien hace el cambio
    const usuario = await Usuario.findOne({where: {token}})

    //Hashear el nuevo password
    const salt = await bcrypt.genSalt(10)
    usuario.password = await bcrypt.hash(password, salt);
    usuario.token = null

    await usuario.save();
    res.render('auth/confirmar-cuenta', {
        pagina: 'Password reestablecido',
        mensaje: 'EL password se guardó correctamente'
    })
}

// uno por archivo
// export default formulariologin 

// multiples exports
export{
    formulariologin, autenticar, 
    cerrarsesion,
    formularioregistro, registrar, confirmar, 
    formularioolvidepassword, resetPassword,
    compobarToken, nuevoToken
}