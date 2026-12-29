--!strict
-- Todo lo que se vende con monedas. clave = "tipo:id"
local C = {}
local function rgb(h: string): Color3
	return Color3.fromHex(h)
end
C.Rareza = { rgb("8d99a8"), rgb("45b35c"), rgb("3b82f6"), rgb("a855f7"), rgb("f59e0b"), rgb("ef4444") }
C.RarezaNombre = { "Común", "Raro", "Épico", "Leyenda", "Mítico", "Secreto" }

-- L largo, W ancho, H alto del cuerpo, R radio de llanta, S suspensión, cab = {inicio, fin, alto, parabrisas, medallón}
C.Coches = {}
local function coche(id, nombre, precio, nivel, rar, forma, L, W, H, R, S, cab, vel, acel, agarre, extra)
	local t = { id = id, nombre = nombre, precio = precio, nivel = nivel, rareza = rar, forma = forma, L = L, W = W, H = H, R = R, S = S, cab = cab, vel = vel, acel = acel, agarre = agarre }
	for k, v in extra or {} do t[k] = v end
	table.insert(C.Coches, t)
end
coche("chapulin", "Chapulín", 0, 1, 1, "compacto", 13, 7, 2.3, 1.35, 1.5, { -2.2, 5, 2.6, 2, 1.2 }, 5, 5, 6, { color = "d9500f" })
coche("vochito", "Vochito", 1200, 1, 1, "redondo", 13, 7, 2.3, 1.4, 1.5, { -2.4, 3.6, 2.7, 1.6, 2.6 }, 4, 6, 6, { color = "4fb3a5" })
coche("taxi", "Taxi del Barrio", 1800, 2, 1, "sedan", 15, 7, 2.2, 1.35, 1.4, { -2.4, 3.8, 2.4, 2, 2 }, 6, 5, 6, { color = "7a1030", segundo = "f2c230", techo = "taxi" })
coche("taconeta", "Taconeta", 2500, 3, 1, "pickup", 16, 7.4, 2.5, 1.6, 1.8, { -3, 1.2, 2.6, 1.7, .4 }, 5, 6, 6, { color = "2f6fb0", x4 = true })
coche("arenero", "Arenero", 3200, 4, 2, "buggy", 12, 7.6, 1.6, 1.8, 2.2, { -1.4, 3, 2.9, 1.2, 1 }, 6, 8, 6, { color = "f2b705", x4 = true })
coche("cuadrado", "Cuadradito", 3800, 5, 2, "caja", 12.5, 7, 2.7, 1.7, 1.9, { -1.8, 5.8, 2.7, .9, .2 }, 5, 6, 8, { color = "5c6b3c", x4 = true })
coche("combi", "Combi Playera", 4200, 6, 2, "van", 15.5, 7.4, 2.9, 1.45, 1.6, { -6, 7.2, 3, 1.4, .4 }, 5, 5, 6, { color = "e8e3d5", segundo = "e2683c" })
coche("rayo", "Rayo Azul", 5200, 7, 2, "sedan", 15, 7.4, 2.1, 1.45, 1.4, { -1.8, 4, 2.2, 2.4, 2 }, 8, 8, 7, { color = "0b3f9e", aleron = true })
coche("tejon", "Tejón", 6000, 8, 2, "abierto", 13, 7.6, 2.6, 1.95, 2.3, { -1.6, 4.4, 2.7, .7, .2 }, 6, 7, 9, { color = "1f6a3c", x4 = true })
coche("patrulla", "Patrullón", 7000, 9, 2, "sedan", 16, 7.6, 2.3, 1.5, 1.5, { -2.2, 4, 2.4, 2.1, 2 }, 8, 7, 7, { color = "14181f", segundo = "f1f3f5", techo = "sirena" })
coche("familiar", "Explorona", 7800, 10, 2, "caja", 16.5, 7.8, 2.8, 1.8, 2, { -2.6, 7.4, 2.8, 1.6, .6 }, 6, 7, 8, { color = "8a8f96", x4 = true })
coche("gallo", "Gallo de Pelea", 9500, 12, 3, "muscle", 16.5, 7.8, 2.2, 1.6, 1.4, { -.6, 4.2, 2.1, 2, 2.4 }, 9, 8, 6, { color = "b3120e", segundo = "f4f4f4" })
coche("helados", "Camión de Helados", 11000, 13, 3, "van", 16.5, 8, 3.2, 1.6, 1.7, { -6, 7.8, 3.8, 1.8, .2 }, 5, 6, 6, { color = "ffc1d9", segundo = "ffffff", techo = "helado" })
coche("nopal", "Nopalera", 12500, 14, 3, "pickup", 17.5, 8.2, 2.9, 2.1, 2.5, { -3.4, 1.8, 2.7, 1.7, .4 }, 7, 8, 9, { color = "2f7d3b", x4 = true, barra = true })
coche("cuna", "Cuña", 15000, 16, 3, "super", 15.5, 7.8, 1.7, 1.5, 1.1, { -2.2, 3, 1.9, 3.4, 3.2 }, 10, 9, 8, { color = "d4126e", aleron = true })
coche("tractor", "Tractorón", 17000, 17, 3, "tractor", 14, 7, 2.8, 2.5, 1.6, { 1, 5, 3.2, .6, .4 }, 4, 9, 10, { color = "2e8b2e", segundo = "f2c230", x4 = true })
coche("choco", "Chocolatón", 20000, 19, 4, "angular", 17, 8, 2.7, 1.8, 1.9, { -4.6, 7.6, 2.4, 4.4, 7.2 }, 9, 9, 8, { color = "a9adb3", x4 = true, metal = true })
coche("bus", "Micro 666", 24000, 21, 4, "van", 20, 8.4, 3.2, 1.8, 1.8, { -8, 9.4, 4, 1, .2 }, 6, 6, 7, { color = "f1f1ea", segundo = "3f9a4a" })
coche("toro", "Toro Loco", 30000, 24, 4, "pickup", 16.5, 8.6, 3, 3.4, 3.4, { -3.2, 1.6, 2.7, 1.6, .4 }, 7, 10, 9, { color = "7a1030", x4 = true, cuernos = true })
coche("tanque", "Panzón", 38000, 27, 4, "tanque", 16, 9, 2.8, 1.5, 1.6, { -2, 3.4, 1.9, 1.2, 1.2 }, 5, 9, 10, { color = "5a6242", x4 = true })
coche("hotrod", "Diablito", 45000, 30, 5, "hotrod", 15, 7.4, 2, 1.75, 1.3, { 1.2, 5.6, 2.3, .8, .8 }, 10, 10, 7, { color = "16161a", segundo = "ff6a13" })
coche("luna", "Lunar X", 60000, 34, 5, "buggy", 15, 8.8, 1.8, 2.3, 3, { -1.4, 3.6, 3.2, 1, 1 }, 9, 9, 10, { color = "e8ecf2", segundo = "3ad0ff", x4 = true, metal = true })
coche("dragon", "Dragón", 85000, 38, 5, "super", 16.5, 8.2, 1.9, 1.7, 1.2, { -2.4, 3.2, 1.9, 3.6, 3.4 }, 11, 11, 9, { color = "b01212", segundo = "f59e0b", aleron = true })
coche("jefe", "Jefe de Jefes", -1, 1, 5, "caja", 17, 8.2, 3, 2.1, 2.3, { -2.6, 7.6, 2.8, 1.2, .3 }, 9, 9, 9, { color = "0c0d10", segundo = "d9b13c", x4 = true, barra = true, pase = "vip" })
coche("raptor", "Velocirráptor", -1, 1, 6, "pickup", 18, 8.8, 3, 2.3, 2.9, { -3.6, 2.8, 2.8, 1.8, .5 }, 12, 12, 11, { color = "f2f2ee", segundo = "101216", x4 = true, barra = true, secreto = true })

