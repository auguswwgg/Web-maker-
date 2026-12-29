--!strict
-- AQUÍ SE PEGAN LOS NÚMEROS DE TUS PRODUCTOS DE ROBLOX (Creator Hub → Monetización).
-- Mientras un número sea 0, ese producto sale como "Próximamente" y no se puede cobrar.
local E = {}

-- Productos: se pueden comprar muchas veces
E.Productos = {
	{ clave = "monedas1", id = 0, nombre = "Puñado de monedas", monedas = 1000, robux = 49, icono = "🪙" },
	{ clave = "monedas2", id = 0, nombre = "Bolsa de monedas", monedas = 2800, robux = 119, icono = "💰" },
	{ clave = "monedas3", id = 0, nombre = "Cofre de monedas", monedas = 7500, robux = 299, icono = "🧰" },
	{ clave = "monedas4", id = 0, nombre = "Cajuela llena", monedas = 17000, robux = 599, icono = "🚙" },
	{ clave = "monedas5", id = 0, nombre = "Camión de monedas", monedas = 40000, robux = 1299, icono = "🚚" },
	{ clave = "monedas6", id = 0, nombre = "Mina de monedas", monedas = 90000, robux = 2499, icono = "⛰️" },
	{ clave = "doble30", id = 0, nombre = "Monedas x2 por 30 min", doble = 1800, robux = 59, icono = "⏱️" },
	{ clave = "inicio", id = 0, nombre = "Paquete de inicio", monedas = 5000, items = { "techo:llama", "pintura:neonverde", "estela:fuego" }, robux = 149, icono = "🎁", unica = true },
	{ clave = "pase", id = 0, nombre = "Pase de temporada", pase = true, robux = 399, icono = "🎟️" },
}
-- Pases del juego: se compran una vez y son para siempre
E.Pases = {
	{ clave = "vip", id = 0, nombre = "VIP", desc = "+25% de monedas, título VIP y el coche Jefe de Jefes", robux = 299, icono = "👑" },
	{ clave = "doble", id = 0, nombre = "Monedas x2 para siempre", desc = "Todas las monedas que ganes jugando valen doble", robux = 499, icono = "💎" },
	{ clave = "neon", id = 0, nombre = "Kit Neón", desc = "6 luces, 6 pinturas y 6 estelas de neón", robux = 249, icono = "🌈" },
	{ clave = "B_todo", id = 0, nombre = "Todo Clase B", desc = "Las 9 mejoras Clase B juntas, para todos tus coches", robux = 599, icono = "🅱️" },
	{ clave = "B_motor", id = 0, nombre = "Motor Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 129, icono = "🏎️", mejora = "motor" },
	{ clave = "B_turbo", id = 0, nombre = "Turbo Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 129, icono = "🌀", mejora = "turbo" },
	{ clave = "B_nitro", id = 0, nombre = "Nitro Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 149, icono = "🔥", mejora = "nitro" },
	{ clave = "B_tanque", id = 0, nombre = "Tanque de nitro Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 99, icono = "🛢️", mejora = "tanque" },
	{ clave = "B_llantas", id = 0, nombre = "Llantas Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 99, icono = "🛞", mejora = "llantas" },
	{ clave = "B_susp", id = 0, nombre = "Suspensión Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 129, icono = "🔩", mejora = "susp" },
	{ clave = "B_frenos", id = 0, nombre = "Frenos Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 79, icono = "🛑", mejora = "frenos" },
	{ clave = "B_aire", id = 0, nombre = "Control en el aire Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 79, icono = "🪂", mejora = "aire" },
	{ clave = "B_blindaje", id = 0, nombre = "Blindaje Clase B", desc = "+3 niveles en todos tus coches, para siempre", robux = 99, icono = "🛡️", mejora = "blindaje" },
}
-- Códigos que puedes regalar en tus redes. Cámbialos cuando quieras
E.Codigos = {
	FIERAS = { monedas = 1000 },
	LODO = { monedas = 500, item = "techo:pato" },
	RUGIDO = { monedas = 750 },
}
E.TEMPORADA = 1 -- súbelo en 1 para empezar otra temporada del pase
E.Regalos = { { min = 3, monedas = 100 }, { min = 8, monedas = 250 }, { min = 15, monedas = 450 }, { min = 30, monedas = 900 }, { min = 60, monedas = 2000 } }
E.Diario = { 150, 250, 400, 600, 850, 1200, 2500 }
-- Sonidos: pega aquí "rbxassetid://NÚMERO" de audios que tengas permiso de usar
E.Sonidos = {
	motor = "rbxasset://sounds/action_falling.ogg",
	moneda = "rbxasset://sounds/electronicpingshort.wav",
	clic = "rbxasset://sounds/clickfast.wav",
	golpe = "rbxasset://sounds/collide.wav",
	explosion = "rbxasset://sounds/impact_explosion_03.mp3",
	claxon = "rbxasset://sounds/bass.wav",
	musica = "",
}
return E
