-- Corre el servidor completo con servicios de mentiras: entra gente, compra, juega todos los modos
local A = require("./arnes")
local I = A.juego
local task = require("@lune/task")
local r = require("@lune/roblox")
local args = require("@lune/process").args
local function senal()
	local l = {}
	return { Connect = function(_, f) table.insert(l, f) return { Disconnect = function() end } end, Once = function(_, f) table.insert(l, f) end, Fire = function(_, ...) for _, f in l do task.spawn(f, ...) end end }
end
-- reloj acelerado
local reloj, FACT = 0, 40
local esperan = {}
local tk = setmetatable({}, { __index = task })
function tk.wait(s) local co = coroutine.running() table.insert(esperan, { reloj + math.max(s or 0, 1 / 60), co, reloj }) return coroutine.yield() end
function tk.delay(s, f, ...) local a = { ... } table.insert(esperan, { reloj + s, coroutine.create(function() f(table.unpack(a)) end), reloj }) end
tk.spawn = function(f, ...) local co = type(f) == "thread" and f or coroutine.create(f) local ok, e = coroutine.resume(co, ...) if not ok then error(debug.traceback(co, tostring(e)), 0) end return co end
tk.defer = tk.spawn
local errores = 0
local function corre(hasta, cada)
	while reloj < hasta do
		reloj += .1
		if cada then cada(.1) end
		local listos = {}
		for i = #esperan, 1, -1 do if esperan[i][1] <= reloj then table.insert(listos, 1, table.remove(esperan, i)) end end
		for _, q in listos do local ok, e = coroutine.resume(q[2], reloj - q[3]) if not ok then errores += 1 print("ERROR", debug.traceback(q[2], tostring(e))) end end
	end
end
-- instancias envueltas para agregarles métodos y señales que lune no trae
local jugadores, nodos = {}, setmetatable({}, { __mode = "k" })
local enviados = {}
local function reg(cl, n, f) r.implementMethod(cl, n, f) end
reg("RemoteEvent", "FireClient", function(s, j, ...) enviados[s.Name] = (enviados[s.Name] or 0) + 1 if A.oye then A.oye(s.Name, j, ...) end end)
reg("RemoteEvent", "FireAllClients", function(s, ...) enviados[s.Name] = (enviados[s.Name] or 0) + 1 if A.oye then A.oye(s.Name, nil, ...) end end)
local srvEv = {}
r.implementProperty("RemoteEvent", "OnServerEvent", function(s) srvEv[s.Name] = srvEv[s.Name] or senal() return srvEv[s.Name] end)
local invoca
r.implementProperty("RemoteFunction", "OnServerInvoke", function() return invoca end, function(_, f) invoca = f end)
reg("Instance", "GetPropertyChangedSignal", function() return senal() end)
local fijos = setmetatable({}, { __mode = "k" })
reg("BasePart", "SetNetworkOwner", function() end)
reg("Seat", "Sit", function() end)
r.implementProperty("BasePart", "AssemblyLinearVelocity", function() return r.Vector3.zero end, function() end)
r.implementProperty("BasePart", "AssemblyAngularVelocity", function() return r.Vector3.zero end, function() end)
r.implementProperty("Seat", "Occupant", function() return true end)
-- lune no calcula Position a partir de CFrame: se traduce en los textos de prueba
function A.pos(p) if typeof(p) == "Instance" and p:IsA("BasePart") then return p.CFrame.Position end return p.Position end
for _, m in A.srv:GetChildren() do m.Source = m.Source:gsub("([%w_][%w_%.]*%b[])%.Position", "POS(%1)"):gsub("([%w_][%w_%.]*)%.Position", "POS(%1)") end
reg("Model", "PivotTo", function(m, cf)
	local pp = m.PrimaryPart
	local d = cf * pp.CFrame:Inverse()
	for _, p in m:GetDescendants() do if p:IsA("BasePart") then p.CFrame = d * p.CFrame end end
end)
reg("Model", "ScaleTo", function() end)
reg("Sound", "Play", function() end)
local celdas = 0
local terr = { Clear = function() end, WriteVoxels = function(_, reg3, res, m, o) assert(#m == 32 and #m[1] == 44 and #m[1][1] == 32) celdas += 1 for _, a in o do for _, b in a do for _, c in b do assert(c == c and c >= 0 and c <= 1) end end end end }
local ws = I:GetService("Workspace")
local WS = ws
reg("Terrain", "Clear", terr.Clear) reg("Terrain", "WriteVoxels", terr.WriteVoxels)
-- DataStore
A.base = {}
local serde = require("@lune/serde")
local falla = 0
local DSS = { GetDataStore = function() return { UpdateAsync = function(_, k, f)
	if falla > 0 then falla -= 1 error("falla de datos") end
	local v = f(A.base[k] and serde.decode("json", A.base[k]))
	if v ~= nil then A.base[k] = serde.encode("json", v) end
	return v
end } end, GetOrderedDataStore = function() return { SetAsync = function() end, GetSortedAsync = function() return { GetCurrentPage = function() return { { key = "1", value = 5 } } end } end } end }
local tiene = {}
local MKT = { PromptGamePassPurchaseFinished = senal(), UserOwnsGamePassAsync = function(_, u, id) return tiene[u .. "_" .. id] == true end, PromptProductPurchase = function() end, PromptGamePassPurchase = function() end }
local PL = { PlayerAdded = senal(), PlayerRemoving = senal(), GetPlayers = function() return table.clone(jugadores) end, GetPlayerByUserId = function(_, u) for _, j in jugadores do if j.UserId == u then return j end end return nil end, GetNameFromUserIdAsync = function() return "X" end }
local cierre
local serv = { Players = PL, DataStoreService = DSS, MarketplaceService = MKT, RunService = { IsStudio = function() return false end }, PhysicsService = { RegisterCollisionGroup = function() end, CollisionGroupSetCollidable = function() end }, ReplicatedStorage = I:GetService("ReplicatedStorage"), Lighting = I:GetService("Lighting") }
A.global = { game = { GetService = function(_, n) return serv[n] or error(n) end, JobId = "srv1", BindToClose = function(_, f) cierre = f end }, workspace = WS, task = tk, warn = function(...) errores += 1 print("AVISO", ...) end,
	os = setmetatable({ clock = function() return reloj end, time = function() return 1800000000 + math.floor(reloj) end }, { __index = os }) }
A.global.POS = A.pos
local function jugador(id, nom)
	local at = {}
	local ls
	local j = { UserId = id, DisplayName = nom, Name = nom, Parent = true, CharacterAdded = senal(), GetAttribute = function(_, k) return at[k] end, SetAttribute = function(_, k, v) at[k] = v end, FindFirstChild = function(_, n) return ls end, kicks = 0 }
	j.Kick = function(s, m) s.kicks += 1 s.Parent = nil print("sacado", nom, m) end
	j.LoadCharacter = function(s)
		local h = { Health = 100, Died = senal(), IsA = function() return false end }
		local raiz = r.Instance.new("Part")
		s.Character = { FindFirstChildOfClass = function() return h end, FindFirstChild = function() return raiz end, WaitForChild = function(_, n) return n == "Humanoid" and h or raiz end, GetDescendants = function() return { raiz } end, ScaleTo = function() end }
		s.CharacterAdded:Fire(s.Character)
	end
	local real = j
	return setmetatable({}, { __index = real, __newindex = real })
end
-- leaderstats: Folder.Parent = jugador no se puede con lune; se simula
local Inst = r.Instance
local Inst2 = setmetatable({ new = function(cl)
	local o = Inst.new(cl)
	if cl ~= "Folder" then return o end
	return o
end }, { __index = Inst })
A.global.Instance = Inst2
local fuente = A.srv.Servidor.Source
fuente = fuente:gsub('ls%.Parent = j\n', 'j.ls = ls\n'):gsub('j:FindFirstChild%("leaderstats"%)', 'j.ls'):gsub('red%.Parent = rep', 'red.Parent = rep')
A.srv.Servidor.Source = fuente
local ciclo = A.pide(A.srv.Rondas).ciclo
A.pide(A.srv.Rondas).ciclo = function() end
local co = tk.spawn(function() A.pide(A.srv.Servidor) end)
local j1, j2, j3 = jugador(1, "Ana"), jugador(2, "Beto"), jugador(3, "Caro")
corre(20)
print("terreno", celdas, "bloques; adornos", #ws.Valle:GetChildren(), "listo", ws:GetAttribute("Listo"))
for _, j in { j1, j2, j3 } do table.insert(jugadores, j) PL.PlayerAdded:Fire(j) end
corre(22)
local D, C, Autos, Rondas, Modos, X, E, Mundo, R = A.pide(A.srv.Datos), A.pide(A.f.Catalogo), A.pide(A.srv.Autos), A.pide(A.srv.Rondas), A.pide(A.srv.Modos), A.pide(A.srv.Compras), A.pide(A.f.Economia), A.pide(A.srv.Mundo), A.pide(A.f.Relieve)
assert(Autos.de[j1] and Autos.de[j2] and Autos.de[j3], "sin coches")
local function pide(j, ...) corre(reloj + .3) return invoca(j, ...) end
-- compras con monedas
assert(pide(j1, "comprar", "coche:dragon") == false)
D.de(j1).monedas = 1e7 D.de(j1).xp = 1e6
local n = 0
for _, k in C.Orden do
	local it = C.Items[k]
	local ok, t = pide(j1, "comprar", k)
	local debe = it.precio >= 0 and not it.secreto and k ~= "coche:chapulin"
	assert(ok == debe, k .. " " .. tostring(t))
	n += ok and 1 or 0
end
print("comprados", n, "quedan", D.de(j1).monedas)
assert(D.de(j1).monedas >= 0)
for _, m in C.Mejoras do for i = 1, 6 do assert(pide(j1, "mejorar", m[1]) == (i <= 5), m[1] .. i) end end
-- trampas
for _, q in { { "comprar" }, { "comprar", 5 }, { "comprar", {} }, { "equipar", "coche:raptor" }, { "mejorar", "x" }, { "pase", 0 / 0 }, { "pase", 30, "p" }, { "pase", -1 }, { "mision", 99 }, { "codigo", ("a"):rep(9999) }, { "codigo", "AAAABBBBCCCCDDDD" }, { "ajustes", 3 }, { "robux", "nada" }, { "inicia" }, { 5 }, { "regalo" } } do
	assert(pide(j2, table.unpack(q)) == false, tostring(q[1]))
end
assert(pide(j2, "codigo", "fieras") and not pide(j2, "codigo", "FIERAS"))
assert(D.de(j2).monedas >= 1500, D.de(j2).monedas)
assert(pide(j2, "diario") and not pide(j2, "diario"))
assert(select(2, pide(j2, "robux", "B_motor")) == "Próximamente")
local fs, proc = require("@lune/fs"), require("@lune/process")
if proc.env.RAPTOR then assert(pide(j2, "codigo", fs.readFile(proc.env.RAPTOR))) assert(D.de(j2).tiene["coche:raptor"]) print("código de la raptor: bien") end
-- Clase B
X.pone(j2, "B_nitro") assert(Autos.de[j2]:GetAttribute("M_nitro") == 3)
X.pone(j2, "B_todo") assert(Autos.de[j2]:GetAttribute("M_susp") == 3 and Autos.de[j2]:GetAttribute("M_nitro") == 3)
X.pone(j2, "vip") assert(D.de(j2).tiene["coche:jefe"])
-- recibos: uno solo aunque Roblox avise dos veces, y nada si falla el guardado
E.Productos[1].id = 777
local reg0 = A.srv.Compras
local antes = D.de(j3).monedas
local function rec(id) return X.recibo({ PlayerId = 3, ProductId = 777, PurchaseId = id }) end
print("recibo sin producto conocido:", rec("a") == r.Enum.ProductPurchaseDecision.NotProcessedYet)
-- modos
local dir = {}
local falso = { carrera = 260, trepada = 240, derby = 140, piso = 110, bomba = 180, futbol = 160, rey = 130, monedas = 100, terror = 240 }
local function mueve(id)
	local rr = Rondas.r
	if not rr or rr.id ~= id then return end
	for i, j in rr.jug do
		local m = Autos.de[j]
		local ch = m and m.PrimaryPart
		if ch and not ch.Anchored and rr.vivos[j] then
			local p = A.pos(ch)
			local meta = j:GetAttribute("Meta")
			local q = p
			if id == "carrera" then local k = R.cerca(p) q = R.punto(k + (i == 1 and 2 or 1)) + r.Vector3.new(0, 3, 0)
			elseif (id == "trepada" or id == "terror" or id == "rey") and meta then local d = meta - p q = d.Magnitude > 9 and p + d.Unit * (i == 1 and 9 or 7) or meta
			elseif id == "derby" and i > 1 and rr.t > 20 * i then q = p - r.Vector3.new(0, 60, 0)
			elseif id == "piso" then q = p + r.Vector3.new(math.random(-6, 6), i == 2 and rr.t > 20 and -30 or 0, math.random(-6, 6))
			elseif id == "bomba" then q = r.Vector3.new(0, 625, 0) + r.Vector3.new(math.random(-20, 20), 0, math.random(-20, 20))
			elseif id == "futbol" and i == 1 and rr.balon and rr.t % 8 < .15 then rr.balon.CFrame = CFrame.new(0, 630, 120)
			elseif id == "monedas" and rr.m[1] and i < 3 then q = rr.m[math.random(1, #rr.m)].p.CFrame.Position end
			if q ~= p then m:PivotTo(ch.CFrame - p + q) end
		end
	end
end
CFrame, Vector3 = r.CFrame, r.Vector3
for _, id in Modos.Orden do
	while Rondas.r do corre(reloj + 1) end
	local tabla
	A.oye = function(nm, _, e) if nm == "Ronda" and e.fase == "fin" then tabla = e.tabla end end
	local t0, fin = reloj, false
	tk.spawn(function() Rondas.juega(id, { j1, j2, j3 }) fin = true end)
	while not fin and reloj - t0 < falso[id] + 60 do corre(reloj + .1, function() mueve(id) end) end
	assert(fin, id .. " no terminó")
	local s = {}
	for _, q in tabla or {} do table.insert(s, q.lugar .. ":" .. q.nombre .. (q.gano and "*" or "") .. "+" .. q.gana) end
	print(("%-9s %3.0f s  %s"):format(id, reloj - t0, table.concat(s, "  ")))
	assert(not ws:FindFirstChild("Ronda") or Rondas.r, "quedó la carpeta")
	assert(not ws:GetAttribute("Noche"))
end
A.oye = nil
-- ciclo real: votación y ronda
local vistas = {}
A.oye = function(nm, _, e) if nm == "Ronda" then vistas[e.fase] = (vistas[e.fase] or 0) + 1 end end
tk.spawn(ciclo)
corre(reloj + 25)
assert(pide(j2, "votar", 2)) assert(Rondas.estado.fase == "voto", Rondas.estado.fase)
local gana = Rondas.estado.ops[2].id
corre(reloj + 12)
assert(Rondas.r and Rondas.r.id == gana, "voto")
corre(reloj + 300)
print("ciclo", serde.encode("json", vistas))
A.oye = nil
-- guardado, salida y regreso
falla = 1
D.guarda(j3)
PL.PlayerRemoving:Fire(j1)
table.remove(jugadores, 1)
corre(reloj + 3)
local g = serde.decode("json", A.base.j_1)
print("guardado de Ana: monedas", g.monedas, "sesión", g.sesion)
PL.PlayerAdded:Fire(j1) table.insert(jugadores, j1)
corre(reloj + 3)
local c = 0 for _ in D.de(j1).tiene do c += 1 end
print("al volver tiene", c, "cosas; motor", D.de(j1).mejoras["dragon"] and D.de(j1).mejoras["dragon"].motor)
-- otro servidor tiene la partida
local otro = serde.decode("json", A.base.j_1) otro.sesion = { id = "otro", t = 1800000000 + math.floor(reloj) } A.base.j_1 = serde.encode("json", otro)
D.de(j1).monedas = 999
assert(D.guarda(j1) == false and j1.kicks == 1, "bloqueo de sesión")
corre(reloj + 200)
cierre()
corre(reloj + 5)
print("errores", errores, "avisos enviados", enviados.Ronda, enviados.Datos)
require("@lune/process").exit(errores > 1 and 1 or 0)
