// DECLARACION DE VARIABLES Y PANTALLAS
const URL_BASE = "https://movielist.develotion.com";
const MENU = document.querySelector("#menu");
const ROUTER = document.querySelector("#ruteo");
const NAV = document.querySelector("ion-nav");

const HOME = document.querySelector("#pantalla-home");
const REGISTRO = document.querySelector("#pantalla-registro");
const LOGIN = document.querySelector("#pantalla-login");
const AGREGARPELICULA = document.querySelector("#pantalla-agregarPelicula");
const LISTARPELICULA = document.querySelector("#pantalla-listarPelicula");
const ESTADISTICAS = document.querySelector("#pantalla-estadisticas");
const MAPA = document.querySelector("#pantalla-mapa");

let map = null;

// ==========================================
// INICIO Y EVENTOS
// ==========================================

Inicio();

function Inicio() {
    ArmarMenu();
    Eventos();
}

function Eventos() {
    ROUTER.addEventListener("ionRouteDidChange", Navegar);
    document.querySelector("#btnLogin").addEventListener("click", TomarDatosLogin);
    document.querySelector("#btnRegistro").addEventListener("click", TomarDatosRegistro);
    document.querySelector("#btnAltaPelicula").addEventListener("click", AgregarPelicula);
    document.querySelector("#selFiltroFecha").addEventListener("ionChange", ListarPelicula);
}

// ==========================================
// NAVEGACIÓN Y MENÚ
// ==========================================

function ArmarMenu() {
    let hayToken = localStorage.getItem("token");

    let html = `  <ion-item href="/">Home</ion-item>`;
    if (hayToken) {
        html += `   
                   <ion-item href="/agregarPelicula">Agregar Peliculas</ion-item>
                   <ion-item href="/listarPelicula">Listar Peliculas</ion-item>
                   <ion-item href="/estadisticas">Estadísticas</ion-item>
                   <ion-item href="/mapa">Mapa de usuarios</ion-item>
                   <ion-item onclick="CerrarSesion()">Logout</ion-item>
                  `;
    } else {
        html += `   <ion-item href="/registro">Registro</ion-item>
                    <ion-item href="/login">Login</ion-item>`;
    }
    document.querySelector("#menu-opciones").innerHTML = html;
}

function Navegar(evt) {
    let ruta = evt.detail.to;
    console.log(ruta);

    OcultarPantallas();

    if (ruta == "/") {
        HOME.style.display = "block";
    } else if (ruta == "/registro") {
        REGISTRO.style.display = "block";
        PaisesAPI(); // Funcion que permite tomar los paises.
    } else if (ruta == "/login") {
        LOGIN.style.display = "block";
    } else if (ruta == "/agregarPelicula") {
        AGREGARPELICULA.style.display = "block";
        CategoriasAPI(); // Funcion que permite tomar las categorias con token.
    } else if (ruta == "/listarPelicula") {
        LISTARPELICULA.style.display = "block";
        ListarPelicula(); // Funcion que muestra la lista de peliculas.
    } else if (ruta == "/estadisticas") {
        ESTADISTICAS.style.display = "block";
        CargarEstadisticas();
    } else if (ruta == "/mapa") {
        MAPA.style.display = "block";
        CargarMapa();
    }

    MENU.close();
}

function OcultarPantallas() {
    HOME.style.display = "none";
    REGISTRO.style.display = "none";
    LOGIN.style.display = "none";
    LISTARPELICULA.style.display = "none";
    MAPA.style.display = "none";
    AGREGARPELICULA.style.display = "none";
    ESTADISTICAS.style.display = "none";
}

function CerrarSesion() {
    localStorage.clear();
    ArmarMenu();
    MENU.close();
    NAV.push("page-home");
}

// ==========================================
// USUARIOS (REGISTRO Y LOGIN)
// ==========================================