C.Items = {} :: { [string]: any }
C.Orden = {} :: { string }
local function item(tipo, id, nombre, precio, rar, d)
	local t = d or {}
	t.tipo, t.id, t.nombre, t.precio, t.rareza, t.clave = tipo, id, nombre, precio, rar, tipo .. ":" .. id
	C.Items[t.clave] = t
	table.insert(C.Orden, t.clave)
end
for _, c in C.Coches do
	local t = table.clone(c)
	t.tipo, t.clave = "coche", "coche:" .. c.id
	C.Items[t.clave] = t
	table.insert(C.Orden, t.clave)
end

-- Pinturas lisas
for i, p in {
	{ "rojo", "Rojo cereza", "b3120e" }, { "amarillo", "Amarillo placa", "f2b705" }, { "azul", "Azul rally", "0b3f9e" }, { "hueso", "Blanco hueso", "e9e7e0" },
	{ "verde", "Verde nopal", "1f6a3c" }, { "naranja", "Naranja barro", "d9500f" }, { "negro", "Negro obsidiana", "101216" }, { "turquesa", "Turquesa", "0c8f95" },
	{ "rosa", "Rosa intenso", "d4126e" }, { "plata", "Plata", "9aa1a8" }, { "violeta", "Violeta", "4a2391" }, { "bronce", "Bronce", "7a4b22" },
	{ "menta", "Menta", "8fe3bf" }, { "cielo", "Cielo", "7cc4ff" }, { "durazno", "Durazno", "ffb48a" }, { "lila", "Lila", "c9a7ff" },
	{ "limon", "Limón", "c6e02b" }, { "mole", "Mole", "3b1d12" }, { "jamaica", "Jamaica", "7a0f2e" }, { "horchata", "Horchata", "f3e4c6" },
	{ "chicle", "Chicle", "ff7ac2" }, { "marino", "Azul marino", "0a1a3a" }, { "militar", "Verde militar", "4b5320" }, { "ladrillo", "Ladrillo", "8f3b24" },
	{ "arena", "Arena", "c9ad7a" }, { "grafito", "Grafito", "3a3f46" }, { "coral", "Coral", "ff6f61" }, { "esmeralda", "Esmeralda", "0f9d58" },
	{ "vino", "Vino", "4d0f1f" }, { "mostaza", "Mostaza", "c99a1a" },
} do
	item("pintura", p[1], p[2], i <= 4 and 150 or 200 + i * 25, i > 20 and 2 or 1, { color = rgb(p[3]) })
