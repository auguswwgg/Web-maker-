--!strict
-- Los modos de juego. Cada uno: crea(r) arma el lugar; paso(r, dt) decide; regresa true cuando termina.
local rep = game:GetService("ReplicatedStorage")
local R = require(rep.Fieras.Relieve)
local Mundo = require(script.Parent.Mundo)
local Autos = require(script.Parent.Autos)
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local pi, cos, sin = math.pi, math.cos, math.sin
local M = {}
local CIELO = V(0, 620, 0) -- las arenas flotan sobre el valle
local function parte(r: any, tam, cf, color, material: string?, clase: string?) return Mundo.parte(r.carpeta, tam, cf, color, material, clase) end
local function hex(h: string) return Color3.fromHex(h) end
local function anillo(n: number, i: number, rad: number, alto: number): CFrame
	local a = i / n * 2 * pi
	return CF(CIELO + V(cos(a) * rad, alto, sin(a) * rad)) * A(0, -a + pi / 2, 0) -- mirando al centro
end
local function vivos(r: any): number local n = 0 for _ in r.vivos do n += 1 end return n end
local function meta(j: any, p: Vector3?) if j:GetAttribute("Meta") ~= p then j:SetAttribute("Meta", p) end end
local function moneda(r: any, p: Vector3, color: string?): any
	local m = parte(r, V(.8, 5, 5), CF(p), color or "ffcf2a", "Neon", "cil")
	m.CanCollide, m.CanQuery, m.CastShadow = false, false, false
	m:SetAttribute("Gira", true)
	return m
end