async function TomarDatosRegistro() {
    let u = document.querySelector("#txtRegistroUsuario").value;
    let p = document.querySelector("#txtRegistroPassword").value;
    let idPais = document.querySelector("#selRegistroPais").value;

    if (!u || !p || !idPais) {
        Alertar("Campos vacíos", "", "No pueden haber campos vacíos");
        return;
    }

    let r = new Object();
    r.usuario = u;
    r.password = p;
    r.idPais = Number(idPais);

    try {
        PrenderLoader("Registrando usuario");
        let response = await fetch(`${URL_BASE}/usuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(r),
        });

        if (response.ok) {
            MostrarToast("Usuario registrado correctamente", 3000);
            let data = await response.json();
            localStorage.setItem("token", data.token);
            ArmarMenu();
            NAV.push("page-home");
        } else {
            let data = await response.json();
            Alertar("Error al registrar el usuario", "", data.mensaje);
        }
    } catch (error) {
        console.error("Error al registrar usuario:", error);
        Alertar("Ha ocurrido un error inesperado", "", error);
    }
    ApagarLoader();
}

async function TomarDatosLogin() {
    let em = document.querySelector("#txtLoginUsuario").value;
    let ps = document.querySelector("#txtLoginPassword").value;

    let ObjLogin = new Object();
    ObjLogin.usuario = em;
    ObjLogin.password = ps;

    if (!em || !ps) {
        Alertar("Campos vacíos", "", "No pueden haber campos vacíos");
        return;
    }

    try {
        PrenderLoader("Iniciando sesión");

        let response = await fetch(`${URL_BASE}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(ObjLogin),
        });

        if (response.ok) {
            MostrarToast("Sesión iniciada correctamente", 3000);
            let data = await response.json();
            localStorage.setItem("token", data.token);
            ArmarMenu();
            NAV.push("page-home");
        } else {
            let data = await response.json();
            Alertar("Error al loguearse", "", data.mensaje);
        }
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        Alertar("Ha ocurrido un error inesperado", "", error);
    }
    ApagarLoader();
}

async function PaisesAPI() {
    const comboPaises = document.querySelector("#selRegistroPais");

    try {
        PrenderLoader("Cargando países...");
        // Reutilizamos ObtenerPaises que ya hace la peticion GET a /paises
        let paises = await ObtenerPaises();
        if (paises && paises.length > 0) {
            let html = `<ion-select-option value="">Seleccione un país</ion-select-option>`;
            for (let p of paises) {
                html += `<ion-select-option value="${p.id}">${p.nombre}</ion-select-option>`;
            }
            comboPaises.innerHTML = html;
        } else {
            Alertar("Error al cargar países", "", "No se pudieron obtener los países");
        }
    } catch (error) {
        console.error("Error en PaisesAPI:", error);
        Alertar("Error al cargar países", "", "Ha ocurrido un error");
    }
    ApagarLoader();
}

async function ObtenerPaises() {
    try {
        let response = await fetch(`${URL_BASE}/paises`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (response.ok) {
            let data = await response.json();
            return data.paises;
        } else {
            return [];
        }
    } catch (error) {
        console.error("Error al obtener paises:", error);
        return [];
    }
}

async function UsuariosPaises() {
    let token = localStorage.getItem("token");

    try {
        let response = await fetch(`${URL_BASE}/usuariosPorPais`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
            },
        });

        if (response.status === 401) {
            CerrarSesion();
            return [];
        } else if (response.ok) {
            let data = await response.json();
            return data.paises;
        } else {
            return [];
        }
    } catch (error) {
        console.error("Error al obtener usuarios por paises:", error);
        return [];
    }
}

// ==========================================
// PELÍCULAS (LISTAR, AGREGAR, ELIMINAR, CATEGORÍAS)
// ==========================================