end
-- Pinturas con material especial
for _, p in {
	{ "cromo", "Cromo", "dfe5ea", "Metal", 4500, 3 }, { "oro", "Oro macizo", "e2ae2b", "Metal", 9000, 4 }, { "oxido", "Oxidado", "8a4a26", "CorrodedMetal", 1800, 2 }, { "madera", "Madera", "8a5a34", "WoodPlanks", 1500, 2 },
	{ "piedra", "Piedra", "7d7f82", "Slate", 1500, 2 }, { "hielo", "Hielo", "bfe9ff", "Ice", 3500, 3 }, { "diamante", "Placa diamantada", "aab2ba", "DiamondPlate", 2600, 3 }, { "pasto", "Pasto", "4c9a3a", "Grass", 2000, 2 },
	{ "lava", "Lava", "ff4a12", "CrackedLava", 7000, 4 }, { "tela", "Tela", "a83e5a", "Fabric", 1700, 2 }, { "marmol", "Mármol", "f0eee9", "Marble", 3200, 3 }, { "papel", "Papel metálico", "c9d3ff", "Foil", 3800, 3 },
	{ "neonverde", "Neón verde", "39ff6a", "Neon", 6000, 4 }, { "neonrosa", "Neón rosa", "ff3fb4", "Neon", 6000, 4 }, { "neonazul", "Neón azul", "2fd8ff", "Neon", 6000, 4 }, { "neonambar", "Neón ámbar", "ffb020", "Neon", 6000, 4 }, { "neonrojo", "Neón rojo", "ff2a2a", "Neon", 6000, 4 }, { "neonblanco", "Neón blanco", "ffffff", "Neon", 6000, 4 },
	{ "arcoiris", "Arcoíris vivo", "ff0000", "SmoothPlastic", 18000, 5 }, { "camaleon", "Camaleón", "1ed0a0", "Metal", 14000, 5 },
} do
	item("pintura", p[1], p[2], p[5], p[6], { color = rgb(p[3]), material = p[4], kit = string.sub(p[1], 1, 4) == "neon" and "neon" or nil, anim = (p[1] == "arcoiris" or p[1] == "camaleon") and p[1] or nil })