M.carrera = { nombre = "Carrera", icono = "🏁", desc = "Dos vueltas al valle. Gana el primero en llegar.", dur = 240,
	crea = function(r)
		r.va, r.ult, r.vueltas = {}, {}, 2
		for i, j in r.jug do
			Autos.mueve(j, R.marco(-2 - (i - 1) // 2 * 4, i % 2 == 0 and 6 or -6, 5), true)
			r.va[j], r.ult[j] = 0, (-2 - (i - 1) // 2 * 4) % R.N
		end
		for _, s in { -1, 1 } do parte(r, V(2.5, 24, 2.5), R.marco(0, s * 21, 10), "14161a", "Metal") end
		local cf = R.marco(0, 0, 21)
		for i = 0, 11 do for k = 0, 1 do parte(r, V(3.5, 3.5, 1), cf * CF(-19.25 + i * 3.5, k * 3.5, 0), (i + k) % 2 == 0 and "ffffff" or "101216") end end
	end,
	paso = function(r, dt)
		local fin = true
		for j in r.vivos do
			local p = Autos.pos(j)
			if p and not r.llego[j] then
				local i, d = R.cerca(p)
				local a = (i - r.ult[j] + R.N / 2) % R.N - R.N / 2
				if d < 75 and math.abs(a) <= 9 then r.va[j] += a r.ult[j] = i elseif d < 75 and math.abs(a) < 40 then r.ult[j] = i end
				r.puntos[j] = math.max(r.va[j], 0)
				j:SetAttribute("Avance", ("Vuelta %d de %d"):format(math.clamp(r.va[j] // R.N + 1, 1, r.vueltas), r.vueltas))
				meta(j, R.punto(i + 14))
				if r.va[j] >= R.N * r.vueltas then
					r.puntos[j] = 1e6 - r.t * 100
					r.llega(j)
					r.cierra = r.cierra or r.t + 35
				else fin = false end
			end
		end
		return fin or r.cierra and r.t > r.cierra
	end }

M.trepada = { nombre = "Trepada 4x4", icono = "🧗", desc = "Sube por troncos, piedras y tablas. Si te caes, regresas al último punto.", dur = 210,
	crea = function(r)
		r.ck, r.en = {}, {}
		local c = CF(CIELO + V(170, 0, 0))
		local cols = { "b3120e", "d9500f", "f2b705", "1f6a3c", "0c8f95", "0b3f9e", "4a2391" }
		parte(r, V(60, 3, 70), c * CF(0, -1.5, 24), "2a2d33", "DiamondPlate")
		r.salida = c * CF(0, 0, 34)
		local rng = r.rng
		for i = 1, 26 do
			table.insert(r.ck, c)
			local col = cols[(i - 1) % #cols + 1]
			local ti = i <= 2 and 1 or rng:NextInteger(1, 6)
			local sub = ti == 1 and 6 or ti == 2 and 8 or 4
			local largo = 38
			local pend = math.atan2(sub, largo)
			local g = c * A(pend, 0, 0) * CF(0, 0, -largo / 2)
			local w = ti == 2 and 12 or ti == 3 and 24 or 22
			parte(r, V(w, 2, largo + 3), g * CF(0, -1, 0), col, ti == 2 and "WoodPlanks" or "Slate")
			if ti == 3 then for k = 0, 4 do parte(r, V(22, 2.6, 2.6), g * CF(0, .1, 13 - k * 6.4), "5b3a20", "Wood", "cil") end end
			if ti == 4 then for _ = 1, 16 do local s = rng:NextNumber(2, 4.4) parte(r, V(s, s * .8, s), g * CF(rng:NextNumber(-10, 10), .2, rng:NextNumber(-15, 13)) * A(rng:NextNumber(0, 3), rng:NextNumber(0, 3), 0), "7a7f78", "Slate") end end
			if ti == 5 then for k = 0, 2 do for _, s in { -1, 1 } do parte(r, V(9, 1.8, 6), g * CF(s * 6, .5, 11 - k * 11 + s * 2.5), "ffd21f", "SmoothPlastic", "cuna") end end end
			if ti == 6 then for _, s in { -1, 1 } do parte(r, V(2, 5, 9), g * CF(s * (s > 0 and 6 or 6), 2.5, s * 8), "d9281e", "Brick") end end
			c = c * CF(0, sub, -largo) * A(0, math.rad(13), 0)
		end
		parte(r, V(50, 2, 50), c * CF(0, -1, -20), "ffd21f", "Neon")
		r.top = (c * CF(0, 0, -14)).Position
		for i, j in r.jug do
			r.en[j] = 0
			Autos.mueve(j, r.salida * CF((i - 1) % 4 * 12 - 18, 5, (i - 1) // 4 * 18 - 8), true)
		end
	end,
	paso = function(r)
		local fin = true
		for j in r.vivos do
			local p = Autos.pos(j)
			if p and not r.llego[j] then
				fin = false
				local n = r.en[j]
				for k = n + 1, math.min(n + 2, #r.ck) do
					local q = r.ck[k].Position
					if (p - q).Magnitude < 17 and p.Y > q.Y then r.en[j] = k end
				end
				n = r.en[j]
				r.puntos[j] = n
				j:SetAttribute("Avance", ("Tramo %d de %d"):format(n, #r.ck))
				meta(j, r.ck[n + 1] and r.ck[n + 1].Position + V(0, 4, 0) or r.top)
				if n == #r.ck and (p - r.top).Magnitude < 26 then
					r.puntos[j] = 1e6 - r.t * 100
					r.llega(j)
					r.cierra = r.cierra or r.t + 40
				elseif p.Y < (r.ck[math.max(n, 1)].Position.Y - 32) then
					Autos.mueve(j, n > 0 and r.ck[n] * CF(0, 6, -4) or r.salida * CF(0, 5, 0))
				end
			end
		end
		return fin or r.cierra and r.t > r.cierra
	end }

local function losetas(r: any, rad: number, y: number, cols: { string }): any
	local t = {}
	for i = -8, 8 do
		for k = -8, 8 do
			local d = math.sqrt(i * i + k * k)
			if d * 13 < rad then
				local p = parte(r, V(12.7, 3, 12.7), CF(CIELO + V(i * 13, y - 1.5, k * 13)), cols[(i + k) % 2 + 1], "SmoothPlastic")
				table.insert(t, { p = p, d = d, i = i, k = k })
			end
		end
	end
	return t
end
local function caidos(r: any, y: number)
	for j in r.vivos do
		local p = Autos.pos(j)
		if not p or p.Y < y then r.fuera(j, "Se cayó") end
	end
end
M.derby = { nombre = "Último en pie", icono = "💥", desc = "Avienta a los demás. La orilla se va cayendo.", dur = 130, min = 2,
	crea = function(r)
		r.los = losetas(r, 104, 0, { "3a3f46", "22262d" })
		table.sort(r.los, function(a, b) return a.d > b.d end)
		for i, j in r.jug do Autos.mueve(j, anillo(#r.jug, i, 62, 5), true) end
		r.sig = 14
	end,
	paso = function(r)
		if r.t > r.sig and #r.los > 12 then
			r.sig = r.t + 7
			local m = r.los[1].d
			local q = {}
			while #r.los > 12 and #q < 26 and r.los[1].d > m - 1.1 do table.insert(q, table.remove(r.los, 1)) end
			for _, l in q do l.p.Color, l.p.Material = hex("ff2a1a"), Enum.Material.Neon end
			task.delay(2.4, function() for _, l in q do l.p:Destroy() end end)
		end
		caidos(r, CIELO.Y - 22)
		for j in r.vivos do r.puntos[j] = r.t end
		return vivos(r) <= 1
	end }
M.piso = { nombre = "Piso roto", icono = "🧊", desc = "Lo que pisas se rompe. No te quedes quieto.", dur = 100,
	crea = function(r)
		r.map = {}
		for n = 0, 2 do for _, l in losetas(r, 104, -n * 26, n == 0 and { "bfe9ff", "8fd0f5" } or n == 1 and { "ffd21f", "f2b705" } or { "ff7ac2", "d4126e" }) do r.map[n * 10000 + (l.i + 20) * 100 + l.k + 20] = l.p end end
		for i, j in r.jug do Autos.mueve(j, anillo(#r.jug, i, 55, 5), true) end
	end,
	paso = function(r)
		if r.t > 2.5 then
			for j in r.vivos do
				local m = Autos.de[j]
				local ch = m and m.PrimaryPart
				if ch then
					local n = math.clamp(math.floor((CIELO.Y + 13 - ch.Position.Y) / 26 + .4), 0, 2)
					for _, q in { V(0, 0, -4), V(0, 0, 4) } do
						local p = ch.CFrame:PointToWorldSpace(q) - CIELO
						local k = n * 10000 + (math.floor(p.X / 13 + .5) + 20) * 100 + math.floor(p.Z / 13 + .5) + 20
						local l = r.map[k]
						if l and math.abs(ch.Position.Y - l.Position.Y) < 10 then
							r.map[k] = nil
							l.Color, l.Material = hex("ff2a1a"), Enum.Material.Neon
							task.delay(.75, function() l:Destroy() end)
						end
					end
				end
			end
		end
		caidos(r, CIELO.Y - 76)
		for j in r.vivos do r.puntos[j] = r.t end
		return vivos(r) == 0 or #r.jug > 1 and vivos(r) <= 1
	end }

local function arena(r: any, lx: number, lz: number, piso: string, borde: string, mt: string?)
	parte(r, V(lx, 4, lz), CF(CIELO + V(0, -2, 0)), piso, mt or "Concrete")
	for _, s in { -1, 1 } do
		parte(r, V(lx + 6, 16, 3), CF(CIELO + V(0, 6, s * (lz / 2 + 1.5))), borde)
		parte(r, V(3, 16, lz), CF(CIELO + V(s * (lx / 2 + 1.5), 6, 0)), borde)
		parte(r, V(lx + 6, 1, 3.2), CF(CIELO + V(0, 14.5, s * (lz / 2 + 1.5))), "ffd21f", "Neon")
		parte(r, V(3.2, 1, lz), CF(CIELO + V(s * (lx / 2 + 1.5), 14.5, 0)), "ffd21f", "Neon")
	end
end
M.bomba = { nombre = "Pasa la bomba", icono = "💣", desc = "Choca con otro para pasarla antes de que explote.", dur = 170, min = 2,
	crea = function(r)
		arena(r, 220, 220, "3b4048", "d9281e")
		for i = 0, 7 do
			local a = i / 8 * 2 * pi
			if i % 2 == 0 then Mundo.rampa(r.carpeta, CF(CIELO + V(cos(a) * 62, 0, sin(a) * 62)) * A(0, -a, 0), 16, 7, 24, "d9500f") else parte(r, V(12, 10, 12), CF(CIELO + V(cos(a) * 58, 5, sin(a) * 58)) * A(0, a, 0), "0b3f9e", "Brick") end
		end
		for i, j in r.jug do Autos.mueve(j, anillo(#r.jug, i, 92, 5), true) end
		r.quien, r.expl, r.pase = nil, 0, 0
	end,
	paso = function(r)
		local function pon(j)
			if r.quien and Autos.de[r.quien] then Autos.de[r.quien]:SetAttribute("Bomba", nil) end
			r.quien = j
			r.pase = r.t + 1.1
			if j and Autos.de[j] then Autos.de[j]:SetAttribute("Bomba", true) end
		end
		if vivos(r) <= 1 then pon(nil) return true end
		if not r.quien or not r.vivos[r.quien] then
			local l = {}
			for j in r.vivos do table.insert(l, j) end
			pon(l[r.rng:NextInteger(1, #l)])
			r.expl = r.t + math.max(11, 20 - (#r.jug - #l) * 1.5)
			r.todos("💣 La trae " .. r.quien.DisplayName, "rojo")
		end
		local p = Autos.pos(r.quien)
		if p and r.t > r.pase then
			for j in r.vivos do
				local q = j ~= r.quien and Autos.pos(j)
				if q and (q - p).Magnitude < 15.5 then pon(j) r.efecto("chispa", q) break end
			end
		end
		r.texto = ("💣 %d s"):format(math.ceil(r.expl - r.t))
		if r.t > r.expl then
			local j = r.quien
			r.efecto("explosion", Autos.pos(j) or CIELO)
			pon(nil)
			r.fuera(j, "Le explotó la bomba a " .. j.DisplayName)
		end
		for j in r.vivos do r.puntos[j] = r.t end
		return false
	end }

M.futbol = { nombre = "Fútbol", icono = "⚽", desc = "Dos equipos y un balón gigante. Mete más goles.", dur = 150, min = 2,
	crea = function(r)
		arena(r, 170, 260, "3a8a3f", "e9ecf1", "Grass")
		for _, s in { -1, 1 } do
			local col = s < 0 and "2f6bff" or "ff3b2a"
			parte(r, V(64, .3, 14), CF(CIELO + V(0, .1, s * 122)), col, "Neon")
			for _, q in { -1, 1 } do parte(r, V(2, 26, 2), CF(CIELO + V(q * 33, 13, s * 128)), col, "Neon") end
			parte(r, V(68, 2, 2), CF(CIELO + V(0, 27, s * 128)), col, "Neon")
		end
		parte(r, V(170, .25, 1.4), CF(CIELO + V(0, .1, 0)), "ffffff")
		r.eq, r.goles = {}, { 0, 0 }
		for i, j in r.jug do r.eq[j] = i % 2 + 1 j:SetAttribute("Equipo", r.eq[j]) end
		r.saque = function(fijo)
			local n = { 0, 0 }
			for _, j in r.jug do
				local e = r.eq[j]
				n[e] += 1
				local s = e == 1 and -1 or 1
				Autos.mueve(j, CF(CIELO + V(((n[e] - 1) % 5 - 2) * 26, 5, s * (74 + (n[e] - 1) // 5 * 20))) * A(0, s > 0 and 0 or pi, 0), fijo)
			end
			if r.balon then r.balon:Destroy() end
			local b = parte(r, V(17, 17, 17), CF(CIELO + V(0, 14, 0)), "f7f7f7", "SmoothPlastic", "bola")
			b.CustomPhysicalProperties = PhysicalProperties.new(.012, .3, .75, 1, 4)
			b.Anchored = false
			pcall(function() b:SetNetworkOwner(nil) end)
			r.balon = b
		end
		r.saque(true)
	end,
	paso = function(r)
		local b = r.balon.Position - CIELO
		r.texto = ("🔵 %d  ·  %d 🔴"):format(r.goles[1], r.goles[2])
		if math.abs(b.Z) > 113 and math.abs(b.X) < 34 and b.Y < 28 then
			local e = b.Z > 0 and 1 or 2 -- el azul (1) defiende el lado -Z
			r.goles[e] += 1
			r.efecto("festejo", r.balon.Position)
			r.todos("¡Gol del equipo " .. (e == 1 and "azul" or "rojo") .. "!", e == 1 and "azul" or "rojo")
			r.saque(false)
		elseif b.Y < -20 or b.Y > 150 or math.abs(b.X) > 100 or math.abs(b.Z) > 150 then r.saque(false) end
		for _, j in r.jug do
			local p = Autos.pos(j)
			if p and p.Y < CIELO.Y - 20 then Autos.mueve(j, CF(CIELO + V(0, 6, r.eq[j] == 1 and -80 or 80)) * A(0, r.eq[j] == 1 and pi or 0, 0)) end
			r.puntos[j] = r.goles[r.eq[j]] * 10 + (r.goles[r.eq[j]] > r.goles[3 - r.eq[j]] and 1000 or 0)
		end
		return r.goles[1] >= 5 or r.goles[2] >= 5
	end }

M.rey = { nombre = "Rey del cerro", icono = "👑", desc = "Quédate solo en la zona dorada para sumar. Se cambia de lugar.", dur = 120, min = 2,
	crea = function(r)
		arena(r, 260, 260, "6b5a43", "1f6a3c", "Ground")
		r.z = {}
		for i = 0, 3 do
			local c = CF(CIELO + (i == 0 and V(0, 0, 0) or V(cos(i * 2.094) * 82, 0, sin(i * 2.094) * 82))) * A(0, i, 0)
			local h = i == 0 and 14 or 8
			parte(r, V(44, h, 44), c * CF(0, h / 2, 0), "8a6d4a", "Slate")
			for k = 0, 3 do parte(r, V(30, h, h * 2.6), c * A(0, k * pi / 2, 0) * CF(0, h / 2, 22 + h * 1.3) * A(0, pi, 0), "7a5f3f", "Ground", "cuna") end
			table.insert(r.z, c.Position + V(0, h, 0))
		end
		r.aro = parte(r, V(.6, 42, 42), CF(r.z[1]) * A(0, 0, pi / 2), "ffd21f", "Neon", "cil")
		r.aro.CanCollide = false
		r.zi, r.sig = 1, 25
		for i, j in r.jug do Autos.mueve(j, anillo(#r.jug, i, 118, 5), true) end
	end,
	paso = function(r, dt)
		if r.t > r.sig then
			r.sig += 25
			r.zi = r.zi % #r.z + 1
			r.aro.CFrame = CF(r.z[r.zi]) * A(0, 0, pi / 2)
			r.todos("👑 La zona cambió de lugar", "oro")
		end
		local d = {}
		for _, j in r.jug do
			meta(j, r.z[r.zi] + V(0, 6, 0))
			local p = Autos.pos(j)
			if p then
				local q = p - r.z[r.zi]
				if math.abs(q.X) < 22 and math.abs(q.Z) < 22 and q.Y > -1 and q.Y < 16 then table.insert(d, j) end
				if p.Y < CIELO.Y - 20 then Autos.mueve(j, anillo(#r.jug, 1, 118, 5)) end
			end
		end
		if #d == 1 then r.puntos[d[1]] += dt end
		for _, j in r.jug do j:SetAttribute("Avance", ("%d puntos"):format(r.puntos[j])) end
		r.texto = #d == 1 and "👑 " .. d[1].DisplayName or #d > 1 and "⚔️ Zona peleada" or "👑 Zona libre"
		return false
	end }

M.monedas = { nombre = "Lluvia de monedas", icono = "🪙", desc = "Junta más monedas que nadie. Las rojas valen cinco.", dur = 90,
	crea = function(r)
		r.m = {}
		r.nueva = function()
			local a, d = r.rng:NextNumber(0, 2 * pi), 30 + math.sqrt(r.rng:NextNumber()) * 290
			local x, z = cos(a) * d, sin(a) * d
			local roja = r.rng:NextNumber() < .12
			table.insert(r.m, { p = moneda(r, V(x, Mundo.altura(x, z) + 4, z), roja and "ff3b2a" or nil), n = roja and 5 or 1 })
		end
		for _ = 1, 110 do r.nueva() end
		for i, j in r.jug do Autos.mueve(j, Mundo.lugar(i), true) end
	end,
	paso = function(r)
		for _, j in r.jug do
			local p = Autos.pos(j)
			if p then
				for i = #r.m, 1, -1 do
					local q = r.m[i]
					if (q.p.Position - p).Magnitude < 12 then
						r.puntos[j] += q.n
						r.sonido(j, "moneda")
						q.p:Destroy()
						table.remove(r.m, i)
						r.nueva()
					end
				end
				j:SetAttribute("Avance", ("%d monedas"):format(r.puntos[j]))
			end
		end
		return false
	end }

M.terror = { nombre = "Noche de terror", icono = "👁️", desc = "Junten las 6 baterías y vuelvan a la plaza. Si las alumbran de frente, se detienen un momento.", dur = 230, equipo = true,
	crea = function(r)
		workspace:SetAttribute("Noche", true)
		r.bat, r.mon, r.falta = {}, {}, 6
		local k0 = r.rng:NextInteger(0, 59)
		for i = 0, 5 do
			local k = k0 + i * 60 + r.rng:NextInteger(-14, 14)
			local cf = R.marco(k, (i % 2 == 0 and 1 or -1) * r.rng:NextInteger(6, 13), 4)
			local b = parte(r, V(3, 5, 3), cf, "39ff6a", "Neon")
			b.CanCollide = false
			local l: any = Instance.new("PointLight")
			l.Color, l.Range, l.Brightness, l.Parent = hex("39ff6a"), 34, 3, b
			table.insert(r.bat, b)
		end
		for i, j in r.jug do Autos.mueve(j, Mundo.lugar(i), true) end
		for i = 1, 1 + math.ceil(#r.jug / 4) do
			local a = r.rng:NextNumber(0, 2 * pi)
			local m = parte(r, V(2, 2, 2), CF(cos(a) * 420, 40, sin(a) * 420), "000000")
			m.Transparency, m.CanCollide, m.CanQuery = 1, false, false
			m:SetAttribute("Monstruo", true)
			table.insert(r.mon, { p = m, vis = 0, furia = 0, cambia = 0 })
		end
	end,
	paso = function(r, dt)
		for j in r.vivos do
			local p = Autos.pos(j)
			if p then
				local cerca, cd = nil, 1e9
				for i = #r.bat, 1, -1 do
					local q = r.bat[i]
					local d = (q.Position - p).Magnitude
					if d < 13 then
						q:Destroy()
						table.remove(r.bat, i)
						r.puntos[j] += 1
						r.todos(j.DisplayName .. " tomó una batería. Faltan " .. #r.bat .. ".", "verde")
						if #r.bat == 0 then r.todos("¡Ya son todas! Vuelvan a la plaza.", "oro") end
					elseif d < cd then cerca, cd = q.Position, d end
				end
				meta(j, #r.bat == 0 and V(0, 26, 0) or cerca)
				if #r.bat == 0 and V(p.X, 0, p.Z).Magnitude < 60 then r.puntos[j] += 10 r.llega(j) r.vivos[j] = nil end
			end
		end
		r.texto = #r.bat > 0 and ("🔋 Faltan %d"):format(#r.bat) or "🏠 A la plaza"
		for _, m in r.mon do
			local mp = m.p.Position
			local jm, dm = nil, 1e9
			for j in r.vivos do local p = Autos.pos(j) if p then local d = (p - mp).Magnitude if d < dm then jm, dm = j, d end end end
			if jm then
				local ch = Autos.de[jm].PrimaryPart
				local de = mp - ch.Position
				local mira = dm < 85 and ch.CFrame.LookVector:Dot(de.Unit) > .88
				m.vis = mira and m.vis + dt or math.max(0, m.vis - dt * .5)
				if m.vis > 2.6 then m.vis, m.furia = 0, 3.2 end -- se cansa de la luz y corre
				m.furia = math.max(0, m.furia - dt)
				m.cambia -= dt
				if m.cambia < 0 then m.cambia, m.lado = r.rng:NextNumber(1, 3), r.rng:NextNumber(-1, 1) end
				local vel = m.furia > 0 and 100 or mira and 0 or math.min(58 + r.t * .12, 82)
				local plano = V(-de.X, 0, -de.Z)
				if plano.Magnitude > 1 then
					local d = plano.Unit
					d = (d + V(-d.Z, 0, d.X) * m.lado * math.clamp(dm / 220, 0, .7)).Unit
					local n = mp + d * vel * dt
					m.p.CFrame = CFrame.lookAt(V(n.X, Mundo.altura(n.X, n.Z), n.Z), V(n.X, Mundo.altura(n.X, n.Z), n.Z) + plano.Unit)
					m.p:SetAttribute("Anda", vel)
				end
				if dm < 13 and r.t > 6 then
					r.susto(jm)
					r.fuera(jm, "Atrapó a " .. jm.DisplayName)
					m.furia, m.vis = 0, 0
				end
			end
		end
		return vivos(r) == 0
	end,
	fin = function(r) workspace:SetAttribute("Noche", nil) end }
M.Orden = { "carrera", "trepada", "derby", "piso", "bomba", "futbol", "rey", "monedas", "terror" }
return M