async function AgregarPelicula() {
    const selCategoria = document.querySelector("#selCategoria").value;
    const txtNombrePeli = document.querySelector("#txtNombrePeli").value.trim();
    const txtFechaPeli = document.querySelector("#txtFechaPeli").value.trim();
    const txtComentario = document.querySelector("#txtComentario").value.trim();

    const hoy = new Date();
    const fechaSeleccionada = new Date(txtFechaPeli);

    const token = localStorage.getItem("token");

    if (!selCategoria || !txtNombrePeli || !txtFechaPeli || !txtComentario) {
        Alertar("Campos vacíos", "", "No pueden haber campos vacíos");
        return;
    }

    if (fechaSeleccionada > hoy) {
        Alertar("Fecha invalida", "", "La fecha no puede ser mayor a la de hoy");
        return;
    }

    try {
        PrenderLoader("Verificando comentario...");
        let valComentario = await ComentarioIA(txtComentario);

        if (!valComentario) {
            ApagarLoader();
            Alertar("Error de registro", "", "Por comentario negativo no se guardará la película");
            return;
        }

        let ObjAgregarPeli = new Object();

        ObjAgregarPeli.idCategoria = selCategoria;
        ObjAgregarPeli.nombre = txtNombrePeli;
        ObjAgregarPeli.fecha = txtFechaPeli;

        let response = await fetch(`${URL_BASE}/peliculas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
            },
            body: JSON.stringify(ObjAgregarPeli),
        });
        if (response.ok) {
            MostrarToast("Pelicula creada correctamente", 3000);
            document.querySelector("#txtNombrePeli").value = "";
            document.querySelector("#txtFechaPeli").value = "";
            document.querySelector("#selCategoria").value = "";
            document.querySelector("#txtComentario").value = "";
        } else if (response.status === 401) {
            CerrarSesion();
        } else {
            let data = await response.json();
            Alertar("Error al agregar película", "", data.mensaje || "Error desconocido");
        }
    } catch (error) {
        console.error("Error al agregar película:", error);
        Alertar("Ha ocurrido un error inesperado", "", error);
    }
    ApagarLoader();
}

async function ListarPelicula() {
    const contenedor = document.querySelector("#lista-pelicula");

    try {
        PrenderLoader("Cargando tus películas...");

        // Reutilizamos ObtenerCategorias
        let categorias = await ObtenerCategorias();
        // Reutilizamos ObtenerPeliculas
        let listaP = await ObtenerPeliculas();

        let filtro = document.querySelector("#selFiltroFecha").value;
        let hoy = new Date();

        let listaFiltrada = listaP.filter((p) => {
            if (filtro === "todas") {
                return true;
            }

            let fechaPeli = new Date(p.fechaEstreno);
            let diferenciaMilisegundos = hoy - fechaPeli;
            let diasPasados = diferenciaMilisegundos / (1000 * 60 * 60 * 24);

            if (filtro === "semana") {
                return diasPasados <= 7;
            } else if (filtro === "mes") {
                return diasPasados <= 30;
            }
        });

        let html = `<ion-list>`;

        if (!listaP || listaP.length === 0) {
            html += `<ion-item><ion-label>No has registrado películas aún.</ion-label></ion-item>`;
        } else {
            for (let p of listaFiltrada) {
                let catPeli = categorias.find((c) => Number(c.id) === Number(p.idCategoria));

                let emoji = catPeli ? catPeli.emoji : "🎬";
                let nombreCat = catPeli ? catPeli.nombre : "General";

                html += `
                    <ion-item>
                        <ion-label slot="start" style="font-size: 28px;">${emoji}</ion-label>
                        <ion-label>
                            <h2>${p.nombre}</h2>
                            <p>Categoría: ${nombreCat}</p>
                            <p>Vista el: ${p.fechaEstreno || p.fecha}</p> 
                        </ion-label>
                        <ion-button slot="end" color="danger" onclick="EliminarPelicula(${p.id})">
                            Borrar
                        </ion-button>
                    </ion-item>`;
            }
        }

        html += `</ion-list>`;
        contenedor.innerHTML = html;
    } catch (error) {
        console.error("Error en el listado:", error);
        Alertar("Error", "", "No se pudo cargar el listado de películas.");
    } finally {
        ApagarLoader();
    }
}

async function EliminarPelicula(idPelicula) {
    const token = localStorage.getItem("token");

    try {
        PrenderLoader("Eliminando película...");
        let response = await fetch(`${URL_BASE}/peliculas/${idPelicula}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
            },
        });

        if (response.status === 401) {
            CerrarSesion();
        } else if (response.ok) {
            MostrarToast("Película eliminada correctamente", 3000);
            ListarPelicula();
        } else {
            let data = await response.json();
            Alertar("Error al eliminar", "", data.mensaje || "Ocurrió un error al eliminar");
        }
    } catch (error) {
        console.error("Error al eliminar película:", error);
        Alertar("Ha ocurrido un error inesperado", "", error);
    }
    ApagarLoader();
}

async function ObtenerPeliculas() {
    let token = localStorage.getItem("token");

    try {
        let response = await fetch(`${URL_BASE}/peliculas`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
            },
        });

        if (response.status === 401) {
            CerrarSesion();
            return [];
        } else if (response.ok) {
            let data = await response.json();
            return data.peliculas;
        } else {
            return [];
        }
    } catch (error) {
        console.error("Error al obtener películas:", error);
        return [];
    }
}

async function CategoriasAPI() {
    const selCategoria = document.querySelector("#selCategoria");
    if (!selCategoria) return;

    try {
        PrenderLoader("Cargando categorías...");
        // Reutilizamos ObtenerCategorias
        let categorias = await ObtenerCategorias();

        if (categorias && categorias.length > 0) {
            let html = `<ion-select-option value="">Seleccione Categoría</ion-select-option>`;
            categorias.forEach((cat) => {
                html += `<ion-select-option value="${cat.id}">${cat.emoji} ${cat.nombre}</ion-select-option>`;
            });
            selCategoria.innerHTML = html;
        } else {
            Alertar("Error al cargar categorias", "", "No hay categorias a seleccionar");
        }
    } catch (error) {
        console.error("Error al cargar categorías:", error);
        Alertar("Error al cargar categorías", "", "Ha ocurrido un error al obtener las categorias");
    }
    ApagarLoader();
}

async function ObtenerCategorias() {
    let token = localStorage.getItem("token");

    try {
        let response = await fetch(`${URL_BASE}/categorias`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
            },
        });

        if (response.status === 401) {
            CerrarSesion();
            return [];
        } else if (response.ok) {
            let data = await response.json();
            return data.categorias;
        } else {
            return [];
        }
    } catch (error) {
        console.error("Error al obtener categorías:", error);
        return [];
    }
}

async function ComentarioIA(comentario) {
    let ObjComentario = new Object();
    ObjComentario.prompt = comentario;

    try {
        let response = await fetch(`${URL_BASE}/genai`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(ObjComentario),
        });
        if (response.ok) {
            let data = await response.json();
            return data.sentiment == "Positivo" || data.sentiment == "Neutro";
        } else {
            return false;
        }
    } catch (error) {
        console.error("Error en la evaluación de IA:", error);
        return false;
    }
}

// ==========================================
// ESTADÍSTICAS
// ==========================================

async function CargarEstadisticas() {
    try {
        PrenderLoader("Cargando estadísticas...");
        let peliculas = await ObtenerPeliculas();
        let categorias = await ObtenerCategorias();

        if (peliculas.length === 0) {
            document.querySelector("#contenedor-stats-categorias").innerHTML = "<p>No hay películas para analizar.</p>";
            document.querySelector("#contenedor-stats-edad").innerHTML = "";
            ApagarLoader();
            return;
        }

        CantidadCategorias(categorias, peliculas);
        PorcentajesEdades(categorias, peliculas);
    } catch (error) {
        console.error("Error al cargar estadísticas:", error);
        Alertar("Error", "", "Ha ocurrido un error al cargar las estadísticas");
    }
    ApagarLoader();
}