end
-- Rines
for i, p in {
	{ "acero", "Acero", "9ea4ab", 5, "Metal" }, { "negros", "Negros", "1a1c20", 5, "SmoothPlastic" }, { "blancos", "Blancos rally", "f2f2ee", 6, "SmoothPlastic" }, { "oro", "Dorados", "d9b13c", 6, "Metal" },
	{ "rojos", "Rojos", "c21f1f", 5, "SmoothPlastic" }, { "azules", "Azules", "1f5fd0", 5, "SmoothPlastic" }, { "verdes", "Verdes", "2fb24a", 5, "SmoothPlastic" }, { "rosas", "Rosas", "ff5fae", 8, "SmoothPlastic" },
	{ "cobre", "Cobre", "b0703a", 8, "Metal" }, { "tres", "Tres rayos", "c8ced5", 3, "Metal" }, { "cuatro", "Cruz", "e8ecf0", 4, "Metal" }, { "araña", "Araña", "24272d", 10, "Metal" },
	{ "madera", "Carreta", "8a5a34", 8, "Wood" }, { "hielo", "Hielo", "bfe9ff", 6, "Ice" }, { "lava", "Lava", "ff5a1a", 6, "CrackedLava" }, { "neonv", "Neón verde", "39ff6a", 5, "Neon" },
	{ "neonr", "Neón rosa", "ff3fb4", 5, "Neon" }, { "neona", "Neón azul", "2fd8ff", 5, "Neon" }, { "sol", "Sol", "ffd21f", 12, "Neon" }, { "sierra", "Sierra", "dfe5ea", 14, "Metal" },
} do
	item("rin", p[1], p[2], 300 + i * 220, i > 17 and 4 or i > 12 and 3 or i > 6 and 2 or 1, { color = rgb(p[3]), rayos = p[4], material = p[5] })
end
-- Para el techo (la forma está en Modelo.luau)
for i, p in {
	{ "parrilla", "Parrilla" }, { "maletas", "Maletas" }, { "taxi", "Letrero de taxi" }, { "sirena", "Sirena" }, { "faros", "Barra de faros" }, { "pato", "Pato de hule" }, { "sombrero", "Sombrero charro" }, { "taco", "Taco gigante" },
	{ "pizza", "Pizza" }, { "helado", "Helado" }, { "dona", "Dona" }, { "piñata", "Piñata" }, { "cono", "Cono de obra" }, { "corona", "Corona" }, { "cuernos", "Cuernos de toro" }, { "gato", "Orejas de gato" },
	{ "aleta", "Aleta de tiburón" }, { "cohete", "Cohetes" }, { "llama", "Cresta de llamas" }, { "nopal", "Nopal" }, { "ajolote", "Ajolote" }, { "calavera", "Calavera" }, { "hongo", "Hongo" }, { "sandia", "Sandía" },
	{ "tele", "Tele vieja" }, { "bocinas", "Bocinas" }, { "canoa", "Canoa" }, { "escalera", "Escalera" }, { "ventilador", "Ventilador" }, { "dado", "Dado gigante" }, { "diamante", "Diamante" }, { "ovni", "Ovni" },
	{ "volcan", "Volcán" }, { "castillo", "Castillo" }, { "ojo", "Ojo que te mira" }, { "planeta", "Planeta con anillos" }, { "dinosaurio", "Dinosaurio" }, { "espada", "Espada en la piedra" }, { "arbol", "Arbolito" }, { "trofeo", "Trofeo" },
} do
	item("techo", p[1], p[2], 250 + i * i * 9, i > 34 and 5 or i > 26 and 4 or i > 17 and 3 or i > 8 and 2 or 1)
