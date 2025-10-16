import Sequelize from 'sequelize'
import dotenv from 'dotenv'
dotenv.config({path: '.env'})

// con variables para que no se vean los datos de la DB
const db = new Sequelize(process.env.DB_NOMBRE , process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST,
    port: 3306,
    dialect: 'mysql',
    // crea columna de cuando se registro y cuando se actualizo
    define: {
        timestamps: true
    },
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    operatorAliases: false
});

/*                     //  (base de datos, usuario, password)
const db = new Sequelize('bienesraices', 'root', 'root', {
    host: 'localhost',
    port: 3306,
    dialect: 'mysql',
    // crea columna de cuando se registro y cuando se actualizo
    define: {
        timestamps: true
    },
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    operatorAliases: false
}); */

export default db