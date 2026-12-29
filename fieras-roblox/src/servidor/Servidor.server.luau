--!strict
-- Arranque del servidor y lo que cada jugador puede pedir
local Players = game:GetService("Players")
local rep = game:GetService("ReplicatedStorage")
Players.CharacterAutoLoads = false
local red: any = Instance.new("Folder")
red.Name = "Red"
local function ev(n: string, cl: string?): any local e: any = Instance.new(cl or "RemoteEvent") e.Name, e.Parent = n, red return e end
local eDatos, eRonda, eAviso, eEfecto, eSusto, eSonido, eClaxon, fAccion = ev("Datos"), ev("Ronda"), ev("Aviso"), ev("Efecto"), ev("Susto"), ev("Sonido"), ev("Claxon"), ev("Accion", "RemoteFunction")
red.Parent = rep

local C = require(rep.Fieras.Catalogo)
local E = require(rep.Fieras.Economia)
local D = require(script.Parent.Datos)
local Compras = require(script.Parent.Compras)
local Mundo = require(script.Parent.Mundo)
local Autos = require(script.Parent.Autos)
local Rondas = require(script.Parent.Rondas)
local codigoOk = require(script.Parent.Codigo)

workspace.Gravity = 130
workspace.FallenPartsDestroyHeight = -400
Mundo.luz()
Autos.inicia()
Mundo.prepara()
local function aviso(j: any, t: string, col: string?) eAviso:FireClient(j, t, col) end
Compras.aviso = aviso
Compras.alPoner = function(j: any) -- mejora Clase B recién comprada: rehace el coche si no está compitiendo
	local r = Rondas.r
	if Autos.de[j] and not (r and r.vivos[j]) then Autos.crea(j) end
end
local eNitro = ev("Nitro")

