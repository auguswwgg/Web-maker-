-- Roblox de mentiras para probar los scripts con lune
local fs, luau, roblox, task, process = require("@lune/fs"), require("@lune/luau"), require("@lune/roblox"), require("@lune/task"), require("@lune/process")
local A = { errores = {} }
local I = roblox.Instance
A.juego = I.new("DataModel")
local function carpeta(n, d) local f = I.new("Folder") f.Name = n f.Parent = d return f end
A.carpeta = carpeta
local src = process.cwd .. (process.cwd:sub(-1) == "/" and "" or "/") .. "src/"
local rep = A.juego:GetService("ReplicatedStorage")
local ser = A.juego:GetService("ServerScriptService")
local cli = I.new("Folder") cli.Name = "ClientePrueba" cli.Parent = A.juego:GetService("StarterPlayer")
A.f = carpeta("Fieras", rep)
local mapa = {}
local function monta(dir, padre)
	for _, a in fs.readDir(src .. dir) do
		local m = I.new("ModuleScript")
		m.Name = a:gsub("%.luau$", ""):gsub("%.server$", ""):gsub("%.client$", "")
		m.Source = fs.readFile(src .. dir .. "/" .. a)
		m.Parent = padre
		mapa[m] = dir .. "/" .. a
	end
end
monta("comun", A.f) monta("servidor", ser) monta("cliente", cli)
A.srv, A.cli = ser, cli
local listo = {}
A.global = {}
-- lune no trae Random
A.Azar = { new = function(sem)
	local st = (sem or math.random(1, 1e6)) % 233280
	local o = {}
	local function u() st = (st * 9301 + 49297) % 233280 return st / 233280 end
	function o:NextNumber(a, b) a = a or 0 return a + u() * ((b or 1) - a) end
	function o:NextInteger(a, b) return math.min(b, a + math.floor(u() * (b - a + 1))) end
	function o:Shuffle(t) for i = #t, 2, -1 do local j = self:NextInteger(1, i) t[i], t[j] = t[j], t[i] end end
	return o
end }
function A.pide(m)
	if listo[m] == nil then
		local env = setmetatable({ script = m, require = A.pide }, { __index = function(_, k) if A.global[k] ~= nil then return A.global[k] end if roblox[k] ~= nil then return roblox[k] end return getfenv()[k] end })
		local tabla = { script = m, require = A.pide, Instance = I, Random = A.Azar }
		for k, v in roblox do tabla[k] = v end
		for k, v in A.global do tabla[k] = v end
		local f = luau.load(luau.compile(m.Source, { optimizationLevel = 1, debugLevel = 2 }), { debugName = mapa[m] or m.Name, environment = tabla, injectGlobals = true })
		listo[m] = { f() }
	end
	return listo[m][1]
end
return A