function PorcentajesEdades(categorias, peliculas) {
    let cantidadMayores12 = 0;
    let cantidadResto = 0;
    for (let peli of peliculas) {
        let categoriaEncontrada = categorias.find((c) => Number(c.id) === Number(peli.idCategoria));

        if (categoriaEncontrada) {
            if (categoriaEncontrada.edad_requerida > 12) {
                cantidadMayores12++;
            } else {
                cantidadResto++;
            }
        }
    }

    let porcentajeMayores12 = (cantidadMayores12 * 100) / peliculas.length;
    let porcentajeResto = (cantidadResto * 100) / peliculas.length;

    let htmlEdad = `
        <ion-list>
           <ion-item>Mayores de 12: ${Math.round(porcentajeMayores12)}%</ion-item>
            <ion-item>Para todo público: ${Math.round(porcentajeResto)}%</ion-item>
        </ion-list>
    `;

    document.querySelector("#contenedor-stats-edad").innerHTML = htmlEdad;
}

function CantidadCategorias(categorias, peliculas) {
    let conteoCategorias = {};

    for (let peli of peliculas) {
        let categoriaEncontrada = categorias.find((c) => Number(c.id) === Number(peli.idCategoria));
        let nombreCat = categoriaEncontrada ? categoriaEncontrada.nombre : "Desconocida";

        if (conteoCategorias[nombreCat]) {
            conteoCategorias[nombreCat] = conteoCategorias[nombreCat] + 1;
        } else {
            conteoCategorias[nombreCat] = 1;
        }
    }

    let htmlCategorias = "<ion-list>";
    for (let nombre in conteoCategorias) {
        htmlCategorias += `<ion-item>${nombre}: ${conteoCategorias[nombre]} películas</ion-item>`;
    }
    htmlCategorias += "</ion-list>";

    document.querySelector("#contenedor-stats-categorias").innerHTML = htmlCategorias;
}

// ==========================================
// MAPA
// ==========================================

function CargarMapa() {
    setTimeout(function () {
        CrearMapa();
    }, 100);
}

async function CrearMapa() {
    try {
        PrenderLoader("Cargando mapa...");
        let paises = await ObtenerPaises();
        let usuariosPorPais = await UsuariosPaises();
        let marcadoresDibujados = 0;

        if (map != null) {
            map.remove();
        }

        map = L.map("map").setView([0, 0], 2);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            minZoom: 1,
            attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        for (let usPais of usuariosPorPais) {
            let paisEncontrado = paises.find((p) => Number(p.id) === Number(usPais.id));

            if (paisEncontrado) {
                let lat = paisEncontrado.latitud;
                let lon = paisEncontrado.longitud;
                let cantidadUsuarios = usPais.cantidadDeUsuarios;
                let nombrePais = paisEncontrado.nombre;

                let marker = L.marker([lat, lon])
                    .addTo(map)
                    .bindPopup(`<b>${nombrePais}</b><br>Cant.Usuarios: ${cantidadUsuarios}`);

                marcadoresDibujados++;

                if (marcadoresDibujados === 10) {
                    break;
                }
            }
        }
    } catch (error) {
        console.error("Error al crear el mapa:", error);
        Alertar("Error", "", "No se pudo cargar el mapa.");
    }
    ApagarLoader();
}


// ==========================================
// FUNCIONES AUXILIARES (UI)
// ==========================================

const loading = document.createElement("ion-loading");

function PrenderLoader(texto) {
    loading.cssClass = "my-custom-class";
    loading.message = texto;
    document.body.appendChild(loading);
    loading.present();
}

function ApagarLoader() {
    loading.dismiss();
}

function Alertar(titulo, subtitulo, mensaje) {
    const alert = document.createElement("ion-alert");
    alert.cssClass = "my-custom-class";
    alert.header = titulo;
    alert.subHeader = subtitulo;
    alert.message = mensaje;
    alert.buttons = ["OK"];
    document.body.appendChild(alert);
    alert.present();
}

function MostrarToast(mensaje, duracion) {
    const toast = document.createElement("ion-toast");
    toast.message = mensaje;
    toast.duration = duracion;

    document.body.appendChild(toast);
    toast.present();
}