-- misiones del día
local TIPOS = { { "jugar", 3, "Juega 3 rondas", 250 }, { "jugar", 6, "Juega 6 rondas", 500 }, { "ganar", 1, "Gana 1 ronda", 300 }, { "ganar", 3, "Gana 3 rondas", 800 }, { "moneda", 40, "Junta 40 monedas del valle", 200 }, { "moneda", 120, "Junta 120 monedas del valle", 500 }, { "modo_carrera", 1, "Termina una Carrera", 250 }, { "modo_terror", 1, "Juega Noche de terror", 300 }, { "modo_trepada", 1, "Juega Trepada 4x4", 250 }, { "modo_monedas", 1, "Juega Lluvia de monedas", 200 }, { "minutos", 15, "Juega 15 minutos", 300 }, { "minutos", 30, "Juega 30 minutos", 550 } }
local function hoy(d: any)
	local dia = D.dia()
	if d.misiones.dia ~= dia then
		local l, usados = {}, {}
		local rng = Random.new()
		while #l < 3 do
			local t = TIPOS[rng:NextInteger(1, #TIPOS)]
			if not usados[t[1]] then usados[t[1]] = true table.insert(l, { tipo = t[1], n = 0, meta = t[2], txt = t[3], premio = t[4] }) end
		end
		d.misiones = { dia = dia, lista = l }
	end
	if d.regalos.dia ~= dia then d.regalos = { dia = dia, n = 0, seg = 0 } end
	if d.pase.temp ~= E.TEMPORADA then d.pase = { temp = E.TEMPORADA, xp = 0, premium = false, g = {}, p = {} } end
end
Rondas.mision = function(j: any, tipo: string, n: number)
	local d = D.de(j)
	if not d then return end
	for _, m in d.misiones.lista do if m.tipo == tipo then m.n = math.min(m.meta, m.n + n) end end
end
local pendientes = {}
D.alCambiar = function(j: any) pendientes[j] = true end
local function publica(j: any)
	local d = D.de(j)
	if not d then return end
	hoy(d)
	local n, xp, falta = C.nivel(d.xp)
	eDatos:FireClient(j, { monedas = d.monedas, nivel = n, xp = xp, falta = falta, tiene = d.tiene, coche = d.coche, equipo = d.equipo, mejoras = d.mejoras, misiones = d.misiones.lista, pase = { xp = d.pase.xp, premium = d.pase.premium, g = d.pase.g, p = d.pase.p }, diario = { puede = d.diario.dia ~= D.dia(), racha = d.diario.dia >= D.dia() - 1 and d.diario.racha or 0 }, regalos = d.regalos, doble = d.doble, est = d.est, unicas = d.unicas, ajustes = d.ajustes, ahora = os.time() })
	local ls = j:FindFirstChild("leaderstats")
	if ls then ls.Nivel.Value, ls.Monedas.Value, ls.Ganadas.Value = n, d.monedas, d.est.ganadas end
end
Rondas.red = {
	ronda = function(e) eRonda:FireAllClients(e) end, aviso = aviso, efecto = function(n, p, j)
		local d = j and D.de(j)
		if p then eEfecto:FireAllClients(n, p, d and d.equipo.festejo) end
	end,
	sonido = function(j, n) eSonido:FireClient(j, n) end, susto = function(j) eSusto:FireClient(j) end,
}

local acc: { [string]: (any, any, any, any) -> any } = {}
function acc.comprar(j, d, k)
	local it = type(k) == "string" and C.Items[k] :: any
	if not it then return false, "Eso no existe" end
	if d.tiene[k] then return false, "Ya lo tienes" end
	if it.precio < 0 or it.secreto then return false, it.secreto and "Solo con el código secreto" or "Viene con el pase " .. string.upper(it.pase or "") end
	if it.nivel and C.nivel(d.xp) < it.nivel then return false, "Necesitas nivel " .. it.nivel end
	if d.monedas < it.precio then return false, "Te faltan " .. (it.precio - d.monedas) .. " monedas", "faltan" end
	d.monedas -= it.precio
	d.tiene[k] = true
	acc.equipar(j, d, k)
	return true, "¡" .. it.nombre .. " es tuyo!"
end
function acc.equipar(j, d, k)
	local it = type(k) == "string" and C.Items[k] :: any
	if not it or not d.tiene[k] then return false, "No lo tienes" end
	if it.tipo == "coche" then d.coche = it.id elseif d.equipo[it.tipo] == it.id then d.equipo[it.tipo] = nil else d.equipo[it.tipo] = it.id end
	D.avisa(j)
	local r = Rondas.r
	if r and table.find(r.jug, j) and r.vivos[j] then return true, "Se pone al terminar la ronda" end
	Autos.crea(j)
	return true
end
function acc.mejorar(j, d, id)
	local ok = false
	for _, m in C.Mejoras do if m[1] == id then ok = true end end
	if not ok then return false, "Eso no existe" end
	local m = d.mejoras[d.coche] or {}
	local n = (m[id] or 0) + 1
	local p = C.MejoraPrecio[n]
	if not p then return false, "Ya está al máximo" end
	if d.monedas < p then return false, "Te faltan " .. (p - d.monedas) .. " monedas", "faltan" end
	d.monedas -= p
	m[id] = n
	d.mejoras[d.coche] = m
	D.avisa(j)
	local r = Rondas.r
	if not (r and r.vivos[j]) then Autos.crea(j) end
	return true, "Mejora lista"
end
local intentos = {}
function acc.codigo(j, d, t)
	if type(t) ~= "string" or #t > 40 then return false, "Código no válido" end
	intentos[j] = (intentos[j] or 0) + 1
	if intentos[j] > 25 then return false, "Demasiados intentos. Vuelve más tarde." end
	local k = string.upper(string.gsub(t, "%s", ""))
	local c = (E.Codigos :: any)[k]
	if c then
		if d.codigos[k] then return false, "Ya usaste ese código" end
		d.codigos[k] = true
		if c.item then D.da(j, c.item) end
		D.gana(j, c.monedas or 0, 0, true)
		return true, "¡Código aceptado! +" .. (c.monedas or 0) .. " monedas"
	end
	if codigoOk(t) then
		if d.tiene["coche:raptor"] then return false, "Ya la tienes" end
		D.da(j, "coche:raptor")
		return true, "🦖 ¡Desbloqueaste la Velocirráptor!"
	end
	return false, "Ese código no existe"
end
function acc.diario(j, d)
	local dia = D.dia()
	if d.diario.dia == dia then return false, "Vuelve mañana" end
	local racha = d.diario.dia == dia - 1 and d.diario.racha % 7 + 1 or 1
	d.diario = { dia = dia, racha = racha }
	return true, "+" .. D.gana(j, E.Diario[racha], 0, true) .. " monedas"
end
function acc.regalo(j, d)
	local g = E.Regalos[d.regalos.n + 1]
	if not g then return false, "Mañana hay más" end
	if d.regalos.seg < g.min * 60 then return false, "Todavía no" end
	d.regalos.n += 1
	return true, "+" .. D.gana(j, g.monedas, 0, true) .. " monedas"
end
function acc.mision(j, d, i)
	local m = type(i) == "number" and d.misiones.lista[i]
	if not m or m.cobrada or m.n < m.meta then return false, "Todavía no" end
	m.cobrada = true
	return true, "+" .. D.gana(j, m.premio, 40, true) .. " monedas"
end
function acc.pase(j, d, i, col)
	local p = type(i) == "number" and C.Pase[i]
	if not p or i * 100 > d.pase.xp then return false, "Todavía no llegas" end
	local prem = col == "p"
	if prem and not d.pase.premium then return false, "Necesitas el Pase de temporada", "pase" end
	local t, k = prem and d.pase.p or d.pase.g, tostring(i)
	if t[k] then return false, "Ya lo tomaste" end
	t[k] = true
	local v: any = prem and p.premium or p.gratis
	if type(v) == "number" then D.gana(j, v, 0, true) return true, "+" .. v .. " monedas" end
	D.da(j, v)
	return true, "¡" .. C.Items[v].nombre .. "!"
end
function acc.robux(j, _, k)
	if type(k) ~= "string" then return false, "Eso no existe" end
	local t = Compras.pide(j, k)
	return t == nil, t
end
function acc.votar(j, _, n) Rondas.vota(j, n) return true end
function acc.rondas(j, d, si) j:SetAttribute("SinRondas", si == false or nil) return true end
function acc.ajustes(j, d, a)
	if type(a) ~= "table" then return false end
	local l = {}
	for _, k in { "musica", "efectos", "giro" } do local v = a[k] if type(v) == "number" and v == v then l[k] = math.clamp(v, 0, 2) end end
	d.ajustes = l
	return true
end
function acc.casa(j)
	local r = Rondas.r
	if r and r.vivos[j] then return false, "Estás en una ronda" end
	Autos.mueve(j, Mundo.lugar(j.UserId % 12))
	return true
end
local tablaCache, tablaT = nil :: any, 0
function acc.tabla()
	if os.clock() - tablaT > 90 or not tablaCache then
		tablaT = os.clock()
		local l = {}
		for i, q in D.tabla() or {} do
			local ok, n = pcall(function() return Players:GetNameFromUserIdAsync(tonumber(q.key) :: number) end)
			l[i] = { ok and n or "Jugador", q.value }
		end
		tablaCache = l
	end
	return true, tablaCache
end
local cubeta = {}
fAccion.OnServerInvoke = function(j: any, n: any, a: any, b: any)
	local t = os.clock()
	local q = cubeta[j] or { t, 10 }
	q[2] = math.min(10, q[2] + (t - q[1]) * 5)
	q[1] = t
	cubeta[j] = q
	if q[2] < 1 then return false, "Más despacio" end
	q[2] -= 1
	local d = D.de(j)
	local f = type(n) == "string" and acc[n]
	if not f or not d then return false, "Espera un momento" end
	hoy(d)
	local ok, r1, r2, r3 = pcall(f, j, d, a, b)
	if not ok then warn("Fieras acción", n, r1) return false, "Algo falló" end
	return r1, r2, r3
end
local ultClaxon = {}
eClaxon.OnServerEvent:Connect(function(j: any)
	local m = Autos.de[j]
	if m and os.clock() - (ultClaxon[j] or 0) > .5 then ultClaxon[j] = os.clock() local s = m.PrimaryPart:FindFirstChild("Claxon") if s then s:Play() end end
end)

local ultNitro = {}
eNitro.OnServerEvent:Connect(function(j: any, si: any)
	local m = Autos.de[j]
	if not m or os.clock() - (ultNitro[j] or 0) < .08 and si == true then return end
	ultNitro[j] = os.clock()
	m:SetAttribute("Nitro", si == true and (m:GetAttribute("M_nitro") or 0) > 0 or nil)
end)

local mundoListo = false
local function entra(j: any)
	local d = D.carga(j)
	if not d then return end
	hoy(d)
	local ls: any = Instance.new("Folder")
	ls.Name = "leaderstats"
	for _, n in { "Nivel", "Monedas", "Ganadas" } do local v: any = Instance.new("IntValue") v.Name, v.Parent = n, ls end
	ls.Parent = j
	Compras.revisa(j)
	while not mundoListo do task.wait(.3) end
	j.CharacterAdded:Connect(function(per: any)
		local h = per:WaitForChild("Humanoid")
		per:WaitForChild("HumanoidRootPart")
		task.wait(.2)
		Autos.crea(j, Mundo.lugar(j.UserId % 12))
		h.Died:Connect(function()
			local r = Rondas.r
			if r and r.vivos[j] then r.fuera(j, j.DisplayName .. " abandonó") end
			Autos.quita(j)
			task.wait(2)
			if j.Parent then j:LoadCharacter() end
		end)
	end)
	if j.Parent then j:LoadCharacter() end
	publica(j)
	if d.est.jugadas == 0 then aviso(j, "¡Bienvenido! Maneja por el valle y vota cuando empiece la ronda.", "oro") end
end
Players.PlayerAdded:Connect(entra)
for _, j in Players:GetPlayers() do task.spawn(entra, j) end
Players.PlayerRemoving:Connect(function(j: any)
	Rondas.sale(j)
	Autos.quita(j)
	D.anotaTabla(j)
	D.suelta(j)
	pendientes[j], cubeta[j], intentos[j], ultClaxon[j], ultNitro[j] = nil, nil, nil, nil, nil
end)
game:BindToClose(function()
	local n = 0
	for j in D.perfiles do n += 1 task.spawn(function() D.suelta(j) n -= 1 end) end
	local t = os.clock()
	while n > 0 and os.clock() - t < 25 do task.wait(.1) end
end)
Compras.inicia()

local valle: any = Instance.new("Folder")
valle.Name, valle.Parent = "Valle", workspace
local cuenta = 0
local function pausa() cuenta += 1 if cuenta % 2 == 0 then task.wait() end end
Mundo.terreno(pausa)
Mundo.plaza(valle)
Mundo.adornos(valle, Random.new(7), pausa)
mundoListo = true
workspace:SetAttribute("Listo", true)

-- monedas sueltas por el valle
local rng = Random.new()
local sueltas: any = Instance.new("Folder")
sueltas.Name, sueltas.Parent = "Monedas", workspace
local R = require(rep.Fieras.Relieve)
local lista = {}
local function suelta()
	local p: Vector3
	if rng:NextNumber() < .55 then
		p = R.marco(rng:NextInteger(0, R.N - 1), rng:NextNumber(-12, 12), 4).Position
	else
		local a, d = rng:NextNumber(0, 6.28), rng:NextNumber(40, 420)
		local x, z = math.cos(a) * d, math.sin(a) * d
		p = Vector3.new(x, Mundo.altura(x, z) + 4, z)
	end
	local m = Mundo.parte(sueltas, Vector3.new(.7, 4, 4), CFrame.new(p), "ffcf2a", "Neon", "cil")
	m.CanCollide, m.CanQuery, m.CastShadow = false, false, false
	m:SetAttribute("Gira", true)
	table.insert(lista, m)
end
for _ = 1, 90 do suelta() end
task.spawn(function()
	while true do
		task.wait(.12)
		local libre = not (Rondas.r and Rondas.r.id == "terror")
		for j, m in Autos.de do
			local ch = m.PrimaryPart
			if ch and libre then
				local p = ch.Position
				if p.Y < 400 then
					for i = #lista, 1, -1 do
						if (lista[i].Position - p).Magnitude < 11 then
							lista[i]:Destroy()
							table.remove(lista, i)
							D.gana(j, 6, 1)
							Rondas.mision(j, "moneda", 1)
							eSonido:FireClient(j, "moneda")
							task.delay(8, suelta)
						end
					end
				end
				if p.Y < -30 or p.Y ~= p.Y then Autos.mueve(j, Mundo.lugar(j.UserId % 12)) end
			end
		end
		for j in pendientes do pendientes[j] = nil publica(j) end
	end
end)
task.spawn(function() -- cada minuto: tiempo de juego, regalos y guardado
	local n = 0
	while true do
		task.wait(10)
		n += 1
		for _, j in Players:GetPlayers() do
			local d = D.de(j)
			if d then
				hoy(d)
				d.regalos.seg += 10
				if n % 6 == 0 then Rondas.mision(j, "minutos", 1) end
				D.avisa(j)
				if n % 12 == j.UserId % 12 then task.spawn(D.guarda, j) end
			end
		end
	end
end)
Rondas.ciclo()