end
-- Estelas, luces de abajo y humo
for i, p in {
	{ "fuego", "Fuego", "ff5a1a", "ffd21f" }, { "hielo", "Hielo", "bfe9ff", "2f9bff" }, { "toxico", "Tóxico", "b6ff2f", "1f9a3c" }, { "rosa", "Rosa", "ff7ac2", "a21caf" }, { "mexico", "Tricolor", "0f9d58", "c21f1f" }, { "oro", "Oro", "fff1b0", "d9b13c" },
	{ "sombra", "Sombra", "3a3f46", "000000" }, { "galaxia", "Galaxia", "6d28d9", "22d3ee" }, { "sangre", "Sangre", "7a0f2e", "2a0008" }, { "atardecer", "Atardecer", "ff6f61", "4a2391" }, { "mar", "Mar", "22d3ee", "0a1a3a" }, { "chicle", "Chicle", "ffb3dc", "ff3fb4" },
	{ "neonv", "Neón verde", "39ff6a", "39ff6a" }, { "neonr", "Neón rosa", "ff3fb4", "ff3fb4" }, { "neona", "Neón azul", "2fd8ff", "2fd8ff" }, { "neony", "Neón ámbar", "ffb020", "ffb020" }, { "neonroj", "Neón rojo", "ff2a2a", "ff2a2a" }, { "neonb", "Neón blanco", "ffffff", "ffffff" },
	{ "arcoiris", "Arcoíris", "ff0000", "00a2ff" }, { "fantasma", "Fantasma", "e8ecf2", "8d99a8" },
} do
	item("estela", p[1], p[2], 600 + i * 260, i > 18 and 5 or i > 12 and 4 or i > 6 and 3 or 2, { color = rgb(p[3]), color2 = rgb(p[4]), kit = string.sub(p[1], 1, 4) == "neon" and "neon" or nil })
end
for i, p in { { "azul", "Azul", "2fa8ff" }, { "rojo", "Rojo", "ff2a2a" }, { "verde", "Verde", "39ff6a" }, { "rosa", "Rosa", "ff3fb4" }, { "ambar", "Ámbar", "ffb020" }, { "blanco", "Blanco", "ffffff" }, { "violeta", "Violeta", "8b3dff" }, { "turquesa", "Turquesa", "20e3c2" }, { "naranja", "Naranja", "ff6a13" }, { "limon", "Limón", "d4ff3a" }, { "neonv", "Pulso verde", "39ff6a" }, { "neonr", "Pulso rosa", "ff3fb4" }, { "neona", "Pulso azul", "2fd8ff" }, { "neony", "Pulso ámbar", "ffb020" }, { "neonroj", "Pulso rojo", "ff2a2a" }, { "neonb", "Pulso blanco", "ffffff" } } do
	item("luz", p[1], p[2], 500 + i * 180, i > 10 and 4 or i > 5 and 3 or 2, { color = rgb(p[3]), pulso = i > 10, kit = i > 10 and "neon" or nil })
end
for i, p in { { "polvo", "Polvo", "c9ad7a" }, { "blanco", "Blanco", "ffffff" }, { "negro", "Negro", "1a1c20" }, { "rojo", "Rojo", "e03131" }, { "azul", "Azul", "339af0" }, { "verde", "Verde", "40c057" }, { "rosa", "Rosa", "f783ac" }, { "morado", "Morado", "9775fa" }, { "naranja", "Naranja", "ff922b" }, { "turquesa", "Turquesa", "22d3ee" }, { "oro", "Oro", "ffd43b" }, { "magico", "Mágico", "ff00ff" } } do
	item("humo", p[1], p[2], 200 + i * 170, i > 9 and 3 or i > 4 and 2 or 1, { color = rgb(p[3]) })
end
for i, p in { { "clasico", "Clásico", 1.6 }, { "camion", "Camión", .7 }, { "bebe", "Bebé", 2.6 }, { "barco", "Barco", .45 }, { "raton", "Ratón", 3.4 }, { "robot", "Robot", 1.2 }, { "ganso", "Ganso", 2 }, { "trueno", "Trueno", .3 }, { "ovni", "Ovni", 4.2 }, { "monstruo", "Monstruo", .22 } } do
	item("claxon", p[1], p[2], 150 + i * 160, i > 7 and 3 or i > 3 and 2 or 1, { tono = p[3] })
