import nodemailer from 'nodemailer'

const emailRegistro = async(datos) => {
    // Looking to send emails in production? Check out our Email API/SMTP product!
    // console.log(process.env.EMAIL_HOST)
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    // console.log(datos)
    const {email, nombre, token } = datos

    //Enviar el email
    await transport.sendMail({
        from: '"BienesRaices.com" <no-reply@bienesraices.com>',
        to: email,
        subject: 'Confirma tu cuenta en BienesRaices.com',
        text: 'Confirma tu cuenta en BienesRaices.com',
        html: `<p>Hola ${nombre}, comprueba tu cuenta en BienesRaices.com</p>

        <p>Tu cuenta esta lista, solo debes confirmarla en el siguiente enlace: 
        <a href="${process.env.BACKEND_URL}:${process.env.PORT ?? 3000}/auth/confirmar/${token}">Confirmar Cuenta</a></p>
        
        <p>Si tu no creaste esta cuenta, puedes ignorar el mensaje.</p>`
    })
}

const emailOlvidePassword = async(datos) => {
    // Looking to send emails in production? Check out our Email API/SMTP product!
    // console.log(process.env.EMAIL_HOST)
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    // console.log(datos)
    const {email, nombre, token } = datos

    //Enviar el email
    await transport.sendMail({
        from: '"BienesRaices.com" <no-reply@bienesraices.com>',
        to: email,
        subject: 'Reestablece tu Password en BienesRaices.com',
        text: 'Reestablece tu Password en BienesRaices.com',
        html: `<p>Hola ${nombre}, has solicitado reestableces tu password en bienesraices.com</p>

        <p>Sigue el siguiente enlace para generar un password nuevo: 
        <a href="${process.env.BACKEND_URL}:${process.env.PORT ?? 3000}/auth/olvide-password/${token}">Reestablecer password</a></p>
        
        <p>Si tu no solicitaste el cambio de password, puedes ignorar el mensaje.</p>`
    })
}


export{
    emailRegistro, emailOlvidePassword
}