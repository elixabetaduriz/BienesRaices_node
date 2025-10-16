import express from "express";
import { formulariologin, autenticar, cerrarsesion, formularioregistro, registrar, confirmar, formularioolvidepassword, resetPassword, compobarToken, nuevoToken } from '../controllers/usuariocontroller.js'

const router = express.Router();

router.get('/login', formulariologin);
router.post('/login', autenticar);

router.post('/cerrar-sesion', cerrarsesion);

router.get('/registro', formularioregistro);
router.post('/registro', registrar);

router.get('/confirmar/:token', confirmar);

router.get('/olvide-password', formularioolvidepassword);
router.post('/olvide-password', resetPassword);

// Almacena el nuevo password
router.get('/olvide-password/:token', compobarToken);
router.post('/olvide-password/:token', nuevoToken);


// Routing
/* router.get('/', function(req, res){
    //res.send('Hola Elixabet en express')
    res.json({msg: 'Respuesta router.get'})
}); */

/* router.get('/nosotros', function(req, res){
    res.send('Informacion de nosotros')
}); */ 

/* router.get('/login', function(req, res){
    res.render('auth/login', {
        autenticado: true
    })
});


router.post('/', function(req, res){
    res.json({msg: 'Respuesta router.post'}) 
}); */

/* router.route('/')//engloba un grupo de rutas
    .get(function(req, res){
        res.json({msg: 'Respuesta desde router.route get'})
    })
    .post(function(req, res){
        res.json({msg: 'Respuesta router.route post'}) 
    }) */

export default router