--!strict
-- Guarda a cada jugador. Si no se puede leer su partida, no se guarda nada encima.
local DS = game:GetService("DataStoreService")
local RS = game:GetService("RunService")
local C = require(game:GetService("ReplicatedStorage").Fieras.Catalogo)
local D = { perfiles = {} :: { [any]: any }, alCambiar = nil :: any }
local almacen: any, tabla: any
do
	local ok = pcall(function()
		almacen = DS:GetDataStore("Fieras_v1")
		tabla = DS:GetOrderedDataStore("FierasMonedas_v1")
	end)
	if not ok then almacen = nil end
end
local ESTE = game.JobId ~= "" and game.JobId or "studio"
local function nuevo(): any
	return { v = 1, monedas = 500, xp = 0, tiene = { ["coche:chapulin"] = true }, coche = "chapulin", equipo = {}, mejoras = {}, recibos = {}, codigos = {}, diario = { dia = 0, racha = 0 }, regalos = { dia = 0, n = 0, seg = 0 }, misiones = { dia = 0, lista = {} }, pase = { temp = 0, xp = 0, premium = false, g = {}, p = {} }, est = { carreras = 0, ganadas = 0, jugadas = 0, monedasTotal = 0 }, doble = 0, unicas = {}, ajustes = {} }
end
local function completa(d: any): any
	for k, v in nuevo() do if d[k] == nil then d[k] = v end end
	return d
end
function D.dia(): number return math.floor(os.time() / 86400) end
function D.carga(j: any): any
	if not almacen then
		if RS:IsStudio() then local p = nuevo() D.perfiles[j] = { d = p, guarda = false } return p end
		j:Kick("No se pudo abrir tu partida. Vuelve a entrar en un momento.")
		return nil
	end
	for intento = 1, 6 do
		if not j.Parent then return nil end
		local ocupado, datos = false, nil :: any
		local ok, err = pcall(function()
			almacen:UpdateAsync("j_" .. j.UserId, function(v: any)
				ocupado = false
				v = v or nuevo()
				local s = v.sesion
				if s and s.id ~= ESTE and os.time() - s.t < 150 and intento < 6 then
					ocupado = true
					return nil
				end
				v.sesion = { id = ESTE, t = os.time() }
				datos = v
				return v
			end)
		end)
		if ok and datos and not ocupado then
			D.perfiles[j] = { d = completa(datos), guarda = true }
			return D.perfiles[j].d
		end
		if not ok and RS:IsStudio() then
			warn("Fieras: sin acceso a los datos en Studio, la partida no se guarda.", err)
			D.perfiles[j] = { d = nuevo(), guarda = false }
			return D.perfiles[j].d
		end
		task.wait(ocupado and 6 or 3)
	end
	if j.Parent then j:Kick("No se pudo abrir tu partida. Vuelve a entrar en un momento para no perder nada.") end
	return nil
end
function D.guarda(j: any, salir: boolean?): boolean
	local p = D.perfiles[j]
	if not p then return false end
	if not p.guarda then return RS:IsStudio() end
	while p.ocupado do task.wait(.2) end
	p.ocupado = true
	local perdida = false
	local ok, err = pcall(function()
		almacen:UpdateAsync("j_" .. j.UserId, function(v: any)
			perdida = false
			if v and v.sesion and v.sesion.id ~= ESTE then perdida = true return nil end
			p.d.sesion = not salir and { id = ESTE, t = os.time() } or nil
			return p.d
		end)
	end)
	p.ocupado = false
	if perdida then
		p.guarda = false
		if j.Parent then j:Kick("Tu partida se abrió en otro servidor.") end
		return false
	end
	if not ok then warn("Fieras: no se guardó", j.UserId, err) end
	return ok
end
function D.suelta(j: any)
	if D.perfiles[j] then D.guarda(j, true) D.perfiles[j] = nil end
end
function D.de(j: any): any local p = D.perfiles[j] return p and p.d end
function D.avisa(j: any) if D.alCambiar then D.alCambiar(j) end end

-- multiplicador de monedas ganadas jugando
function D.multi(j: any): number
	local d = D.de(j)
	local m = 1
	if j:GetAttribute("Pase_doble") then m *= 2 end
	if d and (d.doble or 0) > os.time() then m *= 2 end
	if j:GetAttribute("Pase_vip") then m *= 1.25 end
	return m
end
function D.gana(j: any, monedas: number, xp: number?, directo: boolean?): number
	local d = D.de(j)
	if not d then return 0 end
	local m = math.floor(monedas * (directo and 1 or D.multi(j)) + .5)
	d.monedas += m
	d.est.monedasTotal += m
	if xp and xp > 0 then
		local antes = C.nivel(d.xp)
		d.xp += xp
		d.pase.xp += xp
		if C.nivel(d.xp) > antes then d.monedas += 150 j:SetAttribute("SubioNivel", C.nivel(d.xp)) end
	end
	D.avisa(j)
	return m
end
function D.da(j: any, k: string): boolean -- da un objeto; si ya lo tenía, regresa la mitad en monedas
	local d, it = D.de(j), C.Items[k]
	if not d or not it then return false end
	if d.tiene[k] then d.monedas += math.max(it.precio, 1000) // 2 else d.tiene[k] = true end
	D.avisa(j)
	return true
end
function D.tabla(): any
	if not tabla then return nil end
	local ok, pag = pcall(function() return tabla:GetSortedAsync(false, 10):GetCurrentPage() end)
	return ok and pag or nil
end
function D.anotaTabla(j: any)
	local d = D.de(j)
	if d and tabla then pcall(function() tabla:SetAsync(tostring(j.UserId), math.floor(d.est.monedasTotal)) end) end
end
return D
