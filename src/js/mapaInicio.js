// import { categoria } from "../../controllers/appController";

(function (){
    const lat = 43.327393;
    const lng = -1.9319377;
    const mapa = L.map('mapa-inicio').setView([lat, lng ], 11);

    let markers = new L.FeatureGroup().addTo(mapa)

    let propiedades = []

    //Filtros
    const filtros = {
        categoria: '',
        precios: ''
    }
    const categoriasSelect = document.querySelector('#categorias')
    const preciosSelect = document.querySelector('#precios')

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);

    //Filtrado de categorias y precios
    categoriasSelect.addEventListener('change', e =>{
        console.log(+e.target.value)
        filtros.categoria = +e.target.value
        filtrarPropiedades()
    })
    preciosSelect.addEventListener('change', e =>{
        console.log(+e.target.value)
        filtros.precio = +e.target.value
        filtrarPropiedades()
    })

    const obtenerPropiedades = async() => {
        try{
            const url = '/api/propiedades'
            const respuesta = await fetch(url)
            propiedades = await respuesta.json()
            console.log(propiedades)
            
            mostrarPropiedades(propiedades)

        }catch(error){
            console.log(error)
        }
    }

    const mostrarPropiedades = propiedades => {
        //Limpiar los markers previos
        markers.clearLayers()
        
        propiedades.forEach(propiedad => {
            //Agregar los pines
            const marker = L.marker([propiedad?.lat, propiedad?.lng], {
                autoPan: true
            })
            .addTo(mapa)
            .bindPopup(`
                <p class="text-indigo-600 font-bold">${propiedad.categoria.nombre}</p>
                <h1 class="text-md font-extrabold uppercase my-3">${propiedad?.titulo}</h1>
                <img src="/uploads/${propiedad?.imagen}" alt="Imagen de la propiedad ${propiedad?.titulo}">
                <p class="text-gray-600 font-bold">${propiedad.precio.nombre}</p>
                <a href="/propiedad/${propiedad.id}" class="bg-indigo-600 block p-2 text-center font-bold uppercase text-white">Ver propiedad</a>
                `)

            markers.addLayer(marker)
        })
        // console.log(propiedades)
    }
    const filtrarPropiedades = () => {
        const resultado = propiedades.filter( filtrarCategoria ).filter( filtrarPrecio )
        //console.log(resultado)
        mostrarPropiedades(resultado)
    }
    const filtrarCategoria = (propiedad) => {
        //console.log(propiedad.categoriaId)
        return filtros.categoria ? propiedad.categoriaId === filtros.categoria : propiedad
    }
    const filtrarPrecio = (propiedad) => {
        //console.log(propiedad.categoriaId)
        return filtros.precio ? propiedad.precioId === filtros.precio : propiedad
    }
    obtenerPropiedades() 
})()