end
for i, p in { "Novato", "Rey del Lodo", "Lomo de Burro", "Terror del Barrio", "Come Polvo", "Mil Baches", "Domador", "Chafirete", "Rompellantas", "Sin Frenos", "Fiera", "Cazamonstruos", "Pata de Plomo", "Cafre", "Alma Negra", "Leyenda 4x4", "Volador", "Intocable", "Dueño del Valle", "Rey de Fieras" } do
	item("titulo", "t" .. i, p, 100 + i * i * 45, math.clamp(math.ceil(i / 4), 1, 5))
end
item("titulo", "vip", "VIP", -1, 5, { pase = "vip" })
for i, p in { { "confeti", "Confeti" }, { "monedas", "Lluvia de oro", "ffd43b" }, { "fuego", "Llamarada", "ff5a1a" }, { "hielo", "Nevada", "bfe9ff" }, { "humo", "Humo negro", "1a1c20" }, { "corazones", "Rosas", "ff5fae" }, { "tocsico", "Tóxico", "b6ff2f" }, { "galaxia", "Galaxia", "8b3dff" }, { "rayo", "Relámpago", "7cc4ff" }, { "fantasma", "Fantasma", "ffffff" } } do
	item("festejo", p[1], p[2], 400 + i * 420, i > 7 and 4 or i > 4 and 3 or 2, { color = p[3] and rgb(p[3]) or nil })
end

C.Tipos = { { "coche", "Coches" }, { "pintura", "Pinturas" }, { "rin", "Rines" }, { "techo", "Techo" }, { "estela", "Estelas" }, { "luz", "Luces" }, { "humo", "Humo" }, { "claxon", "Claxon" }, { "festejo", "Festejos" }, { "titulo", "Títulos" } }
C.Mejoras = {
	{ "motor", "Motor", "Más velocidad máxima", "🏎️" }, { "turbo", "Turbo", "Acelera más fuerte", "🌀" }, { "nitro", "Nitro", "Empujón de fuego con el botón", "🔥" }, { "tanque", "Tanque de nitro", "El nitro dura más y se llena antes", "🛢️" },
	{ "llantas", "Llantas", "Más agarre", "🛞" }, { "susp", "Suspensión", "Más alta y aguanta saltos", "🔩" }, { "frenos", "Frenos", "Frena en menos espacio", "🛑" }, { "aire", "Control en el aire", "Gira mejor en los saltos", "🪂" }, { "blindaje", "Blindaje", "Te empujan menos", "🛡️" },
}
-- Clase A: 5 niveles con monedas para cada coche. Clase B: con Robux, suma 3 niveles a TODOS tus coches.
C.CLASE_B = 3
function C.efectivo(mej: any, tieneB: (string) -> boolean): any
	local r = {}
	for _, u in C.Mejoras do r[u[1]] = ((mej or {})[u[1]] or 0) + (tieneB(u[1]) and C.CLASE_B or 0) end
	return r
end
C.MejoraPrecio = { 400, 900, 1800, 3500, 7000 }
-- Premios de los 30 niveles del pase: {gratis, premium}. Número = monedas
C.Pase = {}
do
	local prem = { "techo:hongo", 600, "humo:magico", "pintura:lila", 800, "rin:hielo", "estela:mar", 1000, "techo:tele", "pintura:lava", 1200, "claxon:ovni", "luz:violeta", 1400, "techo:planeta", "pintura:papel", 1600, "estela:galaxia", "festejo:rayo", 1800, "rin:sol", "techo:castillo", 2200, "pintura:oro", "titulo:t17", 2600, "estela:arcoiris", "techo:dinosaurio", "pintura:arcoiris", "coche:luna" }
	for i = 1, 30 do
		C.Pase[i] = { gratis = i % 5 == 0 and 500 + i * 40 or 60 + i * 10, premium = prem[i] }
	end
end
function C.nivel(xp: number): (number, number, number)
	local n, falta = 1, 100
	while xp >= falta do
		xp -= falta
		n += 1
		falta = 100 + (n - 1) * 45
	end
	return n, xp, falta
end
return C
