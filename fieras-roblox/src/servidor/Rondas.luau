--!strict
-- Votación, cuenta atrás, juego y premios
local Players = game:GetService("Players")
local Modos: any = require(script.Parent.Modos)
local Autos = require(script.Parent.Autos)
local Mundo = require(script.Parent.Mundo)
local D = require(script.Parent.Datos)
local X = { estado = { fase = "libre", t = 0 } :: any, red = nil :: any, mision = nil :: any, votos = {} :: { [any]: number }, r = nil :: any }
local PREMIO = { 300, 220, 170, 130, 105, 90 }

local function manda() X.estado.sello = (X.estado.sello or 0) + 1 X.red.ronda(X.estado) end
local function aptos(): { any }
	local l = {}
	for _, j in Players:GetPlayers() do if Autos.de[j] and D.de(j) and not j:GetAttribute("SinRondas") then table.insert(l, j) end end
	return l
end
local function espera(s: number, cada: ((number) -> ())?)
	for i = s, 1, -1 do
		X.estado.t = i
		if cada then cada(i) end
		manda()
		task.wait(1)
	end
end
function X.vota(j: any, n: any)
	if X.estado.fase == "voto" and type(n) == "number" and X.estado.ops[n] then X.votos[j] = n end
end
function X.sale(j: any)
	X.votos[j] = nil
	local r = X.r
	if r then
		r.vivos[j] = nil
		r.puntos[j] = nil
		local i = table.find(r.jug, j)
		if i then table.remove(r.jug, i) end
	end
end
function X.juega(id: string, jug: { any }, dura: number?)
	local m = Modos[id]
	local c: any = Instance.new("Folder")
	c.Name = "Ronda"
	c.Parent = workspace
	local r: any = { id = id, jug = jug, vivos = {}, puntos = {}, llego = {}, carpeta = c, t = 0, rng = Random.new(), texto = nil }
	X.r = r
	for _, j in jug do r.vivos[j], r.puntos[j] = true, 0 end
	function r.todos(t, col) for _, j in jug do X.red.aviso(j, t, col) end end
	function r.efecto(n, p) X.red.efecto(n, p) end
	function r.sonido(j, n) X.red.sonido(j, n) end
	function r.susto(j) X.red.susto(j) end
	function r.llega(j) r.llego[j] = true j:SetAttribute("Meta", nil) X.red.aviso(j, "¡Llegaste!", "oro") X.red.efecto("festejo", Autos.pos(j), j) end
	function r.fuera(j, t)
		if not r.vivos[j] then return end
		r.vivos[j] = nil
		j:SetAttribute("Meta", nil)
		r.todos("❌ " .. t, "rojo")
		Autos.mueve(j, Mundo.lugar(j.UserId % 12))
	end
	m.crea(r)
	X.estado = { fase = "cuenta", modo = id, nombre = m.nombre, icono = m.icono, desc = m.desc, t = 4 }
	espera(4)
	for _, j in jug do if r.vivos[j] then Autos.suelta(j) end end
	local dur = dura or m.dur
	local ult, avisado = os.clock(), -1
	while true do
		task.wait(.1)
		local dt = math.min(os.clock() - ult, .5)
		ult = os.clock()
		r.t += dt
		local ok, fin = pcall(m.paso, r, dt)
		if not ok then warn("Fieras ronda", id, fin) fin = true end
		local s = math.max(0, math.ceil(dur - r.t))
		if s ~= avisado then
			avisado = s
			X.estado = { fase = "juego", modo = id, nombre = m.nombre, icono = m.icono, t = s, texto = r.texto, vivos = (function() local n = 0 for _ in r.vivos do n += 1 end return n end)() }
			manda()
		end
		if fin or r.t >= dur or #jug == 0 then break end
	end
	-- lugares y premios
	local orden = table.clone(jug)
	table.sort(orden, function(a, b) return (r.puntos[a] or 0) > (r.puntos[b] or 0) end)
	local tabla = {}
	for i, j in orden do
		local pts = r.puntos[j] or 0
		local lugar = i
		if i > 1 and (r.puntos[orden[i - 1]] or 0) == pts then lugar = tabla[i - 1].lugar end
		local gano = m.equipo and r.llego[j] or not m.equipo and lugar == 1 and pts > 0 and #orden > 1 or #orden == 1 and r.llego[j]
		local n = pts <= 0 and 25 or m.equipo and (r.llego[j] and 280 or 40 + math.min(pts, 6) * 25) or #orden == 1 and (r.llego[j] and 170 or 90) or PREMIO[math.min(lugar, #PREMIO)]
		local xp = pts <= 0 and 5 or gano and 60 or 30
		local da = D.gana(j, n, xp)
		local d = D.de(j)
		if d and pts > 0 then
			d.est.jugadas += 1
			X.mision(j, "jugar", 1)
			X.mision(j, "modo_" .. id, 1)
			if gano then d.est.ganadas += 1 X.mision(j, "ganar", 1) X.red.efecto("festejo", Autos.pos(j), j) end
		end
		table.insert(tabla, { nombre = j.DisplayName, id = j.UserId, lugar = lugar, gana = da, gano = gano or false })
	end
	X.estado = { fase = "fin", modo = id, nombre = m.nombre, icono = m.icono, tabla = tabla, t = 7 }
	espera(7)
	if m.fin then m.fin(r) end
	X.r = nil
	c:Destroy()
	for i, j in jug do
		for _, a in { "Meta", "Avance", "Equipo" } do j:SetAttribute(a, nil) end
		if Autos.de[j] then Autos.de[j]:SetAttribute("Bomba", nil) end
		if id ~= "monedas" then Autos.mueve(j, Mundo.lugar(i)) end
	end
end
function X.ciclo()
	local ultimos = {}
	while true do
		X.estado = { fase = "libre", t = 20 }
		espera(20)
		local jug = aptos()
		if #jug == 0 then continue end
		local pos = {}
		for _, k in Modos.Orden do if (Modos[k].min or 1) <= #jug and not table.find(ultimos, k) then table.insert(pos, k) end end
		Random.new():Shuffle(pos)
		local ops = {}
		for i = 1, math.min(3, #pos) do local m = Modos[pos[i]] ops[i] = { id = pos[i], nombre = m.nombre, icono = m.icono, desc = m.desc, votos = 0 } end
		X.votos = {}
		X.estado = { fase = "voto", ops = ops, t = 12 }
		espera(12, function()
			for _, o in ops do o.votos = 0 end
			for _, n in X.votos do ops[n].votos += 1 end
		end)
		for _, o in ops do o.votos = 0 end
		for _, n in X.votos do ops[n].votos += 1 end
		table.sort(ops, function(a, b) return a.votos > b.votos end)
		local id = ops[1].id
		table.insert(ultimos, 1, id)
		ultimos[3] = nil
		jug = aptos()
		if #jug >= (Modos[id].min or 1) then
			local ok, e = pcall(X.juega, id, jug)
			if not ok then
				warn("Fieras ronda", id, e)
				workspace:SetAttribute("Noche", nil)
				local c = workspace:FindFirstChild("Ronda")
				if c then c:Destroy() end
				for i, j in jug do if Autos.de[j] then Autos.mueve(j, Mundo.lugar(i)) end end
				X.r = nil
			end
		end
	end
end
return X
