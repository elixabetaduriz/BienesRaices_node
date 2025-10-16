import { Dropzone } from 'dropzone'
const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content')

//console.log(token)

//.imagen es el id del form de agregar-imagen.pug
Dropzone.options.imagen = {
    dictDefaultMessage: 'Sube tus imagenes',
    acceptedFiles: '.png,.jpg,.jpeg',
    maxFilesize: 5,
    maxFiles: 1,
    parallelUploads: 1,
    autoProcessQueue: true,
    addRemoveLinks: true,
    dictRemoveFile: 'Borrar archivo',
    //mensaje de error si se sume más archivos que los establecidos en (maxFiles y parallelUploads)
    dictMaxFilesExceeded: 'El limite es un archivo',
    headers: {
        'CSRF-Token': token
    },
    paramName: 'imagen',
    init: function(){
        const dropzone = this
        const btnPublicar = document.querySelector("#publicar")
        btnPublicar.addEventListener('click', function(){
            dropzone.processQueue()
        })
        dropzone.on('queuecomplete', function(){
            if(dropzone.getActiveFiles().length == 0){
                window.location.href = '/mis-propiedades'
            }
        })
    }
}