import bcrypt from 'bcrypt'

const usuarios = [
    {
        nombre: 'Elixabet',
        email: 'elixabet@eywa.space',
        confirmado: 1,
        password: bcrypt.hashSync('password', 10)
    }
]

export default usuarios